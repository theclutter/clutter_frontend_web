import type { Metadata } from "next";
import { EditListing } from "./edit-listing";

export const metadata: Metadata = { title: "Edit listing", robots: { index: false } };

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl text-ink">Edit listing</h1>
      <p className="mt-2 text-ink-muted">Editing doesn&apos;t reset the 7-day clock. Use &ldquo;Still available&rdquo; on the listing to do that.</p>
      <div className="mt-8">
        <EditListing id={id} />
      </div>
    </div>
  );
}
