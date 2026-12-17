"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiSend, errorMessage } from "@/lib/api/client";
import { isEmail } from "@/lib/validation";
import { Button, Field, Input } from "@/components/ui";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isEmail(email)) return setError("Enter a valid email address");
    setBusy(true);
    setError(null);
    try {
      await apiSend("POST", "/auth/forgot-password", { email: email.trim().toLowerCase() });
      router.push(`/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Forgot your password?</h1>
      <p className="mt-2 text-ink-muted">Enter your email and we&apos;ll send you a 6-digit code to reset it.</p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
        <Field label="Email" htmlFor="email" error={error}>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-11" autoFocus />
        </Field>
        <Button type="submit" size="lg" loading={busy}>
          Send code
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">
        Remembered it?{" "}
        <Link href="/login" className="font-semibold text-green hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
