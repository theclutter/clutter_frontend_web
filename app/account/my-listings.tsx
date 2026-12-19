"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Eye, Heart, ImageOff, MessageCircle, Plus, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { apiSend, errorMessage } from "@/lib/api/client";
import { useInvalidateListings, useMyListings, useSummary } from "@/lib/api/queries";
import { FreshnessBadge } from "@/components/listing-card";
import { Button, EmptyState, ErrorBox, Pagination, Skeleton, Tabs } from "@/components/ui";
import { formatNaira, timeAgo } from "@/lib/format";
import type { Listing, MyListingTab } from "@/lib/types";

const TABS: { value: MyListingTab; label: string; empty: string }[] = [
  { value: "active", label: "Live", empty: "Nothing live right now. List something and it'll show here." },
  { value: "expiring", label: "Expiring soon", empty: "Nothing needs confirming. Nice work." },
  { value: "expired", label: "Expired", empty: "No expired listings." },
  { value: "draft", label: "Drafts", empty: "No drafts." },
  { value: "sold", label: "Sold", empty: "Nothing sold yet." },
  { value: "hidden", label: "Hidden", empty: "None of your listings are hidden." },
];

export function MyListings() {
  const [tab, setTab] = useState<MyListingTab>("active");
  const [page, setPage] = useState(1);
  const summary = useSummary();
  const listings = useMyListings(tab, page);
  const counts = summary.data?.counts;
  const totals = summary.data?.totals;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-ink">My listings</h1>
          <p className="mt-1 text-ink-muted">Confirm items weekly so buyers know they&apos;re still available.</p>
        </div>
        <Link href="/sell" className="inline-flex h-10 items-center gap-2 rounded-md bg-green px-4 text-sm font-semibold text-white hover:bg-green-700">
          <Plus className="size-4" /> New listing
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Views", value: totals?.views, icon: Eye },
          { label: "Enquiries", value: totals?.contacts, icon: MessageCircle },
          { label: "Saves", value: totals?.saves, icon: Heart },
        ].map((stat) => (
          <div key={stat.label} className="rounded-lg border border-border bg-surface p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
              <stat.icon className="size-3.5" /> {stat.label}
            </p>
            {stat.value === undefined ? <Skeleton className="mt-2 h-7 w-16" /> : <p className="mt-1 text-2xl font-bold text-ink tabular">{stat.value.toLocaleString()}</p>}
          </div>
        ))}
      </div>

      {counts?.expiring ? (
        <button onClick={() => { setTab("expiring"); setPage(1); }} className="flex cursor-pointer items-center gap-3 rounded-lg border border-warning/30 bg-warning-soft px-5 py-4 text-left">
          <RefreshCw className="size-5 shrink-0 text-warning" />
          <span className="text-sm text-ink">
            <strong>{counts.expiring} {counts.expiring === 1 ? "listing expires" : "listings expire"} soon.</strong> Confirm {counts.expiring === 1 ? "it's" : "they're"} still available to keep {counts.expiring === 1 ? "it" : "them"} live.
          </span>
        </button>
      ) : null}

      <Tabs
        items={TABS.map((item) => ({ value: item.value, label: item.label, count: counts?.[item.value] }))}
        value={tab}
        onChange={(value) => {
          setTab(value);
          setPage(1);
        }}
      />

      {listings.isError ? (
        <ErrorBox message={errorMessage(listings.error)} onRetry={() => void listings.refetch()} />
      ) : !listings.data ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-24 rounded-lg" />
          ))}
        </div>
      ) : listings.data.items.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface">
          <EmptyState icon={Plus} title="Nothing here" body={TABS.find((item) => item.value === tab)!.empty} action={tab === "active" ? <Link href="/sell" className="text-sm font-semibold text-green hover:underline">Sell an item</Link> : undefined} />
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <ul className="divide-y divide-border">
            {listings.data.items.map((listing) => (
              <MyListingRow key={listing.id} listing={listing} />
            ))}
          </ul>
          <Pagination page={page} totalPages={listings.data.meta.totalPages} total={listings.data.meta.total} onPage={setPage} />
        </div>
      )}
    </div>
  );
}

function MyListingRow({ listing }: { listing: Listing }) {
  const invalidate = useInvalidateListings();
  const [busy, setBusy] = useState(false);
  const cover = listing.images[0]?.url;
  const canConfirm = (listing.status === "active" && listing.freshness?.canConfirm) || listing.status === "expired";

  async function confirm() {
    setBusy(true);
    try {
      const result = await apiSend<Listing & { renewed?: boolean }>("POST", `/listings/${listing.id}/confirm`);
      toast.success(result.renewed ? "Renewed for another 7 days" : "Confirmed. It's live for another 7 days.");
      invalidate();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="flex items-center gap-4 p-4">
      <Link href={`/listings/${listing.id}`} className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- listing photo */}
        {cover ? <img src={cover} alt="" className="size-full object-cover" /> : <ImageOff className="size-6 text-ink-subtle" />}
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={`/listings/${listing.id}`} className="line-clamp-1 font-semibold text-ink hover:underline">
          {listing.title}
        </Link>
        <p className="font-semibold text-ink tabular">{formatNaira(listing.price)}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
          <FreshnessBadge freshness={listing.freshness} status={listing.status} />
          <span className="inline-flex items-center gap-1 tabular">
            <Eye className="size-3.5" /> {listing.viewCount ?? 0}
          </span>
          <span className="inline-flex items-center gap-1 tabular">
            <MessageCircle className="size-3.5" /> {listing.contactCount ?? 0}
          </span>
          <span className="hidden sm:inline">Updated {timeAgo(listing.updatedAt)}</span>
        </div>
      </div>
      {canConfirm ? (
        <Button size="sm" icon={listing.status === "expired" ? RefreshCw : CheckCircle2} loading={busy} onClick={() => void confirm()}>
          <span className="hidden sm:inline">{listing.status === "expired" ? "Renew" : "Still available"}</span>
        </Button>
      ) : (
        <Link href={`/listings/${listing.id}`} className="hidden rounded-md border border-border-strong px-3 py-1.5 text-xs font-semibold text-ink hover:bg-muted sm:block">
          Manage
        </Link>
      )}
    </li>
  );
}
