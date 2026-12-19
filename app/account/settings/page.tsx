"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiSend, errorMessage, sessionRequest } from "@/lib/api/client";
import { keys, useMe, useMeta } from "@/lib/api/queries";
import { Button, Card, CardHeader, Dialog, Field, Input, Skeleton } from "@/components/ui";
import { fieldErrors, passwordProblem } from "@/lib/validation";
import { cn } from "@/lib/utils";
import type { Me, Meta } from "@/lib/types";
import { Bell, KeyRound, TriangleAlert } from "lucide-react";

export default function SettingsPage() {
  const me = useMe(true);
  const meta = useMeta();
  if (!me.data || !meta.data) return <Skeleton className="h-[32rem] max-w-2xl rounded-lg" />;
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="font-display text-2xl text-ink">Settings</h1>
      <Notifications me={me.data} meta={meta.data} />
      <Password me={me.data} />
      <DeleteAccount me={me.data} />
    </div>
  );
}

function Notifications({ me, meta }: { me: Me; meta: Meta }) {
  const client = useQueryClient();
  const [pending, setPending] = useState<string | null>(null);

  async function toggle(key: string, value: boolean) {
    setPending(key);
    try {
      const updated = await apiSend<Me>("PATCH", "/me/notification-preferences", { [key]: value });
      client.setQueryData(keys.me, updated);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPending(null);
    }
  }

  return (
    <Card>
      <CardHeader icon={Bell} title="Notifications" description="Choose what we tell you about in the app and on the site." />
      <ul className="divide-y divide-border">
        {meta.notificationPreferences.map((pref) => {
          const on = me.notificationPrefs[pref.key] !== false;
          return (
            <li key={pref.key} className="flex items-center justify-between gap-4 px-5 py-4">
              <div>
                <p className="text-sm font-semibold text-ink">{pref.label}</p>
                <p className="text-xs text-ink-muted">{pref.hint}</p>
              </div>
              <button
                role="switch"
                aria-checked={on}
                aria-label={pref.label}
                disabled={pending === pref.key}
                onClick={() => void toggle(pref.key, !on)}
                className={cn("relative h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors disabled:opacity-60", on ? "bg-green" : "bg-border-strong")}
              >
                <span className={cn("absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left]", on ? "left-[22px]" : "left-0.5")} />
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Password({ me }: { me: Me }) {
  const client = useQueryClient();
  const [form, setForm] = useState({ current: "", next: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const problem = passwordProblem(form.next);
    if (me.hasPassword && !form.current) return setErrors({ currentPassword: "Enter your current password" });
    if (problem) return setErrors({ newPassword: problem });
    setBusy(true);
    setErrors({});
    try {
      const updated = await apiSend<Me>("POST", "/me/password", { currentPassword: me.hasPassword ? form.current : undefined, newPassword: form.next });
      client.setQueryData(keys.me, updated);
      setForm({ current: "", next: "" });
      toast.success("Password changed. Other devices were signed out.");
    } catch (error) {
      const fields = fieldErrors(error);
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader icon={KeyRound} title={me.hasPassword ? "Change password" : "Set a password"} description={me.hasPassword ? "Changing it signs you out everywhere else." : "You signed up with Google or Apple. Add a password to also sign in with your email."} />
      <form onSubmit={submit} className="flex flex-col gap-4 p-5" noValidate>
        {me.hasPassword ? (
          <Field label="Current password" htmlFor="current" error={errors.currentPassword}>
            <Input id="current" type="password" autoComplete="current-password" value={form.current} onChange={(event) => setForm({ ...form, current: event.target.value })} className="h-11" />
          </Field>
        ) : null}
        <Field label="New password" htmlFor="new" hint="8+ characters with a letter and a number" error={errors.newPassword}>
          <Input id="new" type="password" autoComplete="new-password" value={form.next} onChange={(event) => setForm({ ...form, next: event.target.value })} className="h-11" />
        </Field>
        {errors.form ? <p className="text-sm text-danger">{errors.form}</p> : null}
        <div>
          <Button type="submit" loading={busy}>
            {me.hasPassword ? "Change password" : "Set password"}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function DeleteAccount({ me }: { me: Me }) {
  const router = useRouter();
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await apiSend("DELETE", "/me", { password: me.hasPassword ? password : undefined, confirm: "DELETE" });
      await sessionRequest("/api/session/logout").catch(() => undefined);
      client.clear();
      toast.success("Your account was deleted");
      router.replace("/");
      router.refresh();
    } catch (failure) {
      setError(errorMessage(failure));
      setBusy(false);
    }
  }

  return (
    <Card className="border-danger/30">
      <CardHeader icon={TriangleAlert} title="Delete account" description="Your listings are taken down and your personal details are erased. This can't be undone." />
      <div className="p-5">
        <Button variant="danger-soft" onClick={() => setOpen(true)}>
          Delete my account
        </Button>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Delete your account?"
        description="All your listings will be removed and you'll be signed out. This can't be undone."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={busy} disabled={confirm !== "DELETE" || (me.hasPassword && !password)} onClick={() => void remove()}>
              Delete forever
            </Button>
          </>
        }
      >
        {me.hasPassword ? (
          <Field label="Your password" htmlFor="delete-password">
            <Input id="delete-password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </Field>
        ) : null}
        <Field label='Type "DELETE" to confirm' htmlFor="delete-confirm" error={error}>
          <Input id="delete-confirm" value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="off" />
        </Field>
      </Dialog>
    </Card>
  );
}
