"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { errorMessage, sessionRequest } from "@/lib/api/client";
import { keys } from "@/lib/api/queries";
import { fieldErrors, isEmail, passwordProblem } from "@/lib/validation";
import { Button, Field, Input } from "@/components/ui";
import type { Me } from "@/lib/types";

export function RegisterForm({ next }: { next: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) => setForm((value) => ({ ...value, [key]: event.target.value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const problems: Record<string, string> = {};
    if (form.name.trim().length < 2) problems.name = "Enter your name";
    if (!isEmail(form.email)) problems.email = "Enter a valid email address";
    const password = passwordProblem(form.password);
    if (password) problems.password = password;
    setErrors(problems);
    if (Object.keys(problems).length) return;
    setBusy(true);
    try {
      const { user } = await sessionRequest<{ user: Me }>("/api/session/register", { name: form.name.trim(), email: form.email, password: form.password });
      client.setQueryData(keys.me, user);
      toast.success("Your account is ready");
      router.replace(next);
      router.refresh();
    } catch (failure) {
      const fields = fieldErrors(failure);
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(failure) });
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl text-ink">Create your account</h1>
      <p className="mt-2 text-ink-muted">Free, and it takes a minute. You&apos;ll verify your phone number before you sell.</p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
        <Field label="Full name" htmlFor="name" error={errors.name}>
          <Input id="name" autoComplete="name" value={form.name} onChange={set("name")} className="h-11" autoFocus maxLength={60} />
        </Field>
        <Field label="Email" htmlFor="email" error={errors.email}>
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={set("email")} className="h-11" />
        </Field>
        <Field label="Password" htmlFor="password" hint="8+ characters with a letter and a number" error={errors.password}>
          <Input id="password" type="password" autoComplete="new-password" value={form.password} onChange={set("password")} className="h-11" />
        </Field>
        {errors.form ? (
          <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
            {errors.form}
          </p>
        ) : null}
        <Button type="submit" size="lg" loading={busy}>
          Create account
        </Button>
        <p className="text-center text-xs text-ink-muted">
          By continuing you agree to our{" "}
          <Link href="/terms" className="underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline">
            Privacy Policy
          </Link>
          .
        </p>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">
        Already have an account?{" "}
        <Link href={`/login${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-green hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
