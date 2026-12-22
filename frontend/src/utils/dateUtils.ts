/**
 * Returns today's date as YYYY-MM-DD in local time.
 */
export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether an assignment due date is strictly in the past (before today).
 */
export function isPastDue(dueDate: string): boolean {
  if (!dueDate) return false;
  return dueDate < getTodayISO();
}

/**
 * Checks whether a due date is within the next `days` days (inclusive of today).
 */
export function isDueWithinDays(dueDate: string, days: number): boolean {
  if (!dueDate) return false;
  const today = getTodayISO();
  if (dueDate < today) return false;

  const target = new Date(`${dueDate}T00:00:00`);
  const now = new Date(`${today}T00:00:00`);
  const diffDays = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays <= days;
}

/**
 * Formats a YYYY-MM-DD date string into a readable format like "Dec 21, 2026".
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return 'No due date';
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Returns a human-friendly relative label for a due date.
 */
export function getRelativeDueLabel(dueDate: string): string {
  if (!dueDate) return '';
  const today = getTodayISO();
  const target = new Date(`${dueDate}T00:00:00`);
  const now = new Date(`${today}T00:00:00`);
  const diffDays = Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < -1) return `${Math.abs(diffDays)} days overdue`;
  if (diffDays === -1) return '1 day overdue';
  if (diffDays === 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  return `Due in ${diffDays} days`;
}
