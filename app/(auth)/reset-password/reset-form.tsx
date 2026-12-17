"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiSend, errorMessage } from "@/lib/api/client";
import { fieldErrors, isEmail, passwordProblem } from "@/lib/validation";
import { Button, Field, Input } from "@/components/ui";

export function ResetForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ email: initialEmail, code: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const problems: Record<string, string> = {};
    if (!isEmail(form.email)) problems.email = "Enter a valid email address";
    if (!/^\d{6}$/.test(form.code.trim())) problems.code = "Enter the 6-digit code";
    const password = passwordProblem(form.password);
    if (password) problems.newPassword = password;
    setErrors(problems);
    if (Object.keys(problems).length) return;
    setBusy(true);
    try {
      await apiSend("POST", "/auth/reset-password", { email: form.email.trim().toLowerCase(), code: form.code.trim(), newPassword: form.password });
      toast.success("Password changed. Sign in with your new password.");
      router.replace("/login");
    } catch (failure) {
      const fields = fieldErrors(failure);
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(failure) });
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Reset your password</h1>
      <p className="mt-2 text-ink-muted">If an account exists for this email, we sent it a 6-digit code. It expires in 10 minutes.</p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
        <Field label="Email" htmlFor="email" error={errors.email}>
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="h-11" />
        </Field>
        <Field label="6-digit code" htmlFor="code" error={errors.code}>
          <Input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.replace(/\D/g, "") })} className="h-11 text-lg tracking-[0.4em] tabular" autoFocus={Boolean(initialEmail)} />
        </Field>
        <Field label="New password" htmlFor="password" hint="8+ characters with a letter and a number" error={errors.newPassword}>
          <Input id="password" type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="h-11" />
        </Field>
        {errors.form ? (
          <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
            {errors.form}
          </p>
        ) : null}
        <Button type="submit" size="lg" loading={busy}>
          Change password
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">
        Didn&apos;t get a code?{" "}
        <Link href="/forgot-password" className="font-semibold text-green hover:underline">
          Send another
        </Link>
      </p>
    </div>
  );
}
