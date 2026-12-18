export function LoadingState({ label = 'Loading dashboard...' }: { label?: string }) {
  return (
    <div className="space-y-4 py-6" role="status" aria-live="polite" aria-label={label}>
      <div className="h-24 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-44 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
        <div className="h-44 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
      </div>
      <p className="text-center text-xs font-medium text-slate-500 dark:text-slate-400">
        {label}
      </p>
    </div>
  );
}
