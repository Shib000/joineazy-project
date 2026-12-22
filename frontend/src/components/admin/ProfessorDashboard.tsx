import { useMemo, useState } from 'react';
import { ArrowLeft, Plus, Search } from 'lucide-react';
import {
  Assignment,
  Course,
  Group,
  GroupSubmissionsMap,
  IndividualSubmissionsMap,
  SortOption,
  SubmissionType,
  User,
} from '../../types';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { CourseCard } from '../common/CourseCard';
import { EmptyState } from '../common/EmptyState';
import { AdminAssignmentCard } from './AdminAssignmentCard';
import { AssignmentFormModal, AssignmentFormValues } from './AssignmentFormModal';

interface ProfessorDashboardProps {
  professor: User;
  courses: Course[];
  groups: Group[];
  assignments: Assignment[];
  users: User[];
  individualSubmissions: IndividualSubmissionsMap;
  groupSubmissions: GroupSubmissionsMap;
  selectedCourseId: string | null;
  onSelectCourse: (courseId: string | null) => void;
  onCreateAssignment: (courseId: string, values: AssignmentFormValues) => void;
  onUpdateAssignment: (id: string, values: AssignmentFormValues) => void;
  onDeleteAssignment: (id: string) => void;
  onCreateCourse: (payload: { code: string; title: string; description: string }) => void;
}

