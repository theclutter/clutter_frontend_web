import type { Metadata } from "next";
import { SavedItems } from "./saved-items";

export const metadata: Metadata = { title: "Saved items", robots: { index: false } };

export default function SavedPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl text-ink">Saved items</h1>
      <p className="mt-1 text-ink-muted">Items you&apos;ve saved. Ones that sell or expire are marked so you don&apos;t waste a trip.</p>
      <div className="mt-6">
        <SavedItems />
      </div>
    </div>
  );
}
