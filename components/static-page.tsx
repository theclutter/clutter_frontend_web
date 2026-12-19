/** Shared layout for the information pages (how it works, safety, legal). */
export function StaticPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-border bg-surface">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-12">
          <p className="text-sm font-medium text-green">{eyebrow}</p>
          <h1 className="mt-2 font-display text-3xl leading-tight text-ink sm:text-4xl">{title}</h1>
          {intro ? <p className="mt-3 text-lg text-ink-muted">{intro}</p> : null}
        </div>
      </header>
      <article className="mx-auto max-w-3xl px-4 py-10 text-[15px] leading-relaxed text-ink sm:px-6 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-semibold [&_li]:mt-1.5 [&_p]:mt-3 [&_p]:text-ink-muted [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:text-ink-muted">{children}</article>
    </>
  );
}
