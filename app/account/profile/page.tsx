"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Camera, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiSend, errorMessage } from "@/lib/api/client";
import { keys, uploadAvatar, useMe, useMeta } from "@/lib/api/queries";
import { Avatar, Button, Card, Field, Input, Select, Skeleton, Textarea } from "@/components/ui";
import { fieldErrors } from "@/lib/validation";
import type { Me, Meta } from "@/lib/types";

export default function ProfilePage() {
  const me = useMe(true);
  const meta = useMeta();
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="font-display text-3xl text-ink">Profile</h1>
        <p className="mt-1 text-ink-muted">Buyers see your name, photo, area and bio on your listings.</p>
      </div>
      {me.data && meta.data ? <ProfileForm me={me.data} meta={meta.data} /> : <Skeleton className="h-96 rounded-xl" />}
    </div>
  );
}

function ProfileForm({ me, meta }: { me: Me; meta: Meta }) {
  const client = useQueryClient();
  const file = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState({ name: me.name, bio: me.bio ?? "", areaId: me.area?.id ?? "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<"save" | "photo" | null>(null);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (form.name.trim().length < 2) return setErrors({ name: "Enter your name" });
    setBusy("save");
    setErrors({});
    try {
      const updated = await apiSend<Me>("PATCH", "/me", { name: form.name.trim(), bio: form.bio.trim() || null, areaId: form.areaId || null });
      client.setQueryData(keys.me, updated);
      toast.success("Profile saved");
    } catch (error) {
      const fields = fieldErrors(error);
      setErrors(Object.keys(fields).length ? fields : { form: errorMessage(error) });
    } finally {
      setBusy(null);
    }
  }

  async function photo(action: "upload" | "remove", blob?: Blob) {
    setBusy("photo");
    try {
      const updated = action === "upload" && blob ? await uploadAvatar(blob) : await apiSend<Me>("DELETE", "/me/avatar");
      client.setQueryData(keys.me, updated);
      toast.success(action === "upload" ? "Photo updated" : "Photo removed");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(null);
      if (file.current) file.current.value = "";
    }
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-5">
        <Avatar name={me.name} src={me.avatarUrl} size={80} />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" icon={Camera} loading={busy === "photo"} onClick={() => file.current?.click()}>
            {me.avatarUrl ? "Change photo" : "Add photo"}
          </Button>
          {me.avatarUrl ? (
            <Button variant="ghost" size="sm" icon={Trash2} disabled={busy === "photo"} onClick={() => void photo("remove")}>
              Remove
            </Button>
          ) : null}
        </div>
        <input
          ref={file}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(event) => {
            const chosen = event.target.files?.[0];
            if (chosen) void photo("upload", chosen);
          }}
        />
      </div>
      <form onSubmit={save} className="mt-6 flex flex-col gap-4" noValidate>
        <Field label="Full name" htmlFor="name" error={errors.name}>
          <Input id="name" value={form.name} maxLength={60} onChange={(event) => setForm({ ...form, name: event.target.value })} className="h-11" />
        </Field>
        <Field label="Email" htmlFor="email" hint="Contact support to change it">
          <Input id="email" value={me.email} disabled className="h-11" />
        </Field>
        <Field label="Your area" htmlFor="area" error={errors.areaId}>
          <Select id="area" value={form.areaId} onChange={(event) => setForm({ ...form, areaId: event.target.value })} className="h-11">
            <option value="">Not set</option>
            {meta.areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Bio" htmlFor="bio" hint={`${form.bio.length}/280`} error={errors.bio}>
          <Textarea id="bio" rows={3} maxLength={280} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} placeholder="A line about you, e.g. student at EBSU, selling things before I move." />
        </Field>
        {errors.form ? <p className="text-sm text-danger">{errors.form}</p> : null}
        <div>
          <Button type="submit" loading={busy === "save"}>
            Save profile
          </Button>
        </div>
      </form>
    </Card>
  );
}
