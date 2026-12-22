import { AlertCircle, Calendar, CheckCircle2, Clock, ExternalLink } from 'lucide-react';
import { Assignment, SubmissionRecord } from '../../types';
import { formatDate, getRelativeDueLabel, isPastDue } from '../../utils/dateUtils';

interface AssignmentCardProps {
  assignment: Assignment;
  submission?: SubmissionRecord;
  professorName: string;
  onRequestSubmit: (assignment: Assignment) => void;
}

export function AssignmentCard({
  assignment,
  submission,
  professorName,
  onRequestSubmit,
}: AssignmentCardProps) {
  const isSubmitted = Boolean(submission?.submitted);
  const overdue = !isSubmitted && isPastDue(assignment.dueDate);
  const relativeDue = getRelativeDueLabel(assignment.dueDate);

  const cardBorderClass = isSubmitted
    ? 'border-emerald-200/80 dark:border-emerald-900/50'
    : overdue
      ? 'border-rose-300 bg-rose-50/30 dark:border-rose-900/70 dark:bg-rose-950/15'
      : 'border-slate-200 dark:border-slate-800';

  return (
    <article
      className={`animate-fade-slide flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-shadow hover:shadow-md dark:bg-slate-900 ${cardBorderClass}`}
    >
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            By {professorName}
          </span>

          {isSubmitted ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Submitted
            </span>
          ) : overdue ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
              <AlertCircle className="h-3.5 w-3.5" />
              Overdue
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              Pending
            </span>
          )}
        </div>

        <h3 className="mt-2.5 text-base font-semibold text-slate-900 dark:text-white">
          {assignment.title}
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {assignment.description}
        </p>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div
            className={`inline-flex items-center gap-1.5 font-medium ${
              overdue
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            <span>
              Due {formatDate(assignment.dueDate)}
              {!isSubmitted && relativeDue ? ` (${relativeDue})` : ''}
            </span>
          </div>

          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Drive Link
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="mt-4">
          {isSubmitted ? (
            <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
              <span>Submission confirmed</span>
              {submission?.submittedAt && (
                <span>{formatDate(submission.submittedAt.split('T')[0])}</span>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onRequestSubmit(assignment)}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              Submit Assignment
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
