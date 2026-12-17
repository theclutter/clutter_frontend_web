"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Heart, LayoutGrid, Phone, Settings, UserRound } from "lucide-react";
import { useUnread } from "@/lib/api/queries";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/account", label: "My listings", icon: LayoutGrid },
  { href: "/saved", label: "Saved items", icon: Heart },
  { href: "/account/notifications", label: "Notifications", icon: Bell },
  { href: "/account/profile", label: "Profile", icon: UserRound },
  { href: "/account/phone", label: "Phone number", icon: Phone },
  { href: "/account/settings", label: "Settings", icon: Settings },
];

export function AccountNav() {
  const pathname = usePathname();
  const unread = useUnread(true);
  return (
    <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0" aria-label="Account">
      {ITEMS.map((item) => {
        const active = item.href === "/account" ? pathname === "/account" : pathname.startsWith(item.href);
        return (
          <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold", active ? "bg-forest text-lime" : "text-ink-muted hover:bg-muted hover:text-ink")}>
            <item.icon className="size-4" />
            {item.label}
            {item.href === "/account/notifications" && unread.data?.count ? <span className={cn("ml-auto rounded-full px-1.5 text-[11px] tabular", active ? "bg-lime text-forest" : "bg-danger text-white")}>{unread.data.count}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
