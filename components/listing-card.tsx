"use client";

import Link from "next/link";
import { Ban, CheckCheck, Clock, EyeOff, FilePen, Hourglass, ImageOff, MapPin, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui";
import { formatNaira } from "@/lib/format";
import type { Freshness, Listing, ListingStatus } from "@/lib/types";

/** "Confirmed 2 days ago" coloured by how fresh the listing is: the product's core promise. */
export function FreshnessBadge({ freshness, status }: { freshness: Freshness | null; status?: ListingStatus }) {
  if (status === "sold") return <Badge tone="info" icon={CheckCheck}>Sold</Badge>;
  if (status === "draft") return <Badge icon={FilePen}>Draft</Badge>;
  if (status === "hidden") return <Badge tone="danger" icon={EyeOff}>Hidden</Badge>;
  if (status === "removed") return <Badge tone="danger" icon={Ban}>Removed</Badge>;
  if (!freshness || status === "expired" || freshness.state === "expired") return <Badge tone="danger" icon={Clock}>Expired</Badge>;
  if (freshness.state === "expiring") return <Badge tone="warning" icon={Hourglass}>{freshness.label}</Badge>;
  return <Badge tone="success" icon={ShieldCheck}>{freshness.label}</Badge>;
}

export function ListingCard({ listing, priority }: { listing: Listing; priority?: boolean }) {
  const cover = listing.images[0]?.url;
  return (
    <Link href={`/listings/${listing.id}`} className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition-shadow hover:shadow-lg hover:shadow-forest/5">
      <div className="relative grid aspect-square place-items-center overflow-hidden bg-muted">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- listing photos come from several hosts
          <img src={cover} alt={listing.title} loading={priority ? "eager" : "lazy"} className="absolute inset-0 size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        ) : (
          <ImageOff className="size-8 text-ink-subtle" />
        )}
        {listing.status === "sold" ? <span className="absolute inset-0 grid place-items-center bg-forest/55 text-sm font-bold tracking-widest text-lime uppercase">Sold</span> : null}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3">
        <p className="font-display text-lg text-ink">{formatNaira(listing.price)}</p>
        <p className="line-clamp-2 min-h-10 text-sm font-semibold text-ink">{listing.title}</p>
        <p className="flex items-center gap-1 text-xs text-ink-muted">
          <MapPin className="size-3.5" /> {listing.area?.name ?? "Abakaliki"}
        </p>
        <div className="mt-auto pt-1">
          <FreshnessBadge freshness={listing.freshness} status={listing.status} />
        </div>
      </div>
    </Link>
  );
}

export function ListingGrid({ listings }: { listings: Listing[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {listings.map((listing, index) => (
        <ListingCard key={listing.id} listing={listing} priority={index < 5} />
      ))}
    </div>
  );
}
