/**
 * Returns current local date-time in YYYY-MM-DDTHH:mm format for datetime-local inputs.
 */
export function getNowDateTimeLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

/**
 * Checks whether an assignment deadline (YYYY-MM-DDTHH:mm) is strictly in the past.
 */
export function isPastDeadline(deadline: string): boolean {
  if (!deadline) return false;
  const target = new Date(deadline);
  if (Number.isNaN(target.getTime())) return false;
  return target.getTime() < Date.now();
}

/**
 * Formats a YYYY-MM-DDTHH:mm or ISO timestamp into e.g. "Dec 25, 2026, 11:59 PM".
 */
export function formatDateTime(dateTimeStr: string): string {
  if (!dateTimeStr) return 'No deadline';
  const date = new Date(dateTimeStr);
  if (Number.isNaN(date.getTime())) return dateTimeStr;
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Returns a human-friendly relative label for a deadline.
 */
export function getRelativeDeadlineLabel(deadline: string): string {
  if (!deadline) return '';
  const target = new Date(deadline);
  if (Number.isNaN(target.getTime())) return '';

  const diffMs = target.getTime() - Date.now();
  const absHours = Math.round(Math.abs(diffMs) / (1000 * 60 * 60));
  const absDays = Math.round(Math.abs(diffMs) / (1000 * 60 * 60 * 24));

  if (diffMs < 0) {
    if (absHours < 24) return `${Math.max(1, absHours)}h overdue`;
    return `${absDays}d overdue`;
  }
  if (absHours < 24) return `Due in ${Math.max(1, absHours)}h`;
  if (absDays === 1) return 'Due tomorrow';
  return `Due in ${absDays} days`;
}
