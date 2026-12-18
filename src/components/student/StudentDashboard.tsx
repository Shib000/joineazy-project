import { useMemo, useState } from 'react';
import { Filter, Search } from 'lucide-react';
import {
  Assignment,
  DueDateFilter,
  SortOption,
  StatusFilter,
  SubmissionsMap,
  User,
} from '../../types';
import { isDueWithinDays, isPastDue } from '../../utils/dateUtils';
import { EmptyState } from '../common/EmptyState';
import { ProgressBar } from '../common/ProgressBar';
import { AssignmentCard } from './AssignmentCard';
import { TwoStepSubmitModal } from './TwoStepSubmitModal';

interface StudentDashboardProps {
  student: User;
  assignments: Assignment[];
  submissions: SubmissionsMap;
  allUsers: User[];
  onSubmitAssignment: (assignmentId: string, studentId: string) => void;
}

export function StudentDashboard({
  student,
  assignments,
  submissions,
  allUsers,
  onSubmitAssignment,
}: StudentDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dueDateFilter, setDueDateFilter] = useState<DueDateFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('due_asc');
  const [pendingSubmitAssignment, setPendingSubmitAssignment] = useState<Assignment | null>(null);

  // Only show assignments assigned to this student
  const studentAssignments = useMemo(() => {
    return assignments.filter(
      (a) => a.targetAudience === 'all' || a.assignedStudentIds.includes(student.id)
    );
  }, [assignments, student.id]);

  const submittedCount = useMemo(() => {
    return studentAssignments.filter(
      (a) => submissions[a.id]?.[student.id]?.submitted
    ).length;
  }, [studentAssignments, submissions, student.id]);

  const overdueCount = useMemo(() => {
    return studentAssignments.filter(
      (a) => !submissions[a.id]?.[student.id]?.submitted && isPastDue(a.dueDate)
    ).length;
  }, [studentAssignments, submissions, student.id]);

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = studentAssignments.filter((a) => {
      const isSubmitted = Boolean(submissions[a.id]?.[student.id]?.submitted);
      const overdue = !isSubmitted && isPastDue(a.dueDate);

      if (query) {
        const matchesQuery =
          a.title.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query);
        if (!matchesQuery) return false;
      }

      if (statusFilter === 'submitted' && !isSubmitted) return false;
      if (statusFilter === 'pending' && (isSubmitted || overdue)) return false;
      if (statusFilter === 'overdue' && !overdue) return false;

      if (dueDateFilter === 'overdue' && !isPastDue(a.dueDate)) return false;
      if (dueDateFilter === 'due_soon' && !isDueWithinDays(a.dueDate, 7)) return false;
      if (dueDateFilter === 'upcoming' && isPastDue(a.dueDate)) return false;

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'due_asc') return a.dueDate.localeCompare(b.dueDate);
      if (sortBy === 'due_desc') return b.dueDate.localeCompare(a.dueDate);
      if (sortBy === 'title_asc') return a.title.localeCompare(b.title);
      // sortBy === 'status' (Pending/Overdue first, Submitted last)
      const aSub = Boolean(submissions[a.id]?.[student.id]?.submitted);
      const bSub = Boolean(submissions[b.id]?.[student.id]?.submitted);
      if (aSub === bSub) return a.dueDate.localeCompare(b.dueDate);
      return aSub ? 1 : -1;
    });
  }, [studentAssignments, submissions, student.id, searchQuery, statusFilter, dueDateFilter, sortBy]);

  const getProfessorName = (adminId: string) => {
    return allUsers.find((u) => u.id === adminId)?.name ?? 'Professor';
  };

  return (
    <div className="space-y-6">
      {/* Overview & Progress Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              Welcome back, {student.name}
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Track your assigned coursework, open Drive submission folders, and confirm completed work.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 px-4 py-2.5 text-center dark:bg-indigo-950/60">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
                Overall Progress
              </p>
              <p className="text-lg font-bold text-indigo-700 dark:text-indigo-200">
                {submittedCount} of {studentAssignments.length} submitted
              </p>
            </div>
            {overdueCount > 0 && (
              <div className="rounded-xl bg-rose-50 px-4 py-2.5 text-center dark:bg-rose-950/50">
                <p className="text-xs font-medium text-rose-600 dark:text-rose-300">
                  Overdue
                </p>
                <p className="text-lg font-bold text-rose-700 dark:text-rose-200">
                  {overdueCount}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5">
          <ProgressBar
            completed={submittedCount}
            total={studentAssignments.length}
            label={`${submittedCount} of ${studentAssignments.length} assignments submitted`}
          />
        </div>
      </section>

      {/* Search, Filter & Sort Controls */}
      <section
        aria-label="Filter and sort assignments"
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assignments by title or description..."
            aria-label="Search assignments"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:bg-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Filter className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Filters:</span>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            aria-label="Filter by status"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="submitted">Submitted</option>
            <option value="overdue">Overdue</option>
          </select>

          <select
            value={dueDateFilter}
            onChange={(e) => setDueDateFilter(e.target.value as DueDateFilter)}
            aria-label="Filter by due date"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Due Dates</option>
            <option value="due_soon">Due Within 7 Days</option>
            <option value="upcoming">Upcoming</option>
            <option value="overdue">Past Due</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort assignments"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="due_asc">Due Date (Earliest)</option>
            <option value="due_desc">Due Date (Latest)</option>
            <option value="title_asc">Title (A–Z)</option>
            <option value="status">Status (Pending First)</option>
          </select>
        </div>
      </section>

      {/* Assignment List */}
      {studentAssignments.length === 0 ? (
        <EmptyState
          title="No assignments assigned yet"
          description="You don't have any assignments assigned to your account right now. Check back later."
        />
      ) : filteredAndSorted.length === 0 ? (
        <EmptyState
          title="No matching assignments"
          description="Try clearing your search query or adjusting the status and due date filters."
          action={
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setDueDateFilter('all');
              }}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Clear Filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredAndSorted.map((assignment) => (
            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              submission={submissions[assignment.id]?.[student.id]}
              professorName={getProfessorName(assignment.createdBy)}
              onRequestSubmit={setPendingSubmitAssignment}
            />
          ))}
        </div>
      )}

      <TwoStepSubmitModal
        assignment={pendingSubmitAssignment}
        onConfirm={(assignmentId) => {
          onSubmitAssignment(assignmentId, student.id);
          setPendingSubmitAssignment(null);
        }}
        onClose={() => setPendingSubmitAssignment(null)}
      />
    </div>
  );
}
