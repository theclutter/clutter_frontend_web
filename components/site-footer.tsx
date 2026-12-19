import Image from "next/image";
import Link from "next/link";

const COLUMNS = [
  { title: "Marketplace", links: [["Browse items", "/listings"], ["Sell an item", "/sell"], ["Get the app", "/get-the-app"]] },
  { title: "Help", links: [["How it works", "/how-it-works"], ["Safety tips", "/safety"]] },
  { title: "Legal", links: [["Terms of use", "/terms"], ["Privacy policy", "/privacy"]] },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.6fr_repeat(3,1fr)]">
        <div>
          <Image src="/brand/wordmark-on-light.png" alt="theclutter" width={120} height={25} />
          <p className="mt-3 max-w-xs text-sm text-ink-muted">Buy and sell used items in Abakaliki. Every listing is confirmed by its seller at least once a week.</p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <p className="text-sm font-semibold text-ink">{column.title}</p>
            <ul className="mt-3 flex flex-col gap-2">
              {column.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-ink-muted hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 text-xs text-ink-subtle sm:flex-row sm:justify-between sm:px-6">
          <span>© {new Date().getFullYear()} theclutter</span>
          <span>Buyers and sellers deal directly. Always inspect an item before you pay.</span>
        </div>
      </div>
    </footer>
  );
}
