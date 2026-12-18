import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Assignment, DueDateFilter, SortOption, SubmissionsMap, User } from '../../types';
import { isDueWithinDays, isPastDue } from '../../utils/dateUtils';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { EmptyState } from '../common/EmptyState';
import { AdminAssignmentCard } from './AdminAssignmentCard';
import { AssignmentFormModal, AssignmentFormValues } from './AssignmentFormModal';

interface AdminDashboardProps {
  admin: User;
  assignments: Assignment[];
  submissions: SubmissionsMap;
  students: User[];
  onCreateAssignment: (values: AssignmentFormValues) => void;
  onUpdateAssignment: (id: string, values: AssignmentFormValues) => void;
  onDeleteAssignment: (id: string) => void;
}

export function AdminDashboard({
  admin,
  assignments,
  submissions,
  students,
  onCreateAssignment,
  onUpdateAssignment,
  onDeleteAssignment,
}: AdminDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [dueDateFilter, setDueDateFilter] = useState<DueDateFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('due_asc');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] = useState<Assignment | null>(null);

  // Admins see ONLY the assignments they created
  const adminAssignments = useMemo(() => {
    return assignments.filter((a) => a.createdBy === admin.id);
  }, [assignments, admin.id]);

  const overallStats = useMemo(() => {
    let totalExpected = 0;
    let totalSubmitted = 0;

    for (const asg of adminAssignments) {
      const assigned =
        asg.targetAudience === 'all'
          ? students
          : students.filter((s) => asg.assignedStudentIds.includes(s.id));
      totalExpected += assigned.length;
      totalSubmitted += assigned.filter(
        (s) => submissions[asg.id]?.[s.id]?.submitted
      ).length;
    }

    const rate = totalExpected > 0 ? Math.round((totalSubmitted / totalExpected) * 100) : 0;
    return { totalExpected, totalSubmitted, rate };
  }, [adminAssignments, students, submissions]);

  const filteredAndSorted = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = adminAssignments.filter((a) => {
      if (query) {
        const matches =
          a.title.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query);
        if (!matches) return false;
      }
      if (dueDateFilter === 'overdue' && !isPastDue(a.dueDate)) return false;
      if (dueDateFilter === 'due_soon' && !isDueWithinDays(a.dueDate, 7)) return false;
      if (dueDateFilter === 'upcoming' && isPastDue(a.dueDate)) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'due_asc') return a.dueDate.localeCompare(b.dueDate);
      if (sortBy === 'due_desc') return b.dueDate.localeCompare(a.dueDate);
      return a.title.localeCompare(b.title);
    });
  }, [adminAssignments, searchQuery, dueDateFilter, sortBy]);

  const handleOpenCreate = () => {
    setEditingAssignment(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setIsFormOpen(true);
  };

  const handleSaveForm = (values: AssignmentFormValues) => {
    if (editingAssignment) {
      onUpdateAssignment(editingAssignment.id, values);
    } else {
      onCreateAssignment(values);
    }
    setIsFormOpen(false);
    setEditingAssignment(null);
  };

  return (
    <div className="space-y-6">
      {/* Admin Overview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
              {admin.name} — Course Dashboard
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Create and manage your assignments, assign students, and monitor class completion rates.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Create Assignment
          </button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Your Assignments
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {adminAssignments.length}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Submissions Received
            </p>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {overallStats.totalSubmitted} / {overallStats.totalExpected}
            </p>
          </div>
          <div className="col-span-2 rounded-xl bg-indigo-50 p-3.5 sm:col-span-1 dark:bg-indigo-950/50">
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
              Avg. Completion Rate
            </p>
            <p className="mt-1 text-xl font-bold text-indigo-700 dark:text-indigo-200">
              {overallStats.rate}%
            </p>
          </div>
        </div>
      </section>

      {/* Search, Filter & Sort */}
      <section
        aria-label="Filter and sort created assignments"
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your assignments..."
            aria-label="Search created assignments"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
          </select>
        </div>
      </section>

      {/* Created Assignments List */}
      {adminAssignments.length === 0 ? (
        <EmptyState
          title="No assignments created yet"
          description="Create your first assignment to distribute coursework and track student submissions."
          action={
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Create Assignment
            </button>
          }
        />
      ) : filteredAndSorted.length === 0 ? (
        <EmptyState
          title="No matching assignments"
          description="Try adjusting your search query or due date filter."
          action={
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDueDateFilter('all');
              }}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Clear Filters
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredAndSorted.map((assignment) => (
            <AdminAssignmentCard
              key={assignment.id}
              assignment={assignment}
              students={students}
              assignmentSubmissions={submissions[assignment.id] ?? {}}
              onEdit={handleOpenEdit}
              onDelete={setDeletingAssignment}
            />
          ))}
        </div>
      )}

      <AssignmentFormModal
        isOpen={isFormOpen}
        editingAssignment={editingAssignment}
        students={students}
        onSave={handleSaveForm}
        onClose={() => {
          setIsFormOpen(false);
          setEditingAssignment(null);
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingAssignment)}
        title="Delete Assignment"
        description={
          deletingAssignment
            ? `Are you sure you want to delete "${deletingAssignment.title}"? This will also remove all associated student submission records.`
            : ''
        }
        confirmLabel="Delete Assignment"
        variant="danger"
        onConfirm={() => {
          if (deletingAssignment) {
            onDeleteAssignment(deletingAssignment.id);
            setDeletingAssignment(null);
          }
        }}
        onCancel={() => setDeletingAssignment(null)}
      />
    </div>
  );
}
