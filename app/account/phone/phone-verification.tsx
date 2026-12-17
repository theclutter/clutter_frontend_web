"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { apiSend, errorMessage } from "@/lib/api/client";
import { keys, useMe } from "@/lib/api/queries";
import { normalisePhone } from "@/lib/validation";
import { Button, Card, Field, Input, Skeleton } from "@/components/ui";
import type { Me } from "@/lib/types";

type Sent = { sentTo: string; expiresInSeconds: number; devCode?: string };

export function PhoneVerification({ next }: { next: string | null }) {
  const router = useRouter();
  const client = useQueryClient();
  const me = useMe(true);
  const [changing, setChanging] = useState(false);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState<(Sent & { phone: string }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!me.data) return <Skeleton className="h-72 max-w-xl rounded-xl" />;
  const verified = me.data.phoneVerified && !changing;

  async function request(event?: React.FormEvent) {
    event?.preventDefault();
    const normalised = normalisePhone(phone);
    if (!normalised) return setError("Enter a Nigerian mobile number, e.g. 0803 123 4567");
    setBusy(true);
    setError(null);
    try {
      const result = await apiSend<Sent>("POST", "/me/phone/request-code", { phone: normalised });
      setSent({ ...result, phone: normalised });
      setCode("");
      toast.success(`Code sent to ${result.sentTo}`);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  async function verify(event: React.FormEvent) {
    event.preventDefault();
    if (!sent) return;
    if (!/^\d{6}$/.test(code)) return setError("Enter the 6-digit code");
    setBusy(true);
    setError(null);
    try {
      const updated = await apiSend<Me>("POST", "/me/phone/verify", { phone: sent.phone, code });
      client.setQueryData(keys.me, updated);
      toast.success("Phone number verified");
      setSent(null);
      setChanging(false);
      if (next) router.push(next);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl text-ink">Phone number</h1>
        <p className="mt-1 text-ink-muted">You need a verified number to sell or to contact sellers. Buyers reach you on it by WhatsApp or a call.</p>
      </div>
      <Card className="p-6">
        {verified ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-full bg-mint text-green">
                <BadgeCheck className="size-6" />
              </span>
              <div>
                <p className="font-semibold text-ink">{me.data.phone}</p>
                <p className="text-sm text-green">Verified</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {next ? <Button onClick={() => router.push(next)}>Continue</Button> : null}
              <Button variant="outline" onClick={() => setChanging(true)}>
                Change number
              </Button>
            </div>
          </div>
        ) : !sent ? (
          <form onSubmit={request} className="flex flex-col gap-4" noValidate>
            <Field label="Mobile number" htmlFor="phone" hint="We'll text you a 6-digit code" error={error}>
              <div className="flex">
                <span className="grid h-11 place-items-center rounded-l-md border border-r-0 border-border bg-mist px-3 text-sm font-semibold text-ink-muted">+234</span>
                <Input id="phone" type="tel" inputMode="tel" autoComplete="tel-national" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="0803 123 4567" className="h-11 rounded-l-none" autoFocus />
              </div>
            </Field>
            <div className="flex gap-2">
              <Button type="submit" loading={busy} icon={ShieldCheck}>
                Send code
              </Button>
              {changing ? (
                <Button type="button" variant="ghost" onClick={() => setChanging(false)}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        ) : (
          <form onSubmit={verify} className="flex flex-col gap-4" noValidate>
            <p className="text-sm text-ink">
              Enter the code we sent to <strong>{sent.sentTo}</strong>. It expires in {Math.round(sent.expiresInSeconds / 60)} minutes.
            </p>
            {sent.devCode ? <p className="rounded-md bg-info-soft px-3 py-2 text-xs text-info">Development mode: your code is {sent.devCode}</p> : null}
            <Field label="6-digit code" htmlFor="code" error={error}>
              <Input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} className="h-12 text-center text-xl tracking-[0.5em] tabular" autoFocus />
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" loading={busy}>
                Verify
              </Button>
              <Button type="button" variant="ghost" disabled={busy} onClick={() => void request()}>
                Resend code
              </Button>
              <Button type="button" variant="ghost" disabled={busy} onClick={() => setSent(null)}>
                Change number
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
