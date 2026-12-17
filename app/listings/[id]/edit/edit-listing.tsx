"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiSend, errorMessage } from "@/lib/api/client";
import { useInvalidateListings, useMeta, useOwnListing } from "@/lib/api/queries";
import { draftFrom, inputFrom, ListingForm, validateDraft, type ListingDraft } from "@/components/listing-form";
import { Button, ErrorBox, Skeleton } from "@/components/ui";
import { fieldErrors } from "@/lib/validation";
import type { Listing, Meta } from "@/lib/types";

export function EditListing({ id }: { id: string }) {
  const meta = useMeta();
  const listing = useOwnListing(id);
  if (meta.isError || listing.isError) return <ErrorBox message={errorMessage(meta.error ?? listing.error)} />;
  if (!meta.data || !listing.data) return <Skeleton className="h-[36rem] rounded-xl" />;
  if (!listing.data.isOwner) return <ErrorBox message="You can only edit your own listings." />;
  if (listing.data.status === "sold" || listing.data.status === "removed") return <ErrorBox message="This listing can no longer be edited." />;
  return <EditForm meta={meta.data} listing={listing.data} />;
}

function EditForm({ meta, listing }: { meta: Meta; listing: Listing }) {
  const router = useRouter();
  const invalidate = useInvalidateListings();
  const [draft, setDraft] = useState<ListingDraft>(() => draftFrom(listing));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function save() {
    const problems = validateDraft(draft, meta, listing.status !== "draft");
    setErrors(problems);
    if (Object.keys(problems).length) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setBusy(true);
    try {
      await apiSend<Listing>("PATCH", `/listings/${listing.id}`, inputFrom(draft));
      invalidate();
      toast.success("Changes saved");
      router.push(`/listings/${listing.id}`);
      router.refresh();
    } catch (error) {
      const fields = fieldErrors(error);
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(error) });
      setBusy(false);
    }
  }

  return (
    <ListingForm
      meta={meta}
      draft={draft}
      onChange={setDraft}
      errors={errors}
      actions={
        <>
          <Link href={`/listings/${listing.id}`} className="inline-flex h-11 items-center justify-center rounded-md border border-border-strong bg-surface px-5 text-sm font-semibold text-ink hover:bg-muted">
            Cancel
          </Link>
          <Button size="lg" loading={busy} onClick={() => void save()}>
            Save changes
          </Button>
        </>
      }
    />
  );
}
