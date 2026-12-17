import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-24 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-mint text-forest">
        <SearchX className="size-8" />
      </span>
      <h1 className="mt-6 font-display text-3xl text-ink">We couldn&apos;t find that</h1>
      <p className="mt-2 text-ink-muted">The page or listing may have been removed, or the link is wrong.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/listings" className="rounded-md bg-green px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700">
          Browse items
        </Link>
        <Link href="/" className="rounded-md border border-border-strong px-5 py-2.5 text-sm font-semibold text-ink hover:bg-muted">
          Home
        </Link>
      </div>
    </div>
  );
}
