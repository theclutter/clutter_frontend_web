/** Shared layout for the information pages (how it works, safety, legal). */
export function StaticPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <>
      <header className="bg-forest text-white">
        <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <p className="text-xs font-bold tracking-widest text-lime uppercase">{eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl leading-tight">{title}</h1>
          {intro ? <p className="mt-4 text-lg text-mint/80">{intro}</p> : null}
        </div>
      </header>
      <article className="mx-auto max-w-3xl px-4 py-12 text-[15px] leading-relaxed text-ink sm:px-6 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:text-ink-muted [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-ink-muted">{children}</article>
    </>
  );
}
