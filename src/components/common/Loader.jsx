export function Loader({ label = 'Loading records', fullScreen = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 ${
        fullScreen ? 'min-h-[60vh]' : 'py-14'
      }`}
    >
      <span className="relative flex h-9 w-9 items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-line" />
        <span className="h-9 w-9 animate-spin rounded-full border-2 border-transparent border-t-brand" />
      </span>
      <p className="font-mono text-[9.5px] font-medium uppercase tracking-micro text-muted">
        {label}
      </p>
    </div>
  );
}

export function SkeletonLoader({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="border border-line bg-surface p-5">
          <div className="mb-5 flex justify-between">
            <div className="skeleton h-3 w-24" />
            <div className="skeleton h-3 w-14" />
          </div>
          <div className="skeleton mb-2 h-6 w-4/5" />
          <div className="skeleton mb-1.5 h-6 w-3/5" />
          <div className="skeleton mb-5 mt-4 h-3 w-2/5" />
          <div className="space-y-2">
            <div className="skeleton h-3 w-full" />
            <div className="skeleton h-3 w-5/6" />
          </div>
          <div className="mt-6 flex justify-between border-t border-line pt-4">
            <div className="skeleton h-3 w-16" />
            <div className="skeleton h-3 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}
