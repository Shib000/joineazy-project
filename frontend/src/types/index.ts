export type UserRole = 'student' | 'professor';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatarInitials: string;
  department: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  semester: string;
  description: string;
  professorId: string;
  enrolledStudentIds: string[];
  accentColor: 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky';
}

export interface Group {
  id: string;
  courseId: string;
  name: string;
  leaderId: string;
  memberIds: string[];
  createdAt: string;
}

export type SubmissionType = 'individual' | 'group';

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  description: string;
  deadline: string; // YYYY-MM-DDTHH:mm
  oneDriveLink: string;
  submissionType: SubmissionType;
  createdBy: string;
  createdAt: string;
}

export interface SubmissionRecord {
  submitted: boolean;
  submittedAt: string; // ISO timestamp
  acknowledgedById: string;
  acknowledgedByName: string;
}

/**
 * individualSubmissions[assignmentId][studentId] = SubmissionRecord
 */
export type IndividualSubmissionsMap = Record<string, Record<string, SubmissionRecord>>;

/**
 * groupSubmissions[assignmentId][groupId] = SubmissionRecord
 */
export type GroupSubmissionsMap = Record<string, Record<string, SubmissionRecord>>;

export type StatusFilter = 'all' | 'submitted' | 'pending' | 'overdue';
export type SortOption = 'deadline_asc' | 'deadline_desc' | 'title_asc';

export interface AppState {
  users: User[];
  courses: Course[];
  groups: Group[];
  assignments: Assignment[];
  individualSubmissions: IndividualSubmissionsMap;
  groupSubmissions: GroupSubmissionsMap;
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}
