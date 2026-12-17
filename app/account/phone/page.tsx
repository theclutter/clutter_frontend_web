import type { Metadata } from "next";
import { PhoneVerification } from "./phone-verification";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = { title: "Phone number" };

export default async function PhonePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = (await searchParams).next;
  return <PhoneVerification next={next ? safeNext(next) : null} />;
}
