-- ApplyTrack — Phase 1 schema
-- Enums, profiles, resumes, applications, status_history, triggers, indexes,
-- RLS policies, and the private `resumes` storage bucket.
-- NEVER edit this file once applied — add a new migration instead.

-- ---------------------------------------------------------------------------
-- Enums (mirrored in src/lib/constants.ts)
-- ---------------------------------------------------------------------------
create type public.application_status as enum (
  'saved', 'applied', 'oa', 'interview', 'offer', 'rejected', 'ghosted', 'withdrawn'
);
create type public.job_type as enum ('internship', 'full_time', 'intern_ppo');
create type public.work_mode as enum ('onsite', 'hybrid', 'remote');
create type public.job_source as enum (
  'linkedin', 'naukri', 'internshala', 'wellfound', 'indeed',
  'company_site', 'campus_drive', 'referral', 'other'
);
create type public.comp_type as enum ('ctc_annual', 'stipend_monthly', 'unpaid', 'not_disclosed');

-- ---------------------------------------------------------------------------
-- Shared trigger: maintain updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles (1:1 with auth.users, auto-created on signup)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 100),
  college text check (char_length(college) <= 150),
  graduation_year int check (graduation_year between 1990 and 2100),
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill profiles for users who signed up before this migration.
insert into public.profiles (id, full_name)
select u.id, nullif(trim(u.raw_user_meta_data ->> 'full_name'), '')
from auth.users u
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- resumes
-- ---------------------------------------------------------------------------
create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  label text not null check (char_length(label) between 1 and 80),
  file_path text not null,
  file_name text,
  file_size int check (file_size > 0 and file_size <= 5242880),
  is_default boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz
);

create index resumes_user_id_idx on public.resumes (user_id);
-- At most one default resume per user.
create unique index resumes_one_default_per_user on public.resumes (user_id) where is_default;

create trigger resumes_set_updated_at
  before update on public.resumes
  for each row execute function public.set_updated_at();

-- Setting a resume as default clears the flag on the user's other resumes.
create or replace function public.ensure_single_default_resume()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.is_default then
    update public.resumes
       set is_default = false
     where user_id = new.user_id
       and id <> new.id
       and is_default;
  end if;
  return new;
end;
$$;

create trigger resumes_single_default
  before insert or update of is_default on public.resumes
  for each row when (new.is_default)
  execute function public.ensure_single_default_resume();

-- ---------------------------------------------------------------------------
-- applications
-- ---------------------------------------------------------------------------
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,

  company_name text not null check (char_length(company_name) between 1 and 120),
  role_title text not null check (char_length(role_title) between 1 and 150),
  job_type public.job_type not null,
  status public.application_status not null default 'applied',
  source public.job_source,
  work_mode public.work_mode,
  location text,

  job_post_url text check (job_post_url ~* '^https?://'),
  application_url text check (application_url ~* '^https?://'),
  job_ref_id text,

  applied_on date,
  deadline date,
  follow_up_on date,

  exp_min_years numeric(3, 1) check (exp_min_years >= 0),
  exp_max_years numeric(3, 1) check (exp_max_years >= 0),

  comp_type public.comp_type not null default 'not_disclosed',
  comp_min bigint check (comp_min >= 0),   -- rupees
  comp_max bigint check (comp_max >= 0),   -- rupees
  ppo_ctc bigint check (ppo_ctc >= 0),     -- rupees, intern_ppo only
  currency text not null default 'INR',

  skills text[] not null default '{}',
  resume_id uuid references public.resumes (id) on delete set null,

  portal_email text,                       -- never store passwords
  referral_name text,
  referral_contact text,

  cgpa_cutoff numeric(4, 2) check (cgpa_cutoff between 0 and 10),
  backlogs_allowed int check (backlogs_allowed >= 0),
  eligible_branches text[],
  bond_details text,

  notes text,
  jd_text text,

  status_updated_at timestamptz not null default now(),
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz,

  constraint applications_exp_range check (
    exp_min_years is null or exp_max_years is null or exp_min_years <= exp_max_years
  ),
  constraint applications_comp_range check (
    comp_min is null or comp_max is null or comp_min <= comp_max
  )
);

