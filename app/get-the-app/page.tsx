import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Apple, Bell, Camera, Smartphone } from "lucide-react";
import { ANDROID_URL, IOS_URL } from "@/lib/site";

export const metadata: Metadata = { title: "Get the app", description: "theclutter for Android and iPhone: list in seconds with your camera and get reminders to keep listings live." };

export default function GetTheAppPage() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
      <div>
        <p className="text-xs font-bold tracking-widest text-green uppercase">Mobile app</p>
        <h1 className="mt-3 font-display text-4xl text-ink sm:text-5xl">theclutter in your pocket</h1>
        <p className="mt-4 text-lg text-ink-muted">Everything on the website, plus the things a phone does best.</p>
        <ul className="mt-8 flex flex-col gap-4">
          {[
            { icon: Camera, text: "Snap photos and list an item in under a minute" },
            { icon: Bell, text: "Get a reminder the day before a listing expires, and confirm with one tap" },
            { icon: Smartphone, text: "Hear straight away when a buyer gets in touch" },
          ].map((item) => (
            <li key={item.text} className="flex items-center gap-3 text-ink">
              <span className="grid size-10 place-items-center rounded-lg bg-mint text-forest">
                <item.icon className="size-5" />
              </span>
              {item.text}
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <StoreLink href={ANDROID_URL} icon={Smartphone} label="Android" sub="Get it on Google Play" />
          <StoreLink href={IOS_URL} icon={Apple} label="iPhone" sub="Download on the App Store" />
        </div>
        {!ANDROID_URL && !IOS_URL ? <p className="mt-4 text-sm text-ink-muted">The apps are in testing for the Abakaliki pilot. Until then, everything works here on the website.</p> : null}
      </div>
      <div className="relative mx-auto grid aspect-square w-full max-w-md place-items-center rounded-[2.5rem] bg-forest">
        <div aria-hidden className="absolute inset-10 rounded-full bg-green/30 blur-3xl" />
        <Image src="/brand/logo-mark-lime.svg" alt="theclutter" width={180} height={180} className="relative" />
      </div>
    </section>
  );
}

function StoreLink({ href, icon: Icon, label, sub }: { href: string | null; icon: typeof Apple; label: string; sub: string }) {
  const body = (
    <>
      <Icon className="size-7" />
      <span className="text-left leading-tight">
        <span className="block text-[11px] opacity-80">{href ? sub : "Coming soon"}</span>
        <span className="block font-bold">{label}</span>
      </span>
    </>
  );
  return href ? (
    <Link href={href} className="inline-flex items-center gap-3 rounded-lg bg-forest px-5 py-3 text-white hover:bg-forest-800" target="_blank" rel="noopener noreferrer">
      {body}
    </Link>
  ) : (
    <span className="inline-flex cursor-not-allowed items-center gap-3 rounded-lg bg-muted px-5 py-3 text-ink-muted" aria-disabled>
      {body}
    </span>
  );
}
