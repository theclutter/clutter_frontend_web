import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { isSignedIn } from "@/lib/server/api";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Providers } from "./providers";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "theclutter · Buy & sell used items in Abakaliki", template: "%s · theclutter" },
  description: "Find what you need. Sell what you no longer need. Every listing on theclutter is recently verified by its seller, so it's still available.",
  applicationName: "theclutter",
  icons: { icon: "/brand/logo-mark-green-512.png", apple: "/brand/logo-mark-lime-512.png" },
  openGraph: { type: "website", siteName: "theclutter", locale: "en_NG", images: ["/brand/logo-mark-lime-512.png"] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#103B28" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const signedIn = await isSignedIn();
  return (
    <html lang="en-NG" className={inter.variable}>
      <body className="flex min-h-dvh flex-col">
        <Providers>
          <SiteHeader signedIn={signedIn} />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </Providers>
        <Toaster position="top-center" closeButton />
      </body>
    </html>
  );
}
