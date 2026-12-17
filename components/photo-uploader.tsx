"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Star, X } from "lucide-react";
import { toast } from "sonner";
import { errorMessage } from "@/lib/api/client";
import { uploadPhoto } from "@/lib/api/queries";
import type { ListingImage } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_EDGE = 1600;

/** Shrinks a photo in the browser before upload: phone pictures are often 5–10MB. */
async function compress(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/") || file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) return file;
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
  return blob && blob.size < file.size ? blob : file;
}

export function PhotoUploader({ images, onChange, max, min }: { images: ListingImage[]; onChange: (images: ListingImage[]) => void; max: number; min: number }) {
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(0);
  const room = max - images.length - pending;

  async function add(files: FileList | null) {
    if (!files?.length) return;
    const chosen = Array.from(files).slice(0, Math.max(0, room));
    if (files.length > chosen.length) toast.message(`You can add up to ${max} photos`);
    setPending((value) => value + chosen.length);
    let current = images;
    for (const file of chosen) {
      try {
        const blob = await compress(file);
        const uploaded = await uploadPhoto(blob, file.name.replace(/\.\w+$/, ".jpg"));
        current = [...current, uploaded];
        onChange(current);
      } catch (error) {
        toast.error(errorMessage(error, "That photo couldn't be uploaded"));
      } finally {
        setPending((value) => value - 1);
      }
    }
    if (input.current) input.current.value = "";
  }

  const remove = (index: number) => onChange(images.filter((_, position) => position !== index));
  const makeCover = (index: number) => onChange([images[index]!, ...images.filter((_, position) => position !== index)]);

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((image, index) => (
          <div key={image.publicId} className="group relative aspect-square overflow-hidden rounded-lg bg-muted ring-1 ring-border">
            {/* eslint-disable-next-line @next/next/no-img-element -- uploaded listing photo */}
            <img src={image.url} alt={`Photo ${index + 1}`} className="size-full object-cover" />
            {index === 0 ? <span className="absolute top-1.5 left-1.5 rounded-full bg-forest px-2 py-0.5 text-[10px] font-bold text-lime">COVER</span> : null}
            <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/50 p-1.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
              {index > 0 ? (
                <button type="button" onClick={() => makeCover(index)} className="grid size-7 cursor-pointer place-items-center rounded-full bg-white text-forest" aria-label="Use as cover photo" title="Use as cover">
                  <Star className="size-3.5" />
                </button>
              ) : null}
              <button type="button" onClick={() => remove(index)} className="grid size-7 cursor-pointer place-items-center rounded-full bg-white text-danger" aria-label="Remove photo" title="Remove">
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
        {Array.from({ length: pending }, (_, index) => (
          <div key={`pending-${index}`} className="grid aspect-square place-items-center rounded-lg bg-muted ring-1 ring-border">
            <Loader2 className="size-6 animate-spin text-green" />
          </div>
        ))}
        {room > 0 ? (
          <button type="button" onClick={() => input.current?.click()} className={cn("flex aspect-square cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-border-strong text-ink-muted hover:border-green hover:bg-mint/40 hover:text-forest")}>
            <ImagePlus className="size-6" />
            <span className="text-xs font-semibold">Add photos</span>
          </button>
        ) : null}
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/heic" multiple hidden onChange={(event) => void add(event.target.files)} />
      <p className="mt-2 text-xs text-ink-muted">
        {images.length}/{max} photos · at least {min} to publish. The first photo is the cover. Clear, well-lit photos sell faster.
      </p>
    </div>
  );
}
