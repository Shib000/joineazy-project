import { useMemo, useState } from 'react';
import { ArrowLeft, Crown, Search, Users } from 'lucide-react';
import {
  Assignment,
  Course,
  Group,
  GroupSubmissionsMap,
  IndividualSubmissionsMap,
  SortOption,
  StatusFilter,
  User,
} from '../../types';
import { isPastDeadline } from '../../utils/dateUtils';
import { CourseCard } from '../common/CourseCard';
import { EmptyState } from '../common/EmptyState';
import { ProgressBar } from '../common/ProgressBar';
import { AssignmentCard } from './AssignmentCard';
import { GroupModal } from './GroupModal';
import { TwoStepSubmitModal } from './TwoStepSubmitModal';

interface StudentDashboardProps {
  student: User;
  courses: Course[];
  groups: Group[];
  assignments: Assignment[];
  users: User[];
  individualSubmissions: IndividualSubmissionsMap;
  groupSubmissions: GroupSubmissionsMap;
  selectedCourseId: string | null;
  onSelectCourse: (courseId: string | null) => void;
  onSubmitIndividual: (assignmentId: string, student: User) => void;
  onSubmitGroup: (assignmentId: string, groupId: string, leader: User) => void;
  onCreateGroup: (courseId: string, groupName: string, leader: User) => void;
  onJoinGroup: (groupId: string, student: User) => void;
}

