import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { getMeta, searchListings } from "@/lib/server/api";
import { ListingGrid } from "@/components/listing-card";
import { categoryIcon } from "@/components/category-icon";

export const dynamic = "force-dynamic";

const PROMISES = [
  { title: "Confirmed every 7 days", body: "Sellers confirm each item is still available at least once a week. Listings that aren't confirmed are taken down automatically." },
  { title: "Deal with the seller directly", body: "Message on WhatsApp or call from the listing. No middleman and no fees: agree the price and meet in person." },
  { title: "Verified phone numbers", body: "Every seller verifies their phone number before listing, and anyone can report a listing that looks wrong." },
];

export default async function HomePage() {
  const [meta, fresh] = await Promise.all([getMeta(), searchListings({ sort: "recent" }, 15)]);
  const categories = meta?.categories ?? [];

  return (
    <>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
          <h1 className="max-w-2xl font-display text-3xl leading-tight text-ink sm:text-4xl">Buy and sell used items in Abakaliki</h1>
          <p className="mt-3 max-w-xl text-base text-ink-muted sm:text-lg">Every item here was confirmed available by its seller in the last 7 days, so you don&apos;t waste a trip on something that&apos;s already gone.</p>
          <form action="/listings" className="mt-7 flex max-w-2xl gap-2" role="search">
            <label htmlFor="hero-q" className="sr-only">
              Search listings
            </label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-subtle" />
              <input id="hero-q" name="q" placeholder="What are you looking for?" className="h-12 w-full rounded-md border border-border-strong bg-surface pr-4 pl-11 text-base text-ink placeholder:text-ink-subtle focus:border-green focus:ring-1 focus:ring-green focus:outline-none" />
            </div>
            <button className="h-12 cursor-pointer rounded-md bg-green px-6 text-sm font-semibold text-white shadow-sm hover:bg-green-700">Search</button>
          </form>
          <p className="mt-4 text-sm text-ink-muted">
            Have something to sell?{" "}
            <Link href="/sell" className="font-semibold text-green hover:underline">
              List it for free
            </Link>
          </p>
        </div>
      </section>

      {categories.length ? (
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
          <SectionTitle title="Categories" href="/listings" link="All items" />
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => {
              const Icon = categoryIcon(category.icon);
              return (
                <Link key={category.id} href={`/listings?category=${category.slug}`} className="flex items-center gap-3 rounded-md border border-border bg-surface px-3 py-3 transition-colors hover:border-border-strong hover:bg-mist">
                  <Icon className="size-5 shrink-0 text-forest" strokeWidth={1.75} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink">{category.name}</span>
                    <span className="block text-xs text-ink-subtle tabular">{category.listingCount.toLocaleString()} items</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6">
        <SectionTitle title="Recently confirmed" subtitle="Sellers confirmed these are still available" href="/listings?sort=recent" link="See all" />
        <div className="mt-4">
          {fresh.items.length ? (
            <ListingGrid listings={fresh.items} />
          ) : (
            <div className="rounded-lg border border-border bg-surface px-6 py-12 text-center">
              <p className="font-semibold text-ink">{fresh.ok ? "No listings yet" : "We couldn't load listings right now"}</p>
              <p className="mt-1 text-sm text-ink-muted">{fresh.ok ? "Be the first to list something in Abakaliki." : "Please refresh the page in a moment."}</p>
              {fresh.ok ? (
                <Link href="/sell" className="mt-5 inline-flex rounded-md bg-green px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-green-700">
                  Sell an item
                </Link>
              ) : null}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
          {PROMISES.map((item) => (
            <div key={item.title} className="bg-surface p-6">
              <h2 className="font-semibold text-ink">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{item.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm">
          <Link href="/how-it-works" className="font-semibold text-green hover:underline">
            Learn how theclutter works
          </Link>
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="flex flex-col gap-6 rounded-lg bg-forest px-6 py-8 sm:px-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-display text-2xl text-white">Sell what you no longer need</h2>
            <p className="mt-2 max-w-lg text-sm text-white/75">Add a few photos, a price and your area. Listing is free, and buyers contact you directly.</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/sell" className="rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-forest hover:bg-mist">
              Start selling
            </Link>
            <Link href="/get-the-app" className="rounded-md border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
              Get the app
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionTitle({ title, subtitle, href, link }: { title: string; subtitle?: string; href: string; link: string }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-xl text-ink">{title}</h2>
        {subtitle ? <p className="mt-0.5 text-sm text-ink-muted">{subtitle}</p> : null}
      </div>
      <Link href={href} className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-green hover:underline">
        {link} <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
