import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Link-based pagination for server-rendered lists, so every page has a crawlable URL. */
export function PageLinks({ page, totalPages, href }: { page: number; totalPages: number; href: (page: number) => string }) {
  if (totalPages <= 1) return null;
  const pages = new Set([1, totalPages, page - 1, page, page + 1].filter((value) => value >= 1 && value <= totalPages));
  const sorted = [...pages].sort((a, b) => a - b);
  const item = "grid h-10 min-w-10 place-items-center rounded-md px-3 text-sm font-semibold";
  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      {page > 1 ? (
        <Link href={href(page - 1)} className={cn(item, "border border-border bg-surface text-ink hover:bg-muted")} aria-label="Previous page">
          <ChevronLeft className="size-4" />
        </Link>
      ) : null}
      {sorted.map((value, index) => (
        <span key={value} className="flex items-center gap-1.5">
          {index > 0 && value - sorted[index - 1]! > 1 ? <span className="px-1 text-ink-subtle">…</span> : null}
          <Link href={href(value)} aria-current={value === page ? "page" : undefined} className={cn(item, value === page ? "bg-forest text-white" : "border border-border bg-surface text-ink hover:bg-muted")}>
            {value}
          </Link>
        </span>
      ))}
      {page < totalPages ? (
        <Link href={href(page + 1)} className={cn(item, "border border-border bg-surface text-ink hover:bg-muted")} aria-label="Next page">
          <ChevronRight className="size-4" />
        </Link>
      ) : null}
    </nav>
  );
}
