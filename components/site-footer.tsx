import Image from "next/image";
import Link from "next/link";

const COLUMNS = [
  { title: "Marketplace", links: [["Browse items", "/listings"], ["Sell an item", "/sell"], ["Get the app", "/get-the-app"]] },
  { title: "Learn", links: [["How it works", "/how-it-works"], ["Safety tips", "/safety"]] },
  { title: "Legal", links: [["Terms of use", "/terms"], ["Privacy policy", "/privacy"]] },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-forest text-mint">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Image src="/brand/wordmark-on-dark.png" alt="theclutter" width={150} height={31} />
          <p className="mt-4 max-w-xs text-sm text-mint/75">Find what you need. Sell what you no longer need. Every listing is recently verified.</p>
          <p className="mt-4 text-xs text-mint/50">Piloting in Abakaliki, Ebonyi State.</p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title}>
            <p className="text-xs font-bold tracking-widest text-lime uppercase">{column.title}</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {column.links.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-mint/80 hover:text-white">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-mint/50">© {new Date().getFullYear()} theclutter. Buyers and sellers deal directly; always inspect before you pay.</div>
    </footer>
  );
}
