import "server-only";
import { cookies } from "next/headers";
import { ACCESS_COOKIE, SESSION_HINT_COOKIE, callBackend } from "./session";
import type { ListMeta, Listing, Meta, PublicSeller } from "@/lib/types";

/**
 * Server-side reads for pages rendered on the server (good for search engines and link
 * previews). When the visitor is signed in and their access cookie is still valid it is sent,
 * so "saved" and "your listing" states render correctly; otherwise the public view is used.
 */
async function read<T>(path: string, options: { auth?: boolean; revalidate?: number } = {}): Promise<{ status: number; data: T | null; meta?: ListMeta }> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (options.auth) {
    const token = (await cookies()).get(ACCESS_COOKIE)?.value;
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const call = await callBackend(path, { method: "GET", headers, timeoutMs: 10_000 });
  if (!call.ok) return { status: call.result.status, data: null };
  const body = (await call.response.json().catch(() => null)) as { success?: boolean; data?: T; meta?: ListMeta } | null;
  if (!call.response.ok || !body?.success) {
    // An expired access token: fall back to the public view rather than failing the page.
    if (call.response.status === 401 && headers.Authorization) return read<T>(path, { ...options, auth: false });
    return { status: call.response.status, data: null };
  }
  return { status: call.response.status, data: body.data ?? null, meta: body.meta };
}

export const isSignedIn = async () => (await cookies()).has(SESSION_HINT_COOKIE);

export async function getMeta() {
  return (await read<Meta>("/meta")).data;
}

export type ListingSearch = { q?: string; category?: string; area?: string; condition?: string; minPrice?: string; maxPrice?: string; sort?: string; page?: string };

export async function searchListings(search: ListingSearch, limit = 24) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(search)) if (value) params.set(key, value);
  params.set("limit", String(limit));
  const result = await read<Listing[]>(`/listings?${params.toString()}`, { auth: true });
  return { items: result.data ?? [], meta: result.meta ?? { page: 1, limit, total: 0, totalPages: 0 }, ok: result.data !== null };
}

export async function getListing(id: string) {
  if (!/^[a-f\d]{24}$/i.test(id)) return { status: 404, data: null };
  return read<Listing>(`/listings/${id}`, { auth: true });
}

export async function getSimilar(id: string) {
  return (await read<Listing[]>(`/listings/${id}/similar`)).data ?? [];
}

export async function getSeller(id: string) {
  if (!/^[a-f\d]{24}$/i.test(id)) return null;
  return (await read<PublicSeller>(`/users/${id}`)).data;
}

export async function getSellerListings(id: string, page = 1) {
  const result = await read<Listing[]>(`/users/${id}/listings?page=${page}&limit=24`, { auth: true });
  return { items: result.data ?? [], meta: result.meta ?? { page: 1, limit: 24, total: 0, totalPages: 0 } };
}
