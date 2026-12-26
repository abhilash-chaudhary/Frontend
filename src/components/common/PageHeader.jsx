export function PageHeader({ eyebrow, title, description, actions, meta }) {
  return (
    <div className="flex flex-col gap-5 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <div className="mb-3 flex items-center gap-2.5">
            <span className="h-px w-6 bg-accent" aria-hidden="true" />
            <span className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-muted">
              {eyebrow}
            </span>
          </div>
        )}
        <h1 className="font-display text-[32px] font-normal leading-[1.08] text-ink sm:text-[40px]">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-muted">{description}</p>
        )}
        {meta && <div className="mt-3">{meta}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}
