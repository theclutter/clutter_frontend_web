"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useSaved } from "@/lib/api/queries";
import { errorMessage } from "@/lib/api/client";
import { ListingGrid } from "@/components/listing-card";
import { EmptyState, ErrorBox, Pagination, Skeleton } from "@/components/ui";

export function SavedItems() {
  const [page, setPage] = useState(1);
  const saved = useSaved(page);
  if (saved.isError) return <ErrorBox message={errorMessage(saved.error)} onRetry={() => void saved.refetch()} />;
  if (!saved.data)
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 10 }, (_, index) => (
          <Skeleton key={index} className="aspect-[3/4] rounded-lg" />
        ))}
      </div>
    );
  if (!saved.data.items.length)
    return (
      <div className="rounded-lg border border-border bg-surface">
        <EmptyState icon={Heart} title="No saved items yet" body="Tap Save on any listing to keep it here." action={<Link href="/listings" className="text-sm font-semibold text-green hover:underline">Browse items</Link>} />
      </div>
    );
  return (
    <>
      <ListingGrid listings={saved.data.items} />
      <div className="mt-6">
        <Pagination page={page} totalPages={saved.data.meta.totalPages} total={saved.data.meta.total} onPage={setPage} />
      </div>
    </>
  );
}
