interface ProgressBarProps {
  completed: number;
  total: number;
  label?: string;
  size?: 'sm' | 'md';
  showPercentage?: boolean;
}

export function ProgressBar({
  completed,
  total,
  label,
  size = 'md',
  showPercentage = true,
}: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  const heightClass = size === 'sm' ? 'h-2' : 'h-3';

  const barColor =
    percentage === 100
      ? 'bg-emerald-500 dark:bg-emerald-400'
      : percentage >= 50
        ? 'bg-indigo-600 dark:bg-indigo-500'
        : 'bg-amber-500 dark:bg-amber-400';

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>{label}</span>
          {showPercentage && <span>{percentage}%</span>}
        </div>
      )}
      <div
        className={`w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${heightClass}`}
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? 'Completion progress'}
      >
        <div
          className={`${heightClass} rounded-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