create index applications_user_status_idx on public.applications (user_id, status);
create index applications_user_applied_on_idx on public.applications (user_id, applied_on desc);
create index applications_skills_gin_idx on public.applications using gin (skills);
create index applications_resume_id_idx on public.applications (resume_id);

create trigger applications_set_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

-- Default applied_on to today (IST) for non-"saved" applications,
-- and stamp status_updated_at whenever the status changes.
create or replace function public.applications_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.status_updated_at := now();
  elsif new.status is distinct from old.status then
    new.status_updated_at := now();
  end if;

  if new.applied_on is null and new.status <> 'saved' then
    new.applied_on := (now() at time zone 'Asia/Kolkata')::date;
  end if;

  return new;
end;
$$;

create trigger applications_before_insert
  before insert on public.applications
  for each row execute function public.applications_before_write();

create trigger applications_before_status_update
  before update of status on public.applications
  for each row execute function public.applications_before_write();

-- ---------------------------------------------------------------------------
-- status_history (written only by trigger)
-- ---------------------------------------------------------------------------
create table public.status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id) on delete cascade,
  from_status public.application_status,
  to_status public.application_status not null,
  changed_at timestamptz not null default now()
);

create index status_history_application_idx on public.status_history (application_id, changed_at);

create or replace function public.log_application_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.status_history (application_id, from_status, to_status)
    values (new.id, null, new.status);
  elsif new.status is distinct from old.status then
    insert into public.status_history (application_id, from_status, to_status)
    values (new.id, old.status, new.status);
  end if;
  return null;
end;
$$;

create trigger applications_log_status
  after insert or update of status on public.applications
  for each row execute function public.log_application_status();

-- Trigger functions are not meant to be called directly.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.log_application_status() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.applications enable row level security;
alter table public.status_history enable row level security;

-- Signed-in users only; anon gets nothing.
revoke all on public.profiles, public.resumes, public.applications, public.status_history from anon;
grant select, insert, update, delete
  on public.profiles, public.resumes, public.applications, public.status_history
  to authenticated;

-- profiles: id = auth.uid()
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using (id = (select auth.uid()));

-- resumes: user_id = auth.uid()
create policy "resumes_select_own" on public.resumes
  for select to authenticated using (user_id = (select auth.uid()));
create policy "resumes_insert_own" on public.resumes
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "resumes_update_own" on public.resumes
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "resumes_delete_own" on public.resumes
  for delete to authenticated using (user_id = (select auth.uid()));

-- applications: user_id = auth.uid(); a linked resume must also be the user's own
create policy "applications_select_own" on public.applications
  for select to authenticated using (user_id = (select auth.uid()));
create policy "applications_insert_own" on public.applications
  for insert to authenticated with check (
    user_id = (select auth.uid())
    and (resume_id is null or exists (
      select 1 from public.resumes r where r.id = resume_id and r.user_id = (select auth.uid())
    ))
  );
create policy "applications_update_own" on public.applications
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and (resume_id is null or exists (
      select 1 from public.resumes r where r.id = resume_id and r.user_id = (select auth.uid())
    ))
  );
create policy "applications_delete_own" on public.applications
  for delete to authenticated using (user_id = (select auth.uid()));

-- status_history: via the parent application's user_id
create policy "status_history_select_own" on public.status_history
  for select to authenticated using (exists (
    select 1 from public.applications a
    where a.id = application_id and a.user_id = (select auth.uid())
  ));
create policy "status_history_insert_own" on public.status_history
  for insert to authenticated with check (exists (
    select 1 from public.applications a
    where a.id = application_id and a.user_id = (select auth.uid())
  ));
create policy "status_history_update_own" on public.status_history
  for update to authenticated
  using (exists (
    select 1 from public.applications a
    where a.id = application_id and a.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.applications a
    where a.id = application_id and a.user_id = (select auth.uid())
  ));
create policy "status_history_delete_own" on public.status_history
  for delete to authenticated using (exists (
    select 1 from public.applications a
    where a.id = application_id and a.user_id = (select auth.uid())
  ));

-- ---------------------------------------------------------------------------
-- Storage: private `resumes` bucket — PDF only, 5 MB, path {user_id}/{resume_id}.pdf
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 5242880, array['application/pdf'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy "resumes_storage_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "resumes_storage_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "resumes_storage_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "resumes_storage_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'resumes' and (storage.foldername(name))[1] = (select auth.uid())::text);
