import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Edit3,
  ExternalLink,
  Trash2,
  Users,
} from 'lucide-react';
import { Assignment, SubmissionRecord, User } from '../../types';
import { formatDate, isPastDue } from '../../utils/dateUtils';
import { ProgressBar } from '../common/ProgressBar';

interface AdminAssignmentCardProps {
  assignment: Assignment;
  students: User[];
  assignmentSubmissions: Record<string, SubmissionRecord>;
  onEdit: (assignment: Assignment) => void;
  onDelete: (assignment: Assignment) => void;
}

export function AdminAssignmentCard({
  assignment,
  students,
  assignmentSubmissions,
  onEdit,
  onDelete,
}: AdminAssignmentCardProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const assignedStudents =
    assignment.targetAudience === 'all'
      ? students
      : students.filter((s) => assignment.assignedStudentIds.includes(s.id));

  const submittedCount = assignedStudents.filter(
    (s) => assignmentSubmissions[s.id]?.submitted
  ).length;

  const overdue = isPastDue(assignment.dueDate);

  return (
    <article className="animate-fade-slide rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <Users className="h-3 w-3" />
              {assignment.targetAudience === 'all'
                ? `All Students (${assignedStudents.length})`
                : `${assignedStudents.length} Selected Student${assignedStudents.length === 1 ? '' : 's'}`}
            </span>
            {overdue && (
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/70 dark:text-rose-300">
                Past Due
              </span>
            )}
          </div>

          <h3 className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">
            {assignment.title}
          </h3>
          <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {assignment.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
              <Calendar className="h-3.5 w-3.5" />
              Due {formatDate(assignment.dueDate)}
            </span>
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
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(assignment)}
            aria-label={`Edit ${assignment.title}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(assignment)}
            aria-label={`Delete ${assignment.title}`}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Class Completion Progress Bar */}
      <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
        <ProgressBar
          completed={submittedCount}
          total={assignedStudents.length}
          label={`Class Completion: ${submittedCount} of ${assignedStudents.length} submitted`}
        />

        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="mt-3 flex w-full items-center justify-between text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
        >
          <span>Student Submission Status ({assignedStudents.length})</span>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>

        {isExpanded && (
          <ul className="mt-3 divide-y divide-slate-200/80 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-700 dark:bg-slate-900">
            {assignedStudents.length === 0 ? (
              <li className="px-3.5 py-3 text-xs text-slate-500 dark:text-slate-400">
                No students assigned.
              </li>
            ) : (
              assignedStudents.map((student) => {
                const sub = assignmentSubmissions[student.id];
                const isSubmitted = Boolean(sub?.submitted);
                return (
                  <li
                    key={student.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {student.avatarInitials}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {student.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {student.department}
                        </p>
                      </div>
                    </div>

                    {isSubmitted ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Submitted
                        {sub?.submittedAt
                          ? ` • ${formatDate(sub.submittedAt.split('T')[0])}`
                          : ''}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        <Clock className="h-3.5 w-3.5" />
                        Not Submitted
                      </span>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>
    </article>
  );
}
