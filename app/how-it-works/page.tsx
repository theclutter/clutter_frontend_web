import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Camera, CheckCircle2, Hourglass, MessageCircle, Search } from "lucide-react";
import { StaticPage } from "@/components/static-page";

export const metadata: Metadata = { title: "How it works", description: "How theclutter's 7-day freshness rule keeps every listing recently verified." };

const BUYER = [
  { icon: Search, title: "Find it", body: "Browse by category or area, or search. Every result was confirmed available by its seller in the last 7 days." },
  { icon: MessageCircle, title: "Contact the seller", body: "Chat on WhatsApp or call, straight from the listing. You'll need a verified phone number." },
  { icon: CheckCircle2, title: "Meet and inspect", body: "Meet somewhere public, check the item, then pay. theclutter never handles your money." },
];
const SELLER = [
  { icon: Camera, title: "List in minutes", body: "Add photos, a price and your area. Your listing goes live straight away." },
  { icon: CalendarClock, title: "Live for 7 days", body: "Each listing stays up for 7 days from the last time you confirmed it." },
  { icon: Hourglass, title: "Confirm or it expires", body: "We remind you a day before. Tap \u201cStill available\u201d and it's live for another 7 days. Missed it? Renew any time." },
];

export default function HowItWorksPage() {
  return (
    <StaticPage eyebrow="How it works" title="Every listing is recently verified" intro="Most marketplaces fill up with items that sold weeks ago. theclutter fixes that with one simple rule.">
      <div className="rounded-xl bg-mint p-6 text-forest">
        <p className="font-display text-2xl">The 7-day freshness rule</p>
        <p className="mt-2 !text-forest/80">A listing must be confirmed by its seller at least once every 7 days. If it isn&apos;t, it expires and disappears from search automatically. Editing a listing doesn&apos;t reset the clock: only confirming it does.</p>
      </div>
      <h2>For buyers</h2>
      <Steps items={BUYER} />
      <h2>For sellers</h2>
      <Steps items={SELLER} />
      <h2>Keeping it honest</h2>
      <ul>
        <li>Every seller verifies their phone number before listing.</li>
        <li>Anyone can report a listing. Listings with several reports are hidden while our team checks them.</li>
        <li>Sellers who break the rules are suspended or banned.</li>
      </ul>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/listings" className="rounded-md bg-green px-5 py-3 text-sm font-bold text-white hover:bg-green-700">
          Browse items
        </Link>
        <Link href="/sell" className="rounded-md border border-border-strong px-5 py-3 text-sm font-bold text-ink hover:bg-muted">
          Sell an item
        </Link>
      </div>
    </StaticPage>
  );
}

function Steps({ items }: { items: typeof BUYER }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-3">
      {items.map((item, index) => (
        <li key={item.title} className="rounded-xl border border-border bg-surface p-5">
          <div className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-full bg-forest text-xs font-bold text-lime">{index + 1}</span>
            <item.icon className="size-5 text-green" />
          </div>
          <p className="mt-3 font-semibold text-ink">{item.title}</p>
          <p className="!mt-1 text-sm">{item.body}</p>
        </li>
      ))}
    </ol>
  );
}
