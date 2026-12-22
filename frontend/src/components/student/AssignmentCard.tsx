import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  ExternalLink,
  User as UserIcon,
  Users,
} from 'lucide-react';
import { Assignment, Group, SubmissionRecord } from '../../types';
import { formatDateTime, getRelativeDeadlineLabel, isPastDeadline } from '../../utils/dateUtils';

interface AssignmentCardProps {
  assignment: Assignment;
  studentId: string;
  studentGroup: Group | null;
  groupLeaderName?: string;
  submission?: SubmissionRecord;
  onRequestSubmit: (assignment: Assignment) => void;
  onOpenGroupModal: () => void;
}

export function AssignmentCard({
  assignment,
  studentId,
  studentGroup,
  groupLeaderName,
  submission,
  onRequestSubmit,
  onOpenGroupModal,
}: AssignmentCardProps) {
  const isGroup = assignment.submissionType === 'group';
  const isSubmitted = Boolean(submission?.submitted);
  const overdue = !isSubmitted && isPastDeadline(assignment.deadline);
  const relativeDue = getRelativeDeadlineLabel(assignment.deadline);
  const isLeader = Boolean(studentGroup && studentGroup.leaderId === studentId);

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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              isGroup
                ? 'bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300'
                : 'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300'
            }`}
          >
            {isGroup ? <Users className="h-3 w-3" /> : <UserIcon className="h-3 w-3" />}
            {isGroup ? 'Group' : 'Individual'}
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
              {formatDateTime(assignment.deadline)}
              {!isSubmitted && relativeDue ? ` (${relativeDue})` : ''}
            </span>
          </div>

          <a
            href={assignment.oneDriveLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
          >
            OneDrive Link
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Acknowledgement Action / Status */}
        <div className="mt-4">
          {isSubmitted && submission ? (
            <div className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              {isGroup ? (
                <span>
                  Acknowledged by{' '}
                  <strong className="font-semibold">{submission.acknowledgedByName}</strong> on{' '}
                  {formatDateTime(submission.submittedAt)}
                </span>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <span>Acknowledged</span>
                  <span>{formatDateTime(submission.submittedAt)}</span>
                </div>
              )}
            </div>
          ) : isGroup ? (
            !studentGroup ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
                <p className="font-medium">
                  You are not part of any group. Create or join one to submit this assignment.
                </p>
                <button
                  type="button"
                  onClick={onOpenGroupModal}
                  className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-amber-700"
                >
                  <Users className="h-3.5 w-3.5" />
                  Create or Join Group
                </button>
              </div>
            ) : isLeader ? (
              <button
                type="button"
                onClick={() => onRequestSubmit(assignment)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
              >
                <Crown className="h-4 w-4" />
                Submit Group Assignment
              </button>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                Only group leader{' '}
                <strong className="font-semibold text-slate-800 dark:text-slate-100">
                  {groupLeaderName ?? 'your leader'}
                </strong>{' '}
                can acknowledge this group submission.
              </div>
            )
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
