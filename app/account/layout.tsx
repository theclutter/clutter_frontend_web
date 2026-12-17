import type { Metadata } from "next";
import { AccountNav } from "./account-nav";

export const metadata: Metadata = { title: { default: "My account", template: "%s · theclutter" }, robots: { index: false } };

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr]">
      <AccountNav />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
