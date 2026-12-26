export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between ${className}`}
    >
      <div className="max-w-2xl">
        <div className="flex items-center gap-3">
          {index && (
            <span className="font-mono text-[10px] font-medium tracking-label text-accent">
              {index}
            </span>
          )}
          <span className="h-px w-7 bg-line" aria-hidden="true" />
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        </div>
        <h2 className="mt-4 font-display text-[30px] font-normal leading-[1.08] text-ink sm:text-[40px]">
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
