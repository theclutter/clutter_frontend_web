import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarClock, MessageCircle, Search, ShieldCheck, Smartphone } from "lucide-react";
import { getMeta, searchListings } from "@/lib/server/api";
import { ListingGrid } from "@/components/listing-card";
import { categoryIcon } from "@/components/category-icon";

export const dynamic = "force-dynamic";

const PROMISES = [
  { icon: CalendarClock, title: "Confirmed every 7 days", body: "Sellers confirm each item is still available at least once a week. Listings that aren't confirmed disappear on their own." },
  { icon: MessageCircle, title: "Talk to the seller directly", body: "Chat on WhatsApp or call. No middleman, no fees: you agree the price and meet in person." },
  { icon: ShieldCheck, title: "Verified phone numbers", body: "Every seller verifies their phone number before listing, and the community reports anything that looks wrong." },
];

export default async function HomePage() {
  const [meta, fresh] = await Promise.all([getMeta(), searchListings({ sort: "recent" }, 15)]);
  const categories = meta?.categories ?? [];

  return (
    <>
      <section className="relative overflow-hidden bg-forest text-white">
        <div aria-hidden className="absolute -top-32 -right-24 size-[28rem] rounded-full bg-green/30 blur-3xl" />
        <div aria-hidden className="absolute -bottom-40 -left-20 size-[22rem] rounded-full bg-lime/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.25fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-lime">
              <BadgeCheck className="size-4" /> Now live in Abakaliki
            </p>
            <h1 className="mt-5 font-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl">
              Find what you need.
              <br />
              <span className="text-lime">Sell what you don&apos;t.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-mint/80">Every listing on theclutter is recently verified, so you never waste a trip on something that sold last month.</p>
            <form action="/listings" className="mt-8 flex max-w-xl gap-2 rounded-full bg-white p-1.5 shadow-xl shadow-black/20" role="search">
              <label htmlFor="hero-q" className="sr-only">
                Search listings
              </label>
              <Search className="ml-3 size-5 shrink-0 self-center text-ink-subtle" />
              <input id="hero-q" name="q" placeholder="What are you looking for?" className="min-w-0 flex-1 bg-transparent px-1 text-ink placeholder:text-ink-subtle focus:outline-none" />
              <button className="cursor-pointer rounded-full bg-green px-5 py-2.5 text-sm font-bold text-white hover:bg-green-700">Search</button>
            </form>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-mint/70">
              <Link href="/sell" className="inline-flex items-center gap-1 font-semibold text-lime hover:underline">
                Sell an item <ArrowRight className="size-4" />
              </Link>
              <Link href="/how-it-works" className="hover:text-white">
                How the 7-day freshness rule works
              </Link>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur">
              <p className="text-xs font-bold tracking-widest text-lime uppercase">Why it&apos;s different</p>
              <ul className="mt-5 flex flex-col gap-5">
                {PROMISES.map((item) => (
                  <li key={item.title} className="flex gap-4">
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-lime text-forest">
                      <item.icon className="size-5" />
                    </span>
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="mt-0.5 text-sm text-mint/70">{item.body}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {categories.length ? (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
          <SectionTitle title="Browse by category" href="/listings" link="All items" />
          <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {categories.map((category) => {
              const Icon = categoryIcon(category.icon);
              return (
                <Link key={category.id} href={`/listings?category=${category.slug}`} className="group flex flex-col items-center gap-2 rounded-lg border border-border bg-surface p-4 text-center transition-colors hover:border-green hover:bg-mint/40">
                  <span className="grid size-12 place-items-center rounded-full bg-mint text-forest transition-colors group-hover:bg-lime">
                    <Icon className="size-6" />
                  </span>
                  <span className="text-xs leading-tight font-semibold text-ink sm:text-sm">{category.name}</span>
                  <span className="text-[11px] text-ink-subtle tabular">{category.listingCount.toLocaleString()} live</span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <SectionTitle title="Freshly confirmed" subtitle="Sellers confirmed these are still available" href="/listings?sort=recent" link="See more" />
        <div className="mt-6">
          {fresh.items.length ? (
            <ListingGrid listings={fresh.items} />
          ) : (
            <div className="rounded-xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center">
              <p className="font-semibold text-ink">{fresh.ok ? "No live listings yet" : "We couldn't load listings right now"}</p>
              <p className="mt-1 text-sm text-ink-muted">{fresh.ok ? "Be the first to list something in Abakaliki." : "Please refresh the page in a moment."}</p>
              {fresh.ok ? (
                <Link href="/sell" className="mt-5 inline-flex rounded-md bg-green px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700">
                  Sell an item
                </Link>
              ) : null}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:hidden">
        <div className="grid gap-4 sm:grid-cols-3">
          {PROMISES.map((item) => (
            <div key={item.title} className="rounded-lg border border-border bg-surface p-5">
              <item.icon className="size-6 text-green" />
              <p className="mt-3 font-semibold text-ink">{item.title}</p>
              <p className="mt-1 text-sm text-ink-muted">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="grid items-center gap-8 overflow-hidden rounded-2xl bg-mint px-6 py-10 sm:px-10 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-display text-3xl text-forest">Got clutter? Turn it into cash.</h2>
            <p className="mt-3 max-w-lg text-forest/75">List an item in under two minutes with a few photos and a price. Confirm it once a week with one tap and buyers know it&apos;s really there.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/sell" className="rounded-md bg-forest px-5 py-3 text-sm font-bold text-lime hover:bg-forest-800">
                Start selling
              </Link>
              <Link href="/get-the-app" className="inline-flex items-center gap-2 rounded-md border border-forest/20 px-5 py-3 text-sm font-semibold text-forest hover:bg-white/50">
                <Smartphone className="size-4" /> Get the app
              </Link>
            </div>
          </div>
          <ol className="flex flex-col gap-3 text-sm text-forest">
            {["Snap up to 5 photos", "Add a price and your area", "Confirm weekly so it stays live"].map((step, index) => (
              <li key={step} className="flex items-center gap-3 rounded-lg bg-white/70 px-4 py-3 font-semibold">
                <span className="grid size-7 place-items-center rounded-full bg-forest text-xs text-lime">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}

function SectionTitle({ title, subtitle, href, link }: { title: string; subtitle?: string; href: string; link: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-ink-muted">{subtitle}</p> : null}
      </div>
      <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-green hover:underline">
        {link} <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
