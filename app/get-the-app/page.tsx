import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Apple, Smartphone } from "lucide-react";
import { ANDROID_URL, IOS_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Get the app", description: "theclutter for Android and iPhone: list in seconds with your camera and get reminders to keep listings live." };

const FEATURES = [
  { title: "List in under a minute", body: "Take photos with your camera and post straight from your phone." },
  { title: "Reminders before a listing expires", body: "Get a notification the day before, and confirm it's still available with one tap." },
  { title: "Know when a buyer gets in touch", body: "See enquiries as soon as they come in." },
];

export default function GetTheAppPage() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <p className="text-sm font-medium text-green">Mobile app</p>
        <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">theclutter for Android and iPhone</h1>
        <p className="mt-3 text-lg text-ink-muted">Everything on the website, plus the things a phone does best.</p>
        <dl className="mt-8 flex flex-col divide-y divide-border border-y border-border">
          {FEATURES.map((item) => (
            <div key={item.title} className="py-4">
              <dt className="font-semibold text-ink">{item.title}</dt>
              <dd className="mt-1 text-sm text-ink-muted">{item.body}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <StoreLink href={ANDROID_URL} icon={Smartphone} label="Android" sub="Get it on Google Play" />
          <StoreLink href={IOS_URL} icon={Apple} label="iPhone" sub="Download on the App Store" />
        </div>
        {!ANDROID_URL && !IOS_URL ? <p className="mt-4 text-sm text-ink-muted">The apps are in testing for the Abakaliki pilot. Until then, everything works here on the website.</p> : null}
      </div>
      <div className="mx-auto hidden w-full max-w-sm place-items-center rounded-lg border border-border bg-surface p-12 lg:grid">
        <Image src="/brand/logo-mark-green.svg" alt="theclutter" width={140} height={140} />
      </div>
    </section>
  );
}

function StoreLink({ href, icon: Icon, label, sub }: { href: string | null; icon: typeof Apple; label: string; sub: string }) {
  const body = (
    <>
      <Icon className="size-6" />
      <span className="text-left leading-tight">
        <span className="block text-xs opacity-80">{href ? sub : "Coming soon"}</span>
        <span className="block font-semibold">{label}</span>
      </span>
    </>
  );
  return href ? (
    <Link href={href} className="inline-flex items-center gap-3 rounded-md bg-forest px-5 py-2.5 text-white hover:bg-forest-800" target="_blank" rel="noopener noreferrer">
      {body}
    </Link>
  ) : (
    <span className="inline-flex cursor-not-allowed items-center gap-3 rounded-md border border-border bg-surface px-5 py-2.5 text-ink-muted" aria-disabled>
      {body}
    </span>
  );
}
