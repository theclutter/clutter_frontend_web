import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BadgeCheck, CalendarDays, MapPin, PackageOpen } from "lucide-react";
import { getSeller, getSellerListings } from "@/lib/server/api";
import { ListingGrid } from "@/components/listing-card";
import { PageLinks } from "@/components/page-links";
import { Avatar } from "@/components/ui";
import { memberSince } from "@/lib/format";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string }> };

const loadSeller = cache(getSeller);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const seller = await loadSeller((await params).id);
  if (!seller) return { title: "Seller not found" };
  return { title: `${seller.name} on theclutter`, description: `${seller.activeCount} items for sale by ${seller.name} in ${seller.area?.name ?? "Abakaliki"}.` };
}

export default async function SellerPage({ params, searchParams }: Props) {
  const { id } = await params;
  const page = Math.max(1, Number((await searchParams).page) || 1);
  const [seller, listings] = await Promise.all([loadSeller(id), getSellerListings(id, page)]);
  if (!seller) notFound();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <section className="flex flex-col gap-6 rounded-2xl bg-forest p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <Avatar name={seller.name} src={seller.avatarUrl} size={88} />
        <div className="flex-1">
          <h1 className="flex items-center gap-2 font-display text-3xl">
            {seller.name}
            {seller.phoneVerified ? <BadgeCheck className="size-6 text-lime" aria-label="Verified phone number" /> : null}
          </h1>
          {seller.bio ? <p className="mt-2 max-w-2xl text-mint/80">{seller.bio}</p> : null}
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-mint/70">
            {seller.area ? (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" /> {seller.area.name}, {seller.area.city}
              </span>
            ) : null}
            {seller.memberSince ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-4" /> Member since {memberSince(seller.memberSince)}
              </span>
            ) : null}
            {seller.phoneVerified ? <span className="inline-flex items-center gap-1.5 text-lime">Phone verified</span> : null}
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-3 sm:w-56">
          <div className="rounded-lg bg-white/10 px-4 py-3 text-center">
            <dd className="font-display text-2xl text-lime tabular">{seller.activeCount}</dd>
            <dt className="text-xs text-mint/70">Live items</dt>
          </div>
          <div className="rounded-lg bg-white/10 px-4 py-3 text-center">
            <dd className="font-display text-2xl text-lime tabular">{seller.soldCount}</dd>
            <dt className="text-xs text-mint/70">Sold</dt>
          </div>
        </dl>
      </section>

      <h2 className="mt-10 font-display text-2xl text-ink">Items for sale</h2>
      <div className="mt-5">
        {listings.items.length ? (
          <ListingGrid listings={listings.items} />
        ) : (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-border-strong bg-surface px-6 py-14 text-center">
            <PackageOpen className="size-10 text-ink-subtle" />
            <p className="mt-3 font-semibold text-ink">No live items right now</p>
            <p className="mt-1 text-sm text-ink-muted">Check back soon.</p>
          </div>
        )}
      </div>
      <PageLinks page={listings.meta.page} totalPages={listings.meta.totalPages} href={(value) => `/sellers/${id}?page=${value}`} />
    </div>
  );
}
