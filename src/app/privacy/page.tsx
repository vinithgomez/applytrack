import type { Metadata } from "next";
import { Logo } from "@/components/brand/logo";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What ApplyTrack stores, why, who processes it and how to have it deleted.",
};

const CONTACT_EMAIL = "vinithgomez36@gmail.com";

const SECTIONS: { title: string; items: string[] }[] = [
  {
    title: "What we store",
    items: [
      "Account details: your email address and name. If you use Google sign-in, Google shares your name, email address, profile picture link and Google account ID. We never see your Google password.",
      "Profile details you choose to add: college and graduation year.",
      "What you enter about applications: companies, roles, links, dates, status, pay, notes, job descriptions, portal emails and referral contacts.",
      "Resumes: the PDF files you upload, with their labels and notes.",
      "Technical logs: our hosting and database providers may record details such as IP address, browser and request time to run and protect the service.",
    ],
  },
  {
    title: "How we use it",
    items: [
      "To sign you in and show you your own applications, resumes and reminders, and to keep the service secure and working.",
      "Google account data is used only to sign you in and fill in your profile name. We don't access your Gmail, Drive, contacts or calendar.",
      "We don't sell your data, show ads, or use your data for advertising.",
    ],
  },
  {
    title: "Who can access it",
    items: [
      "Other users can't see your data: database rules limit each account to its own records, and resumes are in private storage.",
      "The person who runs ApplyTrack can technically access the database, and does so only to maintain the service, fix problems or answer your requests.",
      "Service providers process data for us: Supabase (database, sign-in and file storage, hosted in Singapore), Vercel (website hosting) and Google (if you sign in with Google). They may process data outside your country.",
      "We may disclose data if the law requires it.",
    ],
  },
  {
    title: "Cookies",
    items: [
      "We use only the cookies needed to sign you in and keep you signed in. Your light or dark theme choice is saved in your browser. We don't use analytics or advertising cookies.",
    ],
  },
  {
    title: "Keeping and deleting your data",
    items: [
      "We keep your data while your account exists. You can edit or delete applications and resumes in the app at any time.",
      "To delete your whole account, or get a copy of your data, email us from the address on your account. We'll delete your account, applications and resumes within 30 days. Copies in provider backups and logs may remain for a limited time after that.",
      "You can remove ApplyTrack's access to your Google account in your Google Account settings. This doesn't delete your ApplyTrack data.",
    ],
  },
  {
    title: "Changes to this policy",
    items: ["If this policy changes, we'll update this page and the date at the top."],
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-10 md:py-16">
      <Logo />
      <h1 className="mt-10 text-3xl font-semibold tracking-tight">Privacy policy</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated: 20 Dec 2026</p>
      <p className="mt-6">
        ApplyTrack helps students keep track of job and internship applications. This page explains what data it stores
        and what happens to it.
      </p>
      {SECTIONS.map(({ title, items }) => (
        <section key={title} className="mt-8">
          <h2 className="text-lg font-semibold">{title}</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-muted-foreground">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
      <section className="mt-8">
        <h2 className="text-lg font-semibold">Contact</h2>
        <p className="mt-3 text-muted-foreground">
          Questions or requests:{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="font-medium break-all text-foreground underline underline-offset-4"
          >
            {CONTACT_EMAIL}
          </a>
        </p>
      </section>
    </main>
  );
}
