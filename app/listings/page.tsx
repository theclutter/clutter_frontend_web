import type { Metadata } from "next";
import Link from "next/link";
import { SearchX, SlidersHorizontal, X } from "lucide-react";
import { getMeta, searchListings, type ListingSearch } from "@/lib/server/api";
import { ListingGrid } from "@/components/listing-card";
import { PageLinks } from "@/components/page-links";
import { AutoSubmitForm } from "@/components/auto-submit-form";
import { categoryIcon } from "@/components/category-icon";
import { cn } from "@/lib/utils";

type Params = Record<string, string | string[] | undefined>;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || undefined;
/** The page uses whole naira in its URL; the API wants kobo. */
const toKobo = (naira?: string) => (naira && /^\d+$/.test(naira) ? String(Number(naira) * 100) : undefined);

const SORTS = [
  { value: "recent", label: "Recently confirmed" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  const params = await searchParams;
  const q = one(params.q);
  const category = one(params.category);
  const meta = category ? await getMeta() : null;
  const categoryName = meta?.categories.find((item) => item.slug === category)?.name;
  const subject = q ? `“${q}”` : (categoryName ?? "Used items");
  return {
    title: `${subject} for sale in Abakaliki`,
    description: `Browse ${categoryName?.toLowerCase() ?? "used items"} for sale in Abakaliki. Every listing was confirmed available by its seller within the last 7 days.`,
    alternates: { canonical: category && !q ? `/listings?category=${category}` : "/listings" },
  };
}

export default async function ListingsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const filters = {
    q: one(params.q),
    category: one(params.category),
    area: one(params.area),
    condition: one(params.condition),
    min: one(params.min),
    max: one(params.max),
    sort: one(params.sort) ?? "recent",
  };
  const page = Math.max(1, Number(one(params.page)) || 1);
  const search: ListingSearch = { q: filters.q, category: filters.category, area: filters.area, condition: filters.condition, minPrice: toKobo(filters.min), maxPrice: toKobo(filters.max), sort: filters.sort, page: String(page) };
  const [meta, result] = await Promise.all([getMeta(), searchListings(search, 24)]);
  const categories = meta?.categories ?? [];
  const category = categories.find((item) => item.slug === filters.category);
  const area = meta?.areas.find((item) => item.slug === filters.area || item.id === filters.area);

  const hrefWith = (changes: Partial<typeof filters> & { page?: number }) => {
    const next = new URLSearchParams();
    const merged = { ...filters, ...changes };
    for (const [key, value] of Object.entries(merged)) if (value && !(key === "sort" && value === "recent") && !(key === "page" && value === 1)) next.set(key, String(value));
    const query = next.toString();
    return query ? `/listings?${query}` : "/listings";
  };

  const active = [
    filters.q && { label: `“${filters.q}”`, href: hrefWith({ q: undefined }) },
    category && { label: category.name, href: hrefWith({ category: undefined }) },
    area && { label: area.name, href: hrefWith({ area: undefined }) },
    filters.condition && { label: meta?.conditions.find((item) => item.value === filters.condition)?.label ?? filters.condition, href: hrefWith({ condition: undefined }) },
    (filters.min || filters.max) && { label: `₦${filters.min ? Number(filters.min).toLocaleString() : "0"} – ${filters.max ? `₦${Number(filters.max).toLocaleString()}` : "any"}`, href: hrefWith({ min: undefined, max: undefined }) },
  ].filter(Boolean) as { label: string; href: string }[];

  const heading = filters.q ? `Results for “${filters.q}”` : (category?.name ?? "All items");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href={hrefWith({ category: undefined, page: 1 })} className={cn("shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold", !category ? "border-forest bg-forest text-lime" : "border-border bg-surface text-ink hover:border-green")}>
          All
        </Link>
        {categories.map((item) => {
          const Icon = categoryIcon(item.icon);
          const selected = item.slug === filters.category;
          return (
            <Link key={item.id} href={hrefWith({ category: item.slug, page: 1 })} className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold", selected ? "border-forest bg-forest text-lime" : "border-border bg-surface text-ink hover:border-green")}>
              <Icon className="size-4" /> {item.name}
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside>
          <details className="group rounded-lg border border-border bg-surface lg:open:block" open>
            <summary className="flex cursor-pointer items-center gap-2 px-4 py-3 font-semibold text-ink lg:pointer-events-none lg:cursor-default">
              <SlidersHorizontal className="size-4" /> Filters
            </summary>
            <AutoSubmitForm action="/listings" className="flex flex-col gap-4 border-t border-border p-4">
              {filters.q ? <input type="hidden" name="q" value={filters.q} /> : null}
              {filters.category ? <input type="hidden" name="category" value={filters.category} /> : null}
              {filters.sort !== "recent" ? <input type="hidden" name="sort" value={filters.sort} /> : null}
              <FilterSelect label="Area" name="area" value={area?.slug ?? ""} options={[{ value: "", label: "All of Abakaliki" }, ...(meta?.areas ?? []).map((item) => ({ value: item.slug, label: item.name }))]} />
              <FilterSelect label="Condition" name="condition" value={filters.condition ?? ""} options={[{ value: "", label: "Any condition" }, ...(meta?.conditions ?? [])]} />
              <fieldset>
                <legend className="mb-1.5 text-xs font-semibold text-ink-muted">Price (₦)</legend>
                <div className="flex items-center gap-2">
                  <input name="min" inputMode="numeric" pattern="\d*" defaultValue={filters.min} placeholder="Min" aria-label="Minimum price in naira" className="h-10 w-full rounded-md border border-border px-3 text-sm focus:border-green focus:outline-none" />
                  <span className="text-ink-subtle">–</span>
                  <input name="max" inputMode="numeric" pattern="\d*" defaultValue={filters.max} placeholder="Max" aria-label="Maximum price in naira" className="h-10 w-full rounded-md border border-border px-3 text-sm focus:border-green focus:outline-none" />
                </div>
              </fieldset>
              <button className="h-10 cursor-pointer rounded-md bg-green text-sm font-semibold text-white hover:bg-green-700">Apply</button>
              {active.length ? (
                <Link href="/listings" className="text-center text-sm font-semibold text-ink-muted hover:text-ink">
                  Clear all filters
                </Link>
              ) : null}
            </AutoSubmitForm>
          </details>
        </aside>

        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl text-ink sm:text-3xl">{heading}</h1>
              <p className="mt-1 text-sm text-ink-muted tabular">
                {result.meta.total.toLocaleString()} {result.meta.total === 1 ? "item" : "items"} confirmed in the last 7 days
              </p>
            </div>
            <AutoSubmitForm action="/listings" className="flex items-center gap-2">
              {Object.entries(filters).map(([key, value]) => (key !== "sort" && value ? <input key={key} type="hidden" name={key} value={value} /> : null))}
              <label htmlFor="sort" className="text-sm text-ink-muted">
                Sort
              </label>
              <select id="sort" name="sort" defaultValue={filters.sort} className="h-10 rounded-md border border-border bg-surface px-3 text-sm font-semibold text-ink focus:border-green focus:outline-none">
                {SORTS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
              <noscript>
                <button className="h-10 rounded-md border border-border px-3 text-sm">Go</button>
              </noscript>
            </AutoSubmitForm>
          </div>

          {active.length ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {active.map((item) => (
                <Link key={item.label} href={item.href} className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1 text-xs font-semibold text-forest hover:bg-lime">
                  {item.label} <X className="size-3.5" />
                </Link>
              ))}
            </div>
          ) : null}

          <div className="mt-6">
            {result.items.length ? (
              <ListingGrid listings={result.items} />
            ) : (
              <div className="flex flex-col items-center rounded-xl border border-dashed border-border-strong bg-surface px-6 py-16 text-center">
                <SearchX className="size-10 text-ink-subtle" />
                <p className="mt-3 font-semibold text-ink">{result.ok ? "Nothing matches yet" : "We couldn't load listings"}</p>
                <p className="mt-1 max-w-sm text-sm text-ink-muted">{result.ok ? "Try fewer filters or a different word. New items are listed every day." : "Please refresh the page in a moment."}</p>
                {active.length ? (
                  <Link href="/listings" className="mt-5 rounded-md border border-border-strong px-4 py-2 text-sm font-semibold text-ink hover:bg-muted">
                    Clear filters
                  </Link>
                ) : null}
              </div>
            )}
          </div>
          <PageLinks page={result.meta.page} totalPages={result.meta.totalPages} href={(value) => hrefWith({ page: value })} />
        </section>
      </div>
    </div>
  );
}

function FilterSelect({ label, name, value, options }: { label: string; name: string; value: string; options: { value: string; label: string }[] }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-ink-muted">{label}</span>
      <select name={name} defaultValue={value} className="h-10 rounded-md border border-border bg-surface px-3 text-sm text-ink focus:border-green focus:outline-none">
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