export function ProfessorDashboard({
  professor,
  courses,
  groups,
  assignments,
  users,
  individualSubmissions,
  groupSubmissions,
  selectedCourseId,
  onSelectCourse,
  onCreateAssignment,
  onUpdateAssignment,
  onDeleteAssignment,
  onCreateCourse,
}: ProfessorDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | SubmissionType>('all');
  const [sortBy, setSortBy] = useState<SortOption>('deadline_asc');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] = useState<Assignment | null>(null);

  const [isCourseFormOpen, setIsCourseFormOpen] = useState(false);
  const [newCourseCode, setNewCourseCode] = useState('');
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');

  const myCourses = useMemo(
    () => courses.filter((c) => c.professorId === professor.id),
    [courses, professor.id]
  );

  const selectedCourse = useMemo(
    () => myCourses.find((c) => c.id === selectedCourseId) ?? null,
    [myCourses, selectedCourseId]
  );

  const courseAssignments = useMemo(() => {
    if (!selectedCourse) return [];
    return assignments.filter((a) => a.courseId === selectedCourse.id);
  }, [assignments, selectedCourse]);

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = courseAssignments.filter((a) => {
      if (typeFilter !== 'all' && a.submissionType !== typeFilter) return false;
      if (q) {
        return (
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'deadline_asc') return a.deadline.localeCompare(b.deadline);
      if (sortBy === 'deadline_desc') return b.deadline.localeCompare(a.deadline);
      return a.title.localeCompare(b.title);
    });
  }, [courseAssignments, searchQuery, typeFilter, sortBy]);

  const handleSaveForm = (values: AssignmentFormValues) => {
    if (!selectedCourse) return;
    if (editingAssignment) {
      onUpdateAssignment(editingAssignment.id, values);
    } else {
      onCreateAssignment(selectedCourse.id, values);
    }
    setIsFormOpen(false);
    setEditingAssignment(null);
  };

  // Course Detail -> Assignments Page
  if (selectedCourse) {
    const enrolledStudents = users.filter(
      (u) => u.role === 'student' && selectedCourse.enrolledStudentIds.includes(u.id)
    );
    const courseGroups = groups.filter((g) => g.courseId === selectedCourse.id);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectCourse(null)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Courses
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingAssignment(null);
              setIsFormOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Create Assignment
          </button>
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
              {selectedCourse.code}
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {selectedCourse.semester} • {enrolledStudents.length} Students • {courseGroups.length} Groups
            </span>
          </div>
          <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
            {selectedCourse.title} — Assignments
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {selectedCourse.description}
          </p>
        </section>

        {/* Search, Filter & Sort */}
        <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assignments in this course..."
              aria-label="Search assignments"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | SubmissionType)}
              aria-label="Filter by submission type"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="all">All Types</option>
              <option value="individual">Individual</option>
              <option value="group">Group</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort assignments"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="deadline_asc">Deadline (Earliest)</option>
              <option value="deadline_desc">Deadline (Latest)</option>
              <option value="title_asc">Title (A–Z)</option>
            </select>
          </div>
        </section>

        {courseAssignments.length === 0 ? (
          <EmptyState
            title="No assignments in this course yet"
            description="Create your first Individual or Group assignment for this course."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingAssignment(null);
                  setIsFormOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="h-4 w-4" />
                Create Assignment
              </button>
            }
          />
        ) : filteredAssignments.length === 0 ? (
          <EmptyState
            title="No matching assignments"
            description="Try clearing your search or changing the submission type filter."
          />
        ) : (
          <div className="space-y-4">
            {filteredAssignments.map((asg) => (
              <AdminAssignmentCard
                key={asg.id}
                assignment={asg}
                enrolledStudents={enrolledStudents}
                courseGroups={courseGroups}
                individualSubmissions={individualSubmissions[asg.id] ?? {}}
                groupSubmissions={groupSubmissions[asg.id] ?? {}}
                onEdit={(a) => {
                  setEditingAssignment(a);
                  setIsFormOpen(true);
                }}
                onDelete={setDeletingAssignment}
              />
            ))}
          </div>
        )}

        <AssignmentFormModal
          isOpen={isFormOpen}
          editingAssignment={editingAssignment}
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
              ? `Are you sure you want to delete "${deletingAssignment.title}"? All submission tracking for this assignment will be removed.`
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

  // Professor Courses Dashboard
  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
            Welcome, {professor.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Select a course below to manage assignments and track student or group submissions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCourseFormOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          <Plus className="h-4 w-4" />
          New Course
        </button>
      </section>

      {myCourses.length === 0 ? (
        <EmptyState
          title="No courses assigned yet"
          description="Create a course to start publishing Individual or Group assignments."
          action={
            <button
              type="button"
              onClick={() => setIsCourseFormOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              Create Course
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {myCourses.map((course) => {
            const count = assignments.filter((a) => a.courseId === course.id).length;
            return (
              <CourseCard
                key={course.id}
                course={course}
                subtitle={`${professor.department}`}
                assignmentCount={count}
                studentCount={course.enrolledStudentIds.length}
                footerExtra="Manage Assignments"
                onSelect={(c) => onSelectCourse(c.id)}
              />
            );
          })}
        </div>
      )}

      {isCourseFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-course-title"
          onClick={() => setIsCourseFormOpen(false)}
        >
          <div
            className="animate-fade-slide w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="create-course-title"
              className="text-lg font-semibold text-slate-900 dark:text-white"
            >
              Create New Course
            </h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newCourseCode.trim() || !newCourseTitle.trim()) return;
                onCreateCourse({
                  code: newCourseCode.trim().toUpperCase(),
                  title: newCourseTitle.trim(),
                  description: newCourseDesc.trim() || 'Course assignments and project submissions.',
                });
                setNewCourseCode('');
                setNewCourseTitle('');
                setNewCourseDesc('');
                setIsCourseFormOpen(false);
              }}
              className="mt-4 space-y-3.5"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Course Code
                </label>
                <input
                  type="text"
                  required
                  value={newCourseCode}
                  onChange={(e) => setNewCourseCode(e.target.value)}
                  placeholder="e.g. CS410"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Course Title
                </label>
                <input
                  type="text"
                  required
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  placeholder="e.g. Cloud Native Architecture"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newCourseDesc}
                  onChange={(e) => setNewCourseDesc(e.target.value)}
                  placeholder="Brief course summary..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCourseFormOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-medium dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Create Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
