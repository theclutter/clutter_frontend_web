"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { errorMessage, sessionRequest } from "@/lib/api/client";
import { keys } from "@/lib/api/queries";
import { isEmail } from "@/lib/validation";
import { Button, Field, Input } from "@/components/ui";
import type { Me } from "@/lib/types";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isEmail(email)) return setError("Enter a valid email address");
    if (!password) return setError("Enter your password");
    setBusy(true);
    setError(null);
    try {
      const { user } = await sessionRequest<{ user: Me }>("/api/session/login", { email, password });
      client.setQueryData(keys.me, user);
      toast.success(`Welcome back, ${user.name.split(" ")[0]}`);
      router.replace(next);
      router.refresh();
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-2xl text-ink">Welcome back</h1>
      <p className="mt-2 text-ink-muted">Sign in to sell, save items and contact sellers.</p>
      <form onSubmit={submit} className="mt-8 flex flex-col gap-4" noValidate>
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="h-11" autoFocus />
        </Field>
        <Field label="Password" htmlFor="password">
          <div className="relative">
            <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 pr-11" />
            <button type="button" onClick={() => setShow((value) => !value)} className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1.5 text-ink-muted hover:text-ink" aria-label={show ? "Hide password" : "Show password"}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>
        <div className="-mt-1 text-right">
          <Link href="/forgot-password" className="text-sm font-semibold text-green hover:underline">
            Forgot password?
          </Link>
        </div>
        {error ? (
          <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" loading={busy}>
          Sign in
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">
        New to theclutter?{" "}
        <Link href={`/register${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-green hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
