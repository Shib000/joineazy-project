export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  department?: string;
}

export type TargetAudience = 'all' | 'selected';

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string; // ISO date string YYYY-MM-DD
  driveLink: string;
  createdBy: string; // Admin user ID
  createdAt: string; // ISO timestamp
  targetAudience: TargetAudience;
  assignedStudentIds: string[]; // Used when targetAudience === 'selected'
}

export interface SubmissionRecord {
  submitted: boolean;
  submittedAt?: string; // ISO timestamp
}

/**
 * Nested map: submissions[assignmentId][studentId] = SubmissionRecord
 */
export type SubmissionsMap = Record<string, Record<string, SubmissionRecord>>;

export type StatusFilter = 'all' | 'submitted' | 'pending' | 'overdue';
export type DueDateFilter = 'all' | 'upcoming' | 'due_soon' | 'overdue';
export type SortOption = 'due_asc' | 'due_desc' | 'title_asc' | 'status';

export interface AppState {
  assignments: Assignment[];
  submissions: SubmissionsMap;
}
