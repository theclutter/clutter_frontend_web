import type { Metadata } from "next";
import { SellForm } from "./sell-form";

export const metadata: Metadata = { title: "Sell an item", robots: { index: false } };

export default function SellPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl text-ink">Sell an item</h1>
      <p className="mt-2 text-ink-muted">Your listing stays live for 7 days. Confirm it&apos;s still available each week to keep it up.</p>
      <div className="mt-8">
        <SellForm />
      </div>
    </div>
  );
}
