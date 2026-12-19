"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Heart, LayoutGrid, LogOut, Menu, Plus, Search, Settings, User, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { sessionRequest } from "@/lib/api/client";
import { useMe, useUnread } from "@/lib/api/queries";
import { Avatar, Button } from "@/components/ui";

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const client = useQueryClient();
  const me = useMe(signedIn);
  const user = me.data ?? null;
  const unread = useUnread(Boolean(user));
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false);

  async function signOut() {
    await sessionRequest("/api/session/logout").catch(() => undefined);
    client.clear();
    setMenu(false);
    router.push("/");
    router.refresh();
  }

  function search(event: React.FormEvent) {
    event.preventDefault();
    router.push(query.trim() ? `/listings?q=${encodeURIComponent(query.trim())}` : "/listings");
  }

  const loginHref = `/login?next=${encodeURIComponent(pathname)}`;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="shrink-0" aria-label="theclutter home">
          <Image src="/brand/wordmark-on-light.png" alt="theclutter" width={132} height={27} priority />
        </Link>
        <form onSubmit={search} className="relative hidden flex-1 md:block" role="search">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-subtle" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search for phones, furniture, clothes…"
            className="h-10 w-full rounded-md border border-border-strong bg-surface pr-4 pl-10 text-sm text-ink placeholder:text-ink-subtle focus:border-green focus:ring-1 focus:ring-green focus:outline-none"
            aria-label="Search listings"
          />
        </form>
        <nav className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link href="/listings" className="hidden rounded-md px-3 py-2 text-sm font-semibold text-ink-muted hover:text-ink lg:block">
            Browse
          </Link>
          {user ? (
            <>
              <Link href="/saved" className="hidden rounded-md p-2 text-ink-muted hover:bg-muted hover:text-ink sm:block" aria-label="Saved items" title="Saved">
                <Heart className="size-5" />
              </Link>
              <Link href="/account/notifications" className="relative rounded-md p-2 text-ink-muted hover:bg-muted hover:text-ink" aria-label="Notifications" title="Notifications">
                <Bell className="size-5" />
                {unread.data?.count ? <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">{unread.data.count > 9 ? "9+" : unread.data.count}</span> : null}
              </Link>
            </>
          ) : null}
          <Link href={user ? "/sell" : `/login?next=${encodeURIComponent("/sell")}`}>
            <Button size="md" icon={Plus} className="hidden sm:inline-flex">
              Sell
            </Button>
          </Link>
          {user ? (
            <div className="relative">
              <button onClick={() => setMenu((open) => !open)} className="flex cursor-pointer items-center gap-2 rounded-full p-0.5 hover:ring-2 hover:ring-border" aria-label="Account menu" aria-expanded={menu}>
                <Avatar name={user.name} src={user.avatarUrl} size={36} />
              </button>
              {menu ? (
                <>
                  <button className="fixed inset-0 z-10 cursor-default" aria-label="Close menu" onClick={() => setMenu(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-60 overflow-hidden rounded-lg border border-border bg-surface shadow-lg">
                    <div className="border-b border-border px-4 py-3">
                      <p className="truncate font-semibold text-ink">{user.name}</p>
                      <p className="truncate text-xs text-ink-muted">{user.email}</p>
                    </div>
                    {[
                      { href: "/account", label: "My listings", icon: LayoutGrid },
                      { href: "/saved", label: "Saved items", icon: Heart },
                      { href: `/sellers/${user.id}`, label: "My public profile", icon: User },
                      { href: "/account/settings", label: "Settings", icon: Settings },
                    ].map((item) => (
                      <Link key={item.href} href={item.href} onClick={() => setMenu(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink hover:bg-mist">
                        <item.icon className="size-4 text-ink-muted" /> {item.label}
                      </Link>
                    ))}
                    <button onClick={() => void signOut()} className="flex w-full cursor-pointer items-center gap-3 border-t border-border px-4 py-2.5 text-sm text-danger hover:bg-danger-soft">
                      <LogOut className="size-4" /> Sign out
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          ) : signedIn && me.isLoading ? (
            <span className="size-9 animate-pulse rounded-full bg-muted" />
          ) : (
            <Link href={loginHref} className="rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-muted">
              Sign in
            </Link>
          )}
          <button onClick={() => setMenu((open) => !open)} className="rounded-md p-2 text-ink sm:hidden" aria-label="Menu" hidden={Boolean(user)}>
            {menu ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </nav>
      </div>
      {!user && menu ? (
        <div className="border-t border-border px-4 py-3 sm:hidden">
          <Link href="/listings" onClick={() => setMenu(false)} className="block py-2 font-semibold text-ink">
            Browse items
          </Link>
          <Link href={`/login?next=${encodeURIComponent("/sell")}`} onClick={() => setMenu(false)} className="block py-2 font-semibold text-ink">
            Sell an item
          </Link>
          <Link href="/how-it-works" onClick={() => setMenu(false)} className="block py-2 font-semibold text-ink">
            How it works
          </Link>
        </div>
      ) : null}
      <form onSubmit={search} className="relative px-4 pb-3 md:hidden" role="search">
        <Search className="pointer-events-none absolute top-1/2 left-7 size-4 -translate-y-[calc(50%+6px)] text-ink-subtle" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search items" className="h-10 w-full rounded-md border border-border-strong bg-surface pr-4 pl-10 text-sm focus:border-green focus:ring-1 focus:ring-green focus:outline-none" aria-label="Search listings" />
      </form>
    </header>
  );
}
