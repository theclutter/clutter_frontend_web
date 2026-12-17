"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CheckCircle2, Flag, Heart, MessageCircle, MessageSquareText, Pencil, Phone, RefreshCw, Rocket, Share2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiSend, errorMessage, isApiError } from "@/lib/api/client";
import { useContact, useInvalidateListings, useMeta } from "@/lib/api/queries";
import type { Listing } from "@/lib/types";
import { Button, Dialog, Field, Select, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils";
import { formatDate, timeUntil } from "@/lib/format";

const loginHref = (path: string) => `/login?next=${encodeURIComponent(path)}`;

/** WhatsApp / call buttons. The number is only revealed (and the enquiry counted) when a signed-in, verified buyer asks. */
export function ContactPanel({ listing, signedIn }: { listing: Listing; signedIn: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const contact = useContact(listing.id);
  const [revealed, setRevealed] = useState<string | null>(null);
  const available = listing.status === "active" && listing.freshness?.state !== "expired";

  if (!available) {
    return (
      <div className="rounded-lg bg-muted px-4 py-3 text-sm text-ink-muted">
        {listing.status === "sold" ? "This item has been sold." : "This listing has expired: the seller hasn't confirmed it's still available."}{" "}
        <Link href={listing.category ? `/listings?category=${listing.category.slug}` : "/listings"} className="font-semibold text-green hover:underline">
          See similar items
        </Link>
      </div>
    );
  }

  async function reach(channel: "whatsapp" | "call") {
    if (!signedIn) return router.push(loginHref(pathname));
    try {
      const info = await contact.mutateAsync(channel);
      setRevealed(info.displayPhone);
      if (channel === "whatsapp") window.open(info.whatsappUrl, "_blank", "noopener,noreferrer");
      else window.location.href = info.telUrl;
    } catch (error) {
      if (isApiError(error, "PHONE_VERIFICATION_REQUIRED")) {
        toast.message("Verify your phone number first", { description: "It keeps buyers and sellers safe.", action: { label: "Verify", onClick: () => router.push(`/account/phone?next=${encodeURIComponent(pathname)}`) } });
        return;
      }
      toast.error(errorMessage(error));
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button size="lg" icon={MessageCircle} className="w-full bg-[#1f8a3b] hover:bg-[#18702f]" loading={contact.isPending && contact.variables === "whatsapp"} onClick={() => void reach("whatsapp")}>
        Chat on WhatsApp
      </Button>
      <EnquiryButton listing={listing} signedIn={signedIn} />
      <Button size="lg" variant="outline" icon={Phone} className="w-full" loading={contact.isPending && contact.variables === "call"} onClick={() => void reach("call")}>
        {revealed ? `Call ${revealed}` : "Call seller"}
      </Button>
      {!signedIn ? <p className="text-center text-xs text-ink-muted">Sign in to see the seller&apos;s number.</p> : null}
    </div>
  );
}

const ENQUIRY_MAX = 500;

/** "Send enquiry in app": a one-way message. The seller gets the buyer's name and verified phone and replies on WhatsApp or by call. */
function EnquiryButton({ listing, signedIn }: { listing: Listing; signedIn: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const sellerFirst = listing.seller?.name.split(" ")[0] ?? "the seller";
  const quick = ["Is this still available?", "What's your last price?", "Can I come and see it today?", `Where in ${listing.area?.name ?? "Abakaliki"} can we meet?`];

  async function submit() {
    const text = message.trim();
    if (text.length < 2) return;
    setBusy(true);
    try {
      await apiSend("POST", `/listings/${listing.id}/contact`, { channel: "in_app", message: text });
      toast.success(`Sent. ${sellerFirst} will reply on WhatsApp or by phone.`);
      setOpen(false);
      setMessage("");
    } catch (error) {
      if (isApiError(error, "PHONE_VERIFICATION_REQUIRED")) {
        setOpen(false);
        toast.message("Verify your phone number first", { description: "It keeps buyers and sellers safe.", action: { label: "Verify", onClick: () => router.push(`/account/phone?next=${encodeURIComponent(pathname)}`) } });
        return;
      }
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button size="lg" variant="outline" icon={MessageSquareText} className="w-full" onClick={() => (signedIn ? setOpen(true) : router.push(loginHref(pathname)))}>
        Send enquiry in app
      </Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Send an enquiry"
        description={`Ask ${sellerFirst} a question about “${listing.title}”.`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button icon={MessageSquareText} disabled={message.trim().length < 2} loading={busy} onClick={() => void submit()}>
              Send enquiry
            </Button>
          </>
        }
      >
        <div className="flex flex-wrap gap-2">
          {quick.map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => setMessage(entry)}
              className={cn("cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium", message === entry ? "border-forest bg-forest text-white" : "border-border bg-surface text-forest hover:bg-mint")}
            >
              {entry}
            </button>
          ))}
        </div>
        <Field label="Your message" htmlFor="enquiry-message" hint={`${message.length}/${ENQUIRY_MAX}`}>
          <Textarea id="enquiry-message" rows={4} maxLength={ENQUIRY_MAX} value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Hi, is this still available?" />
        </Field>
        <p className="rounded-lg bg-mint px-3 py-2 text-sm text-forest">
          <strong>The seller sees your name and phone number.</strong> There&apos;s no chat on theclutter, so they&apos;ll reply on WhatsApp or by phone.
        </p>
      </Dialog>
    </>
  );
}

export function SaveButton({ listing, signedIn }: { listing: Listing; signedIn: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const invalidate = useInvalidateListings();
  const [saved, setSaved] = useState(listing.isSaved);
  const [busy, setBusy] = useState(false);

  async function toggle() {
    if (!signedIn) return router.push(loginHref(pathname));
    const next = !saved;
    setSaved(next);
    setBusy(true);
    try {
      await apiSend(next ? "PUT" : "DELETE", `/listings/${listing.id}/save`);
      invalidate();
      toast.success(next ? "Saved. Find it under Saved items." : "Removed from saved items");
    } catch (error) {
      setSaved(!next);
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="outline" icon={Heart} disabled={busy} onClick={() => void toggle()} className={cn(saved && "border-green bg-mint text-forest [&_svg]:fill-green [&_svg]:text-green")} aria-pressed={saved}>
      {saved ? "Saved" : "Save"}
    </Button>
  );
}

export function ShareButton({ title }: { title: string }) {
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link copied");
  }
  return (
    <Button variant="outline" icon={Share2} onClick={() => void share()}>
      Share
    </Button>
  );
}

export function ReportButton({ listingId, signedIn }: { listingId: string; signedIn: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const meta = useMeta();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    try {
      await apiSend("POST", "/reports", { listingId, reason, details: details.trim() || undefined });
      toast.success("Thanks. Our team will review this listing.");
      setOpen(false);
      setReason("");
      setDetails("");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button onClick={() => (signedIn ? setOpen(true) : router.push(loginHref(pathname)))} className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-danger">
        <Flag className="size-4" /> Report this listing
      </button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Report this listing"
        description="Reports are private. Listings with several reports are hidden while we check them."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" disabled={!reason} loading={busy} onClick={() => void submit()}>
              Send report
            </Button>
          </>
        }
      >
        <Field label="What's wrong?" htmlFor="report-reason">
          <Select id="report-reason" value={reason} onChange={(event) => setReason(event.target.value)}>
            <option value="">Choose a reason</option>
            {(meta.data?.reportReasons ?? []).map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Anything else? (optional)" htmlFor="report-details">
          <Textarea id="report-details" rows={4} maxLength={1000} value={details} onChange={(event) => setDetails(event.target.value)} placeholder="Tell us what happened" />
        </Field>
      </Dialog>
    </>
  );
}

/** What the seller sees on their own listing: freshness, stats and the actions that keep it live. */
export function OwnerPanel({ listing }: { listing: Listing }) {
  const router = useRouter();
  const invalidate = useInvalidateListings();
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fresh = listing.freshness;

  async function run(action: "confirm" | "sold" | "publish" | "delete") {
    setBusy(action);
    try {
      if (action === "delete") {
        await apiSend("DELETE", `/listings/${listing.id}`);
        invalidate();
        toast.success("Listing deleted");
        router.push("/account");
        return;
      }
      const result = await apiSend<Listing & { renewed?: boolean }>("POST", `/listings/${listing.id}/${action}`);
      invalidate();
      toast.success(action === "confirm" ? (result.renewed ? "Renewed! It's live for another 7 days." : "Confirmed. Buyers will see it's still available.") : action === "sold" ? "Marked as sold. Congratulations!" : "Your listing is live");
      router.refresh();
    } catch (error) {
      if (isApiError(error, "PHONE_VERIFICATION_REQUIRED")) {
        toast.message("Verify your phone number to publish", { action: { label: "Verify", onClick: () => router.push(`/account/phone?next=/listings/${listing.id}`) } });
      } else toast.error(errorMessage(error));
    } finally {
      setBusy(null);
    }
  }

  const canConfirm = (listing.status === "active" && fresh?.canConfirm) || listing.status === "expired";
  const stats = [
    { label: "Views", value: listing.viewCount ?? 0 },
    { label: "Enquiries", value: listing.contactCount ?? 0 },
    { label: "Saves", value: listing.saveCount },
  ];

  return (
    <div className="flex flex-col gap-4 rounded-xl border-2 border-green/30 bg-mint/30 p-5">
      <div>
        <p className="text-xs font-bold tracking-widest text-green uppercase">Your listing</p>
        {listing.status === "active" && fresh ? (
          <p className="mt-1 text-sm text-ink">
            {fresh.state === "expiring" ? <strong className="text-warning">Expires {timeUntil(listing.expiresAt)}. </strong> : <>Live until {formatDate(listing.expiresAt)}. </>}
            {fresh.canConfirm ? "Confirm it's still available to keep it live." : listing.confirmableFrom ? `You can confirm again from ${formatDate(listing.confirmableFrom)}.` : null}
          </p>
        ) : listing.status === "expired" ? (
          <p className="mt-1 text-sm text-ink">This listing expired and buyers can&apos;t see it. Renew it if the item is still available.</p>
        ) : listing.status === "hidden" || listing.status === "removed" ? (
          <p className="mt-1 text-sm text-danger">Our team {listing.status} this listing{listing.moderationReason ? `: ${listing.moderationReason}` : "."}</p>
        ) : listing.status === "draft" ? (
          <p className="mt-1 text-sm text-ink">This is a draft. Publish it when it&apos;s ready.</p>
        ) : null}
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg bg-surface px-3 py-2 text-center">
            <dt className="text-[11px] font-semibold text-ink-muted uppercase">{stat.label}</dt>
            <dd className="font-display text-xl text-ink tabular">{stat.value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2">
        {canConfirm ? (
          <Button size="lg" icon={listing.status === "expired" ? RefreshCw : CheckCircle2} loading={busy === "confirm"} onClick={() => void run("confirm")}>
            {listing.status === "expired" ? "Renew for 7 days" : "Still available"}
          </Button>
        ) : null}
        {listing.status === "draft" ? (
          <Button size="lg" icon={Rocket} loading={busy === "publish"} onClick={() => void run("publish")}>
            Publish
          </Button>
        ) : null}
        <div className="grid grid-cols-2 gap-2">
          {listing.status !== "sold" && listing.status !== "removed" ? (
            <Link href={`/listings/${listing.id}/edit`} className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border-strong bg-surface text-sm font-semibold text-ink hover:bg-muted">
              <Pencil className="size-4" /> Edit
            </Link>
          ) : null}
          {listing.status === "active" || listing.status === "expired" ? (
            <Button variant="dark" loading={busy === "sold"} onClick={() => void run("sold")}>
              Mark as sold
            </Button>
          ) : null}
        </div>
        <Button variant="ghost" icon={Trash2} className="text-danger hover:bg-danger-soft hover:text-danger" onClick={() => setConfirmDelete(true)}>
          Delete listing
        </Button>
      </div>
      <Dialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title="Delete this listing?"
        description="It will be taken down straight away and can't be restored."
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmDelete(false)}>
              Keep it
            </Button>
            <Button variant="danger" loading={busy === "delete"} onClick={() => void run("delete")}>
              Delete
            </Button>
          </>
        }
      />
    </div>
  );
}
