"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { apiSend, errorMessage } from "@/lib/api/client";
import { useNotifications } from "@/lib/api/queries";
import { Button, EmptyState, ErrorBox, Pagination, Skeleton } from "@/components/ui";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AppNotification } from "@/lib/types";

/** Where a notification leads, from the data the API attaches to it. */
function hrefFor(notification: AppNotification) {
  const listingId =
    typeof notification.data.listingId === "string" ? notification.data.listingId : null;
  if (listingId) return `/listings/${listingId}`;
  if (notification.type === "ACCOUNT_STATUS") return "/account/settings";
  return null;
}

/** Reply links on an in-app enquiry. Only the wa.me and tel: links the API builds are shown. */
function replyLinks(notification: AppNotification) {
  if (notification.type !== "LISTING_ENQUIRY") return null;
  const whatsapp =
    typeof notification.data.whatsappUrl === "string" &&
    /^https:\/\/wa\.me\/\d+/.test(notification.data.whatsappUrl)
      ? notification.data.whatsappUrl
      : null;
  const tel =
    typeof notification.data.telUrl === "string" && /^tel:\+?\d+$/.test(notification.data.telUrl)
      ? notification.data.telUrl
      : null;
  const name =
    typeof notification.data.buyerName === "string"
      ? notification.data.buyerName.split(" ")[0]
      : "the buyer";
  return whatsapp || tel ? { whatsapp, tel, name } : null;
}

export default function NotificationsPage() {
  const router = useRouter();
  const client = useQueryClient();
  const [page, setPage] = useState(1);
  const list = useNotifications(page);
  const refresh = () => {
    void client.invalidateQueries({ queryKey: ["notifications"] });
  };

  async function readAll() {
    try {
      await apiSend("POST", "/notifications/read-all");
      refresh();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  }

  async function open(notification: AppNotification) {
    if (!notification.readAt) {
      void apiSend("PATCH", `/notifications/${notification.id}/read`).then(
        refresh,
        () => undefined
      );
    }
    const href = hrefFor(notification);
    if (href) router.push(href);
  }

  const unread = list.data?.items.some((item) => !item.readAt);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl text-ink">Notifications</h1>
        {unread ? (
          <Button variant="outline" size="sm" icon={CheckCheck} onClick={() => void readAll()}>
            Mark all as read
          </Button>
        ) : null}
      </div>
      {list.isError ? (
        <ErrorBox message={errorMessage(list.error)} onRetry={() => void list.refetch()} />
      ) : !list.data ? (
        <Skeleton className="h-80 rounded-xl" />
      ) : !list.data.items.length ? (
        <div className="rounded-xl border border-border bg-surface">
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            body="We'll tell you when buyers get in touch and when a listing needs confirming."
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <ul className="divide-y divide-border">
            {list.data.items.map((item) => {
              const reply = replyLinks(item);
              return (
                <li key={item.id}>
                  <button
                    onClick={() => void open(item)}
                    className={cn(
                      "flex w-full cursor-pointer gap-4 px-5 py-4 text-left hover:bg-mist",
                      !item.readAt && "bg-mint/30"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-1.5 size-2.5 shrink-0 rounded-full",
                        item.readAt ? "bg-transparent" : "bg-green"
                      )}
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink">{item.title}</span>
                      <span className="mt-0.5 block text-sm text-ink-muted">{item.body}</span>
                      <span className="mt-1 block text-xs text-ink-subtle">
                        {timeAgo(item.createdAt)}
                      </span>
                    </span>
                    {!item.readAt ? <span className="sr-only">Unread</span> : null}
                  </button>
                  {reply ? (
                    <div className="flex flex-wrap gap-2 px-5 pb-4 pl-[2.875rem]">
                      {reply.whatsapp ? (
                        <a
                          href={reply.whatsapp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1f8a3b] px-3 py-1.5 text-sm font-semibold text-white hover:bg-[#18702f]"
                        >
                          <MessageCircle className="size-4" /> Reply on WhatsApp
                        </a>
                      ) : null}
                      {reply.tel ? (
                        <a
                          href={reply.tel}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-semibold text-forest hover:bg-mint"
                        >
                          <Phone className="size-4" /> Call {reply.name}
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <Pagination
            page={page}
            totalPages={list.data.meta.totalPages}
            total={list.data.meta.total}
            onPage={setPage}
          />
        </div>
      )}
    </div>
  );
}
