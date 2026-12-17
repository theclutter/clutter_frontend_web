import type { MetadataRoute } from "next";
import { getMeta, searchListings } from "@/lib/server/api";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

/** Static pages, every category, and the most recently confirmed live listings. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [meta, listings] = await Promise.all([getMeta(), searchListings({ sort: "recent" }, 100)]);
  const now = new Date();
  const pages = ["", "/listings", "/how-it-works", "/safety", "/get-the-app", "/terms", "/privacy"].map((path) => ({ url: `${SITE_URL}${path}`, lastModified: now, changeFrequency: "daily" as const, priority: path === "" ? 1 : 0.6 }));
  const categories = (meta?.categories ?? []).map((category) => ({ url: `${SITE_URL}/listings?category=${category.slug}`, lastModified: now, changeFrequency: "hourly" as const, priority: 0.7 }));
  const items = listings.items.map((listing) => ({ url: `${SITE_URL}/listings/${listing.id}`, lastModified: new Date(listing.lastConfirmedAt ?? listing.updatedAt), changeFrequency: "daily" as const, priority: 0.8 }));
  return [...pages, ...categories, ...items];
}
