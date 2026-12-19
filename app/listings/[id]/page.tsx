import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, CalendarDays, ChevronRight, MapPin, ShieldAlert, Tag } from "lucide-react";
import { getListing, getSimilar, isSignedIn } from "@/lib/server/api";
import { ListingGallery } from "@/components/listing-gallery";
import { ContactPanel, OwnerPanel, ReportButton, SaveButton, ShareButton } from "@/components/listing-actions";
import { FreshnessBadge, ListingGrid } from "@/components/listing-card";
import { Avatar, Badge } from "@/components/ui";
import { formatDate, formatNaira, memberSince, timeAgo } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

/** One API call per request, shared by the metadata and the page (it also counts the view once). */
const load = cache(async (id: string) => getListing(id));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { data: listing } = await load(id);
  if (!listing) return { title: "Listing not found" };
  const description = `${formatNaira(listing.price)} · ${listing.conditionLabel} · ${listing.area?.name ?? "Abakaliki"}. ${listing.description.slice(0, 140)}`;
  const publicView = listing.status === "active";
  return {
    title: `${listing.title} · ${formatNaira(listing.price)}`,
    description,
    alternates: { canonical: `/listings/${listing.id}` },
    robots: publicView ? undefined : { index: false },
    openGraph: { title: listing.title, description, type: "website", url: `/listings/${listing.id}`, images: listing.images.slice(0, 1).map((image) => ({ url: image.url, alt: listing.title })) },
  };
}

export default async function ListingPage({ params }: Props) {
  const { id } = await params;
  const [{ data: listing }, signedIn] = await Promise.all([load(id), isSignedIn()]);
  if (!listing) notFound();
  const similar = await getSimilar(listing.id);
  const seller = listing.seller;
  const unavailable = listing.status !== "active" || listing.freshness?.state === "expired";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: listing.description,
    image: listing.images.map((image) => image.url),
    category: listing.category?.name,
    itemCondition: listing.condition === "for_parts" ? "https://schema.org/DamagedCondition" : "https://schema.org/UsedCondition",
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/listings/${listing.id}`,
      priceCurrency: "NGN",
      price: (listing.price / 100).toFixed(2),
      availability: unavailable ? (listing.status === "sold" ? "https://schema.org/SoldOut" : "https://schema.org/Discontinued") : "https://schema.org/InStock",
      priceValidUntil: listing.expiresAt?.slice(0, 10),
      areaServed: { "@type": "City", name: listing.area?.city ?? "Abakaliki" },
      seller: seller ? { "@type": "Person", name: seller.name } : undefined,
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav className="flex flex-wrap items-center gap-1 text-sm text-ink-muted" aria-label="Breadcrumb">
        <Link href="/listings" className="hover:text-ink">
          Browse
        </Link>
        {listing.category ? (
          <>
            <ChevronRight className="size-4" />
            <Link href={`/listings?category=${listing.category.slug}`} className="hover:text-ink">
              {listing.category.name}
            </Link>
          </>
        ) : null}
        <ChevronRight className="size-4" />
        <span className="line-clamp-1 text-ink">{listing.title}</span>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.35fr_1fr]">
        <div className="flex flex-col gap-8">
          <ListingGallery images={listing.images} title={listing.title} dimmed={unavailable} />
          <section className="hidden lg:block">
            <Description listing={listing} />
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <FreshnessBadge freshness={listing.freshness} status={listing.status} />
              <Badge>{listing.conditionLabel}</Badge>
              {listing.negotiable ? <Badge tone="info">Negotiable</Badge> : null}
            </div>
            <h1 className="text-xl font-semibold text-ink sm:text-2xl">{listing.title}</h1>
            <p className="text-3xl font-bold text-ink tabular">{formatNaira(listing.price)}</p>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" /> {listing.area ? `${listing.area.name}, ${listing.area.city}` : "Abakaliki"}
              </span>
              {listing.lastConfirmedAt ? (
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="size-4 text-green" /> Confirmed {timeAgo(listing.lastConfirmedAt)}
                </span>
              ) : null}
              {listing.publishedAt ? (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-4" /> Listed {formatDate(listing.publishedAt)}
                </span>
              ) : null}
            </div>
          </div>

          {listing.isOwner ? (
            <OwnerPanel listing={listing} />
          ) : (
            <>
              <ContactPanel listing={listing} signedIn={signedIn} />
              <div className="flex gap-2">
                {!unavailable ? <SaveButton listing={listing} signedIn={signedIn} /> : null}
                <ShareButton title={listing.title} />
              </div>
            </>
          )}

          {seller ? (
            <Link href={`/sellers/${seller.id}`} className="flex items-center gap-4 rounded-lg border border-border bg-surface p-4 hover:border-border-strong">
              <Avatar name={seller.name} src={seller.avatarUrl} size={52} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-semibold text-ink">
                  <span className="truncate">{seller.name}</span>
                  {seller.phoneVerified ? <BadgeCheck className="size-4 shrink-0 text-green" aria-label="Verified phone" /> : null}
                </p>
                <p className="text-sm text-ink-muted">
                  {seller.memberSince ? `Member since ${memberSince(seller.memberSince)}` : "theclutter seller"}
                  {listing.sellerActiveCount ? ` · ${listing.sellerActiveCount} live ${listing.sellerActiveCount === 1 ? "item" : "items"}` : ""}
                </p>
              </div>
              <ChevronRight className="size-5 text-ink-subtle" />
            </Link>
          ) : null}

          <div className="rounded-lg border border-border bg-surface p-4 text-sm text-ink">
            <p className="flex items-center gap-2 font-semibold">
              <ShieldAlert className="size-4 text-warning" /> Stay safe
            </p>
            <p className="mt-1 text-ink-muted">Meet in a public place, inspect the item before paying, and never send money in advance.</p>
            <Link href="/safety" className="mt-2 inline-block font-semibold text-forest hover:underline">
              Read our safety tips
            </Link>
          </div>

          <section className="lg:hidden">
            <Description listing={listing} />
          </section>

          {!listing.isOwner ? (
            <div>
              <ReportButton listingId={listing.id} signedIn={signedIn} />
            </div>
          ) : null}
        </div>
      </div>

      {similar.length ? (
        <section className="mt-16">
          <h2 className="font-display text-xl text-ink">Similar items</h2>
          <div className="mt-5">
            <ListingGrid listings={similar.slice(0, 10)} />
          </div>
        </section>
      ) : null}
    </div>
  );
}

function Description({ listing }: { listing: NonNullable<Awaited<ReturnType<typeof getListing>>["data"]> }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-ink">Description</h2>
      <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-ink">{listing.description}</p>
      <dl className="mt-6 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
        <Detail label="Condition" value={listing.conditionLabel} />
        <Detail label="Category" value={listing.category?.name ?? "Other"} />
        <Detail label="Price" value={listing.negotiable ? "Negotiable" : "Fixed"} icon />
      </dl>
    </div>
  );
}

function Detail({ label, value, icon }: { label: string; value: string; icon?: boolean }) {
  return (
    <div className="rounded-lg bg-surface px-4 py-3 ring-1 ring-border">
      <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
      <dd className="mt-0.5 flex items-center gap-1.5 font-semibold text-ink">
        {icon ? <Tag className="size-3.5" /> : null}
        {value}
      </dd>
    </div>
  );
}
