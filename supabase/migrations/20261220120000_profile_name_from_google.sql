-- Fill profiles.full_name for Google sign-ups as well as email sign-ups.
-- Email sign-up sends full_name; Google sends full_name and/or name.
-- Trimmed to 100 characters: a longer name would fail the column check and block the sign-up.
-- Runs only for new users, so names edited in Settings are never overwritten.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    left(
      coalesce(
        nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
        nullif(trim(new.raw_user_meta_data ->> 'name'), '')
      ),
      100
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
