import Image from "next/image";
import { BadgeCheck, CalendarClock, MessageCircle } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 md:py-16 lg:grid-cols-2 lg:items-center">
      <div className="mx-auto w-full max-w-md">{children}</div>
      <aside className="hidden rounded-2xl bg-forest p-10 text-white lg:block">
        <Image src="/brand/logo-mark-lime.svg" alt="" width={56} height={56} />
        <p className="mt-6 font-display text-3xl leading-tight">
          Every listing is <span className="text-lime">recently verified.</span>
        </p>
        <ul className="mt-8 flex flex-col gap-4 text-mint/80">
          <li className="flex gap-3">
            <CalendarClock className="size-5 shrink-0 text-lime" /> Sellers confirm items weekly, so what you see is still there.
          </li>
          <li className="flex gap-3">
            <MessageCircle className="size-5 shrink-0 text-lime" /> Talk to sellers directly on WhatsApp or by phone.
          </li>
          <li className="flex gap-3">
            <BadgeCheck className="size-5 shrink-0 text-lime" /> Verified phone numbers on every seller.
          </li>
        </ul>
      </aside>
    </div>
  );
}
