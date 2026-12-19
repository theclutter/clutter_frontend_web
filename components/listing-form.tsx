"use client";

import { Field, Input, Select, Textarea } from "@/components/ui";
import { PhotoUploader } from "@/components/photo-uploader";
import { groupDigits, parseNaira } from "@/lib/format";
import type { Listing, ListingImage, Meta } from "@/lib/types";
import { cn } from "@/lib/utils";

export type ListingDraft = {
  title: string;
  description: string;
  categoryId: string;
  condition: string;
  price: string;
  negotiable: boolean;
  areaId: string;
  images: ListingImage[];
};

export const emptyDraft = (areaId = ""): ListingDraft => ({ title: "", description: "", categoryId: "", condition: "", price: "", negotiable: false, areaId, images: [] });

export const draftFrom = (listing: Listing): ListingDraft => ({
  title: listing.title,
  description: listing.description,
  categoryId: listing.category?.id ?? "",
  condition: listing.condition,
  price: groupDigits(String(Math.round(listing.price / 100))),
  negotiable: listing.negotiable,
  areaId: listing.area?.id ?? "",
  images: listing.images,
});

export function validateDraft(draft: ListingDraft, meta: Meta, publishing: boolean) {
  const { limits } = meta;
  const errors: Record<string, string> = {};
  const title = draft.title.trim();
  if (title.length < limits.titleMin) errors.title = `Give it a title of at least ${limits.titleMin} characters`;
  const description = draft.description.trim();
  if (description.length < limits.descriptionMin) errors.description = `Describe it in at least ${limits.descriptionMin} characters`;
  if (!draft.categoryId) errors.categoryId = "Choose a category";
  if (!draft.condition) errors.condition = "Choose the condition";
  if (!draft.areaId) errors.areaId = "Choose where the item is";
  const price = parseNaira(draft.price);
  if (!Number.isFinite(price)) errors.price = "Enter a price";
  else if (price < limits.priceMin) errors.price = `The price must be at least ₦${(limits.priceMin / 100).toLocaleString()}`;
  else if (price > limits.priceMax) errors.price = "That price is too high";
  if (publishing && draft.images.length < limits.minImagesToPublish) errors.images = `Add at least ${limits.minImagesToPublish} photo${limits.minImagesToPublish === 1 ? "" : "s"}`;
  return errors;
}

export const inputFrom = (draft: ListingDraft) => ({
  title: draft.title.trim(),
  description: draft.description.trim(),
  categoryId: draft.categoryId,
  condition: draft.condition,
  price: parseNaira(draft.price),
  negotiable: draft.negotiable,
  areaId: draft.areaId,
  images: draft.images,
});

export function ListingForm({
  meta,
  draft,
  onChange,
  errors,
  actions,
}: {
  meta: Meta;
  draft: ListingDraft;
  onChange: (draft: ListingDraft) => void;
  errors: Record<string, string>;
  actions: React.ReactNode;
}) {
  const set = <K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) => onChange({ ...draft, [key]: value });
  const { limits } = meta;
  const condition = meta.conditions.find((item) => item.value === draft.condition);

  return (
    <div className="flex flex-col gap-6">
      <Section title="Photos" description="Show the item from a few angles, and any marks or faults.">
        <PhotoUploader images={draft.images} onChange={(images) => set("images", images)} max={limits.maxImages} min={limits.minImagesToPublish} />
        {errors.images ? <p className="mt-2 text-sm text-danger">{errors.images}</p> : null}
      </Section>

      <Section title="Details">
        <Field label="Title" htmlFor="title" hint={`${draft.title.length}/${limits.titleMax}`} error={errors.title}>
          <Input id="title" value={draft.title} maxLength={limits.titleMax} onChange={(event) => set("title", event.target.value)} placeholder="e.g. iPhone 12, 128GB, blue" className="h-11" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category" htmlFor="category" error={errors.categoryId}>
            <Select id="category" value={draft.categoryId} onChange={(event) => set("categoryId", event.target.value)} className="h-11">
              <option value="">Choose a category</option>
              {meta.categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Condition" htmlFor="condition" hint={condition?.hint} error={errors.condition}>
            <Select id="condition" value={draft.condition} onChange={(event) => set("condition", event.target.value)} className="h-11">
              <option value="">Choose the condition</option>
              {meta.conditions.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Description" htmlFor="description" hint={`${draft.description.length}/${limits.descriptionMax}`} error={errors.description}>
          <Textarea id="description" rows={6} maxLength={limits.descriptionMax} value={draft.description} onChange={(event) => set("description", event.target.value)} placeholder="Age, size, model, what's included, any faults, why you're selling…" />
        </Field>
      </Section>

      <Section title="Price and location">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Price (₦)" htmlFor="price" error={errors.price}>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-semibold text-ink-muted">₦</span>
              <Input id="price" inputMode="numeric" value={draft.price} onChange={(event) => set("price", groupDigits(event.target.value))} placeholder="0" className="h-11 pl-8 font-semibold tabular" />
            </div>
          </Field>
          <Field label="Area in Abakaliki" htmlFor="area" error={errors.areaId}>
            <Select id="area" value={draft.areaId} onChange={(event) => set("areaId", event.target.value)} className="h-11">
              <option value="">Choose an area</option>
              {meta.areas.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-border bg-mist px-4 py-3">
          <span>
            <span className="block text-sm font-semibold text-ink">Price is negotiable</span>
            <span className="block text-xs text-ink-muted">Buyers will see they can make an offer.</span>
          </span>
          <input type="checkbox" checked={draft.negotiable} onChange={(event) => set("negotiable", event.target.checked)} className="peer sr-only" />
          <span aria-hidden className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-green", draft.negotiable ? "bg-green" : "bg-border-strong")}>
            <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left]", draft.negotiable ? "left-[22px]" : "left-0.5")} />
          </span>
        </label>
      </Section>

      {errors.form ? (
        <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-sm text-danger">
          {errors.form}
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">{actions}</div>
    </div>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-surface p-5 sm:p-6">
      <h2 className="font-bold text-ink">{title}</h2>
      {description ? <p className="mt-0.5 text-sm text-ink-muted">{description}</p> : null}
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}

