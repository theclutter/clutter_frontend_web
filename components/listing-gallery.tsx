"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import type { ListingImage } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ListingGallery({ images, title, dimmed }: { images: ListingImage[]; title: string; dimmed?: boolean }) {
  const [index, setIndex] = useState(0);
  const count = images.length;
  if (!count) {
    return (
      <div className="grid aspect-[4/3] place-items-center rounded-lg bg-muted text-ink-subtle">
        <ImageOff className="size-10" />
      </div>
    );
  }
  const current = images[Math.min(index, count - 1)]!;
  const go = (step: number) => setIndex((value) => (value + step + count) % count);

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-lg bg-forest/95"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") go(-1);
          if (event.key === "ArrowRight") go(1);
        }}
        aria-roledescription="carousel"
        aria-label={`${title} photos`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- listing photos come from several hosts */}
        <img src={current.url} alt={`${title}, photo ${index + 1} of ${count}`} className={cn("size-full object-contain", dimmed && "opacity-60 grayscale")} />
        {count > 1 ? (
          <>
            <button onClick={() => go(-1)} className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-forest shadow hover:bg-white" aria-label="Previous photo">
              <ChevronLeft className="size-5" />
            </button>
            <button onClick={() => go(1)} className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-white/90 text-forest shadow hover:bg-white" aria-label="Next photo">
              <ChevronRight className="size-5" />
            </button>
            <span className="absolute right-3 bottom-3 rounded-full bg-forest/80 px-2.5 py-1 text-xs font-semibold text-white tabular">
              {index + 1} / {count}
            </span>
          </>
        ) : null}
      </div>
      {count > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((image, position) => (
            <button key={image.publicId + position} onClick={() => setIndex(position)} className={cn("size-16 shrink-0 cursor-pointer overflow-hidden rounded-md ring-2 ring-offset-2 sm:size-20", position === index ? "ring-green" : "ring-transparent opacity-70 hover:opacity-100")} aria-label={`Show photo ${position + 1}`} aria-current={position === index}>
              {/* eslint-disable-next-line @next/next/no-img-element -- thumbnails of listing photos */}
              <img src={image.url} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
