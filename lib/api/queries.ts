"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiList, apiSend } from "./client";
import type { AppNotification, ContactInfo, Listing, ListingImage, ListingSummary, Me, Meta, MyListingTab } from "@/lib/types";

export const keys = {
  meta: ["meta"] as const,
  me: ["me"] as const,
  myListings: (tab: MyListingTab, page: number) => ["my-listings", tab, page] as const,
  summary: ["my-listings", "summary"] as const,
  saved: (page: number) => ["saved", page] as const,
  listing: (id: string) => ["listing", id] as const,
  notifications: (page: number) => ["notifications", page] as const,
  unread: ["notifications", "unread"] as const,
};

export const useMeta = () => useQuery({ queryKey: keys.meta, queryFn: () => apiGet<Meta>("/meta"), staleTime: 5 * 60_000 });

/** The signed-in person, or null. Only asks when the server says a session exists. */
export function useMe(signedIn: boolean) {
  return useQuery({
    queryKey: keys.me,
    queryFn: async () => {
      try {
        return await apiGet<Me>("/me");
      } catch {
        return null;
      }
    },
    enabled: signedIn,
    staleTime: 60_000,
  });
}

export const useMyListings = (tab: MyListingTab, page: number) =>
  useQuery({ queryKey: keys.myListings(tab, page), queryFn: () => apiList<Listing>("/me/listings", { tab, page, limit: 20 }), placeholderData: keepPreviousData });

export const useSummary = () => useQuery({ queryKey: keys.summary, queryFn: () => apiGet<ListingSummary>("/me/listings/summary") });

export const useSaved = (page: number) => useQuery({ queryKey: keys.saved(page), queryFn: () => apiList<Listing>("/me/saved", { page, limit: 24 }), placeholderData: keepPreviousData });

export const useOwnListing = (id: string) => useQuery({ queryKey: keys.listing(id), queryFn: () => apiGet<Listing>(`/listings/${id}`) });

export const useNotifications = (page: number) =>
  useQuery({ queryKey: keys.notifications(page), queryFn: () => apiList<AppNotification>("/notifications", { page, limit: 30 }), placeholderData: keepPreviousData });

export const useUnread = (enabled: boolean) =>
  useQuery({ queryKey: keys.unread, queryFn: () => apiGet<{ count: number }>("/notifications/unread-count"), enabled, refetchInterval: 60_000 });

/** Refreshes everything that shows listings after a change. */
export function useInvalidateListings() {
  const client = useQueryClient();
  return () => {
    client.invalidateQueries({ queryKey: ["my-listings"] });
    client.invalidateQueries({ queryKey: ["saved"] });
    client.invalidateQueries({ queryKey: ["listing"] });
  };
}

export const useContact = (id: string) => useMutation({ mutationFn: (channel: "whatsapp" | "call") => apiSend<ContactInfo>("POST", `/listings/${id}/contact`, { channel }) });

export async function uploadPhoto(file: Blob, name = "photo.jpg") {
  const form = new FormData();
  form.append("photo", file, name);
  return apiSend<ListingImage>("POST", "/uploads/listing-image", form);
}

export async function uploadAvatar(file: Blob) {
  const form = new FormData();
  form.append("photo", file, "avatar.jpg");
  return apiSend<Me>("POST", "/me/avatar", form);
}
