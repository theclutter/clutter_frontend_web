"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Rocket, ShieldCheck } from "lucide-react";
import { apiSend, errorMessage, isApiError } from "@/lib/api/client";
import { useInvalidateListings, useMe, useMeta, useSummary } from "@/lib/api/queries";
import { emptyDraft, inputFrom, ListingForm, validateDraft, type ListingDraft } from "@/components/listing-form";
import { Button, ErrorBox, Skeleton } from "@/components/ui";
import { fieldErrors } from "@/lib/validation";
import type { Listing, Me, Meta } from "@/lib/types";

export function SellForm() {
  const meta = useMeta();
  const me = useMe(true);
  if (meta.isError) return <ErrorBox message={errorMessage(meta.error)} onRetry={() => void meta.refetch()} />;
  if (!meta.data || me.isLoading) return <FormSkeleton />;
  if (!me.data) return <ErrorBox message="Please sign in again to sell." />;
  return <Form meta={meta.data} me={me.data} />;
}

function Form({ meta, me }: { meta: Meta; me: Me }) {
  const router = useRouter();
  const invalidate = useInvalidateListings();
  const summary = useSummary();
  const [draft, setDraft] = useState<ListingDraft>(() => emptyDraft(me.area?.id ?? ""));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<"publish" | "draft" | null>(null);
  const needsPhone = meta.rules.requirePhoneToSell && !me.phoneVerified;
  const atLimit = (summary.data?.counts.active ?? 0) >= meta.rules.maxActiveListings;

  async function save(publish: boolean) {
    const problems = validateDraft(draft, meta, publish);
    setErrors(problems);
    if (Object.keys(problems).length) {
      toast.error("Please fix the highlighted fields");
      return;
    }
    setBusy(publish ? "publish" : "draft");
    try {
      const listing = await apiSend<Listing>("POST", "/listings", { ...inputFrom(draft), publish });
      invalidate();
      toast.success(publish ? "Your item is live!" : "Draft saved");
      router.push(`/listings/${listing.id}`);
    } catch (error) {
      const draftId = isApiError(error) && (error.details as { draftId?: string } | undefined)?.draftId;
      if (draftId) {
        // The listing was saved as a draft; only publishing failed.
        invalidate();
        toast.error(errorMessage(error), { description: "We saved it as a draft." });
        router.push(isApiError(error, "PHONE_VERIFICATION_REQUIRED") ? `/account/phone?next=/listings/${draftId}` : `/listings/${draftId}`);
        return;
      }
      const fields = fieldErrors(error);
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(error) });
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {needsPhone ? (
        <div className="flex flex-col gap-3 rounded-lg border border-warning/30 bg-warning-soft p-5 sm:flex-row sm:items-center">
          <ShieldCheck className="size-8 shrink-0 text-warning" />
          <div className="flex-1">
            <p className="font-semibold text-ink">Verify your phone number to publish</p>
            <p className="text-sm text-ink-muted">Buyers reach you on it. You can still fill this in and save a draft.</p>
          </div>
          <Link href="/account/phone?next=/sell" className="rounded-md bg-forest px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-forest-800">
            Verify now
          </Link>
        </div>
      ) : null}
      {atLimit ? (
        <p className="rounded-lg bg-info-soft px-5 py-4 text-sm text-ink">
          You have {meta.rules.maxActiveListings} live listings, the most allowed at once. Mark one as sold or delete one to publish another.
        </p>
      ) : null}
      <ListingForm
        meta={meta}
        draft={draft}
        onChange={setDraft}
        errors={errors}
        actions={
          <>
            <Button variant="outline" size="lg" loading={busy === "draft"} disabled={busy !== null} onClick={() => void save(false)}>
              Save as draft
            </Button>
            <Button size="lg" icon={Rocket} loading={busy === "publish"} disabled={busy !== null || needsPhone || atLimit} onClick={() => void save(true)}>
              Publish listing
            </Button>
          </>
        }
      />
    </div>
  );
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-48 rounded-lg" />
      <Skeleton className="h-72 rounded-lg" />
      <Skeleton className="h-40 rounded-lg" />
    </div>
  );
}