export function StudentDashboard({
  student,
  courses,
  groups,
  assignments,
  users,
  individualSubmissions,
  groupSubmissions,
  selectedCourseId,
  onSelectCourse,
  onSubmitIndividual,
  onSubmitGroup,
  onCreateGroup,
  onJoinGroup,
}: StudentDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('deadline_asc');
  const [pendingSubmitAssignment, setPendingSubmitAssignment] = useState<Assignment | null>(null);
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);

  const enrolledCourses = useMemo(
    () => courses.filter((c) => c.enrolledStudentIds.includes(student.id)),
    [courses, student.id]
  );

  const selectedCourse = useMemo(
    () => enrolledCourses.find((c) => c.id === selectedCourseId) ?? null,
    [enrolledCourses, selectedCourseId]
  );

  const courseGroups = useMemo(() => {
    if (!selectedCourse) return [];
    return groups.filter((g) => g.courseId === selectedCourse.id);
  }, [groups, selectedCourse]);

  const studentGroup = useMemo(() => {
    return courseGroups.find((g) => g.memberIds.includes(student.id)) ?? null;
  }, [courseGroups, student.id]);

  const courseAssignments = useMemo(() => {
    if (!selectedCourse) return [];
    return assignments.filter((a) => a.courseId === selectedCourse.id);
  }, [assignments, selectedCourse]);

  const getSubmissionForAssignment = (asg: Assignment) => {
    if (asg.submissionType === 'group') {
      if (!studentGroup) return undefined;
      return groupSubmissions[asg.id]?.[studentGroup.id];
    }
    return individualSubmissions[asg.id]?.[student.id];
  };

  const getUserName = (id: string) =>
    users.find((u) => u.id === id)?.name ?? 'User';

  const submittedCount = courseAssignments.filter((a) =>
    Boolean(getSubmissionForAssignment(a)?.submitted)
  ).length;

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = courseAssignments.filter((a) => {
      const sub = getSubmissionForAssignment(a);
      const isSubmitted = Boolean(sub?.submitted);
      const overdue = !isSubmitted && isPastDeadline(a.deadline);

      if (q) {
        const matches =
          a.title.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q);
        if (!matches) return false;
      }

      if (statusFilter === 'submitted' && !isSubmitted) return false;
      if (statusFilter === 'pending' && (isSubmitted || overdue)) return false;
      if (statusFilter === 'overdue' && !overdue) return false;

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'deadline_asc') return a.deadline.localeCompare(b.deadline);
      if (sortBy === 'deadline_desc') return b.deadline.localeCompare(a.deadline);
      return a.title.localeCompare(b.title);
    });
  }, [courseAssignments, searchQuery, statusFilter, sortBy, studentGroup, individualSubmissions, groupSubmissions]);

  // Course Assignments Page
  if (selectedCourse) {
    const professorName = getUserName(selectedCourse.professorId);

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

          {!studentGroup && (
            <button
              type="button"
              onClick={() => setIsGroupModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <Users className="h-4 w-4" />
              Create or Join Group
            </button>
          )}
        </div>

        {/* Course Header & Progress */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                  {selectedCourse.code}
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {selectedCourse.semester} • {professorName}
                </span>
              </div>
              <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                {selectedCourse.title}
              </h1>
            </div>

            <div className="rounded-xl bg-indigo-50 px-4 py-2.5 text-center dark:bg-indigo-950/60">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
                Course Progress
              </p>
              <p className="text-lg font-bold text-indigo-700 dark:text-indigo-200">
                {submittedCount} of {courseAssignments.length} submitted
              </p>
            </div>
          </div>

          <div className="mt-4">
            <ProgressBar
              completed={submittedCount}
              total={courseAssignments.length}
              label={`${submittedCount} of ${courseAssignments.length} assignments acknowledged`}
            />
          </div>

          {/* Course Group Info Bar */}
          <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
            {studentGroup ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <span className="text-sm font-bold text-slate-900 dark:text-white">
                      Your Group: {studentGroup.name}
                    </span>
                    {studentGroup.leaderId === student.id && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        <Crown className="h-3 w-3" />
                        Leader
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Leader: <strong>{getUserName(studentGroup.leaderId)}</strong> • Members:{' '}
                    {studentGroup.memberIds.map(getUserName).join(', ')}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  You have not joined a group in this course yet. Join or create one for group assignments.
                </p>
                <button
                  type="button"
                  onClick={() => setIsGroupModalOpen(true)}
                  className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-900 dark:bg-slate-900 dark:text-indigo-300"
                >
                  Create / Join Group
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Search, Filter & Sort */}
        <section className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assignments..."
              aria-label="Search assignments"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
            title="No assignments posted yet"
            description="Your professor hasn't published any assignments for this course yet."
          />
        ) : filteredAssignments.length === 0 ? (
          <EmptyState
            title="No matching assignments"
            description="Try clearing your search or status filter."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredAssignments.map((asg) => (
              <AssignmentCard
                key={asg.id}
                assignment={asg}
                studentId={student.id}
                studentGroup={studentGroup}
                groupLeaderName={
                  studentGroup ? getUserName(studentGroup.leaderId) : undefined
                }
                submission={getSubmissionForAssignment(asg)}
                onRequestSubmit={setPendingSubmitAssignment}
                onOpenGroupModal={() => setIsGroupModalOpen(true)}
              />
            ))}
          </div>
        )}

        <TwoStepSubmitModal
          assignment={pendingSubmitAssignment}
          groupName={studentGroup?.name}
          onConfirm={(assignmentId) => {
            if (!pendingSubmitAssignment) return;
            if (pendingSubmitAssignment.submissionType === 'group' && studentGroup) {
              onSubmitGroup(assignmentId, studentGroup.id, student);
            } else {
              onSubmitIndividual(assignmentId, student);
            }
            setPendingSubmitAssignment(null);
          }}
          onClose={() => setPendingSubmitAssignment(null)}
        />

        <GroupModal
          isOpen={isGroupModalOpen}
          courseTitle={`${selectedCourse.code} — ${selectedCourse.title}`}
          existingGroups={courseGroups}
          allUsers={users}
          onCreateGroup={(name) => {
            onCreateGroup(selectedCourse.id, name, student);
            setIsGroupModalOpen(false);
          }}
          onJoinGroup={(groupId) => {
            onJoinGroup(groupId, student);
            setIsGroupModalOpen(false);
          }}
          onClose={() => setIsGroupModalOpen(false)}
        />
      </div>
    );
  }

  // Student Enrolled Courses Dashboard
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
          Welcome back, {student.name}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Select an enrolled course below to view assignments, manage your group, and submit coursework.
        </p>
      </section>

      {enrolledCourses.length === 0 ? (
        <EmptyState
          title="No enrolled courses"
          description="You are not enrolled in any courses for this semester yet."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {enrolledCourses.map((course) => {
            const count = assignments.filter((a) => a.courseId === course.id).length;
            const profName = getUserName(course.professorId);
            return (
              <CourseCard
                key={course.id}
                course={course}
                subtitle={profName}
                assignmentCount={count}
                studentCount={course.enrolledStudentIds.length}
                footerExtra="View Assignments"
                onSelect={(c) => onSelectCourse(c.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
