import { Assignment, SubmissionsMap, User } from '../types';

export const SEEDED_USERS: User[] = [
  // 2 Admins (Professors)
  {
    id: 'admin-1',
    name: 'Dr. Ananya Sharma',
    email: 'ananya.sharma@joineazy.edu',
    role: 'admin',
    avatarInitials: 'AS',
    department: 'Computer Science',
  },
  {
    id: 'admin-2',
    name: 'Prof. Vikram Mehta',
    email: 'vikram.mehta@joineazy.edu',
    role: 'admin',
    avatarInitials: 'VM',
    department: 'Software Engineering',
  },
  // 5 Students
  {
    id: 'student-1',
    name: 'Aarav Patel',
    email: 'aarav.patel@student.joineazy.edu',
    role: 'student',
    avatarInitials: 'AP',
    department: 'B.Tech CSE',
  },
  {
    id: 'student-2',
    name: 'Diya Nair',
    email: 'diya.nair@student.joineazy.edu',
    role: 'student',
    avatarInitials: 'DN',
    department: 'B.Tech CSE',
  },
  {
    id: 'student-3',
    name: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@student.joineazy.edu',
    role: 'student',
    avatarInitials: 'RK',
    department: 'B.Tech IT',
  },
  {
    id: 'student-4',
    name: 'Sneha Reddy',
    email: 'sneha.reddy@student.joineazy.edu',
    role: 'student',
    avatarInitials: 'SR',
    department: 'B.Tech CSE',
  },
  {
    id: 'student-5',
    name: 'Kabir Verma',
    email: 'kabir.verma@student.joineazy.edu',
    role: 'student',
    avatarInitials: 'KV',
    department: 'B.Tech IT',
  },
];

export const SEEDED_STUDENTS = SEEDED_USERS.filter((u) => u.role === 'student');
export const SEEDED_ADMINS = SEEDED_USERS.filter((u) => u.role === 'admin');

function daysFromToday(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asg-1',
    title: 'React Component Architecture & Hooks',
    description:
      'Build a modular dashboard using custom React hooks and Tailwind CSS. Upload your zipped project or repository link document to the shared Drive folder.',
    dueDate: daysFromToday(3),
    driveLink: 'https://drive.google.com/drive/folders/1react-architecture-demo',
    createdBy: 'admin-1',
    createdAt: daysFromToday(-7),
    targetAudience: 'all',
    assignedStudentIds: [],
  },
  {
    id: 'asg-2',
    title: 'REST API & State Persistence Lab',
    description:
      'Implement client-side persistence with localStorage and graceful error/loading states. Submit your walkthrough PDF and code archive via Google Drive.',
    dueDate: daysFromToday(-2), // Overdue for unsubmitted students
    driveLink: 'https://drive.google.com/drive/folders/2state-persistence-demo',
    createdBy: 'admin-1',
    createdAt: daysFromToday(-10),
    targetAudience: 'all',
    assignedStudentIds: [],
  },
  {
    id: 'asg-3',
    title: 'Accessibility (a11y) Audit Report',
    description:
      'Audit an existing web application for keyboard navigation, ARIA roles, and color contrast. Upload your findings report to the Drive folder.',
    dueDate: daysFromToday(7),
    driveLink: 'https://drive.google.com/drive/folders/3a11y-audit-demo',
    createdBy: 'admin-1',
    createdAt: daysFromToday(-3),
    targetAudience: 'selected',
    assignedStudentIds: ['student-1', 'student-2', 'student-3'],
  },
  {
    id: 'asg-4',
    title: 'System Design: Caching & Rate Limiting',
    description:
      'Draft an architecture diagram and trade-off analysis for an API gateway with Redis caching. Upload your PDF to the designated Drive folder.',
    dueDate: daysFromToday(5),
    driveLink: 'https://drive.google.com/drive/folders/4system-design-demo',
    createdBy: 'admin-2',
    createdAt: daysFromToday(-4),
    targetAudience: 'all',
    assignedStudentIds: [],
  },
  {
    id: 'asg-5',
    title: 'Unit & Integration Testing with Vitest',
    description:
      'Write comprehensive unit and component tests covering critical user flows. Upload your coverage report screenshot and test summary.',
    dueDate: daysFromToday(10),
    driveLink: 'https://drive.google.com/drive/folders/5vitest-testing-demo',
    createdBy: 'admin-2',
    createdAt: daysFromToday(-1),
    targetAudience: 'selected',
    assignedStudentIds: ['student-1', 'student-4', 'student-5'],
  },
];

export const INITIAL_SUBMISSIONS: SubmissionsMap = {
  'asg-1': {
    'student-1': { submitted: true, submittedAt: daysFromToday(-1) },
    'student-2': { submitted: true, submittedAt: daysFromToday(-2) },
    'student-4': { submitted: true, submittedAt: daysFromToday(-1) },
  },
  'asg-2': {
    'student-1': { submitted: true, submittedAt: daysFromToday(-3) },
    'student-3': { submitted: true, submittedAt: daysFromToday(-2) },
  },
  'asg-3': {
    'student-2': { submitted: true, submittedAt: daysFromToday(-1) },
  },
  'asg-4': {
    'student-1': { submitted: true, submittedAt: daysFromToday(-1) },
    'student-2': { submitted: true, submittedAt: daysFromToday(-1) },
    'student-3': { submitted: true, submittedAt: daysFromToday(-2) },
    'student-5': { submitted: true, submittedAt: daysFromToday(-1) },
  },
  'asg-5': {},
};
