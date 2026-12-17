import type { Metadata } from "next";
import { RegisterForm } from "./register-form";
import { safeNext } from "@/lib/utils";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  return <RegisterForm next={safeNext((await searchParams).next)} />;
}
