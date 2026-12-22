import {
  Assignment,
  Course,
  Group,
  GroupSubmissionsMap,
  IndividualSubmissionsMap,
  User,
} from '../types';

function offsetDateTime(offsetDays: number, time = '23:59'): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T${time}`;
}

function offsetISO(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}

export const INITIAL_USERS: User[] = [
  // 2 Professors
  {
    id: 'prof-1',
    name: 'Dr. Ananya Sharma',
    email: 'ananya.sharma@joineazy.edu',
    password: 'password123',
    role: 'professor',
    avatarInitials: 'AS',
    department: 'Computer Science',
  },
  {
    id: 'prof-2',
    name: 'Prof. Vikram Mehta',
    email: 'vikram.mehta@joineazy.edu',
    password: 'password123',
    role: 'professor',
    avatarInitials: 'VM',
    department: 'Software Engineering',
  },
  // 5 Students
  {
    id: 'student-1',
    name: 'Aarav Patel',
    email: 'aarav.patel@student.joineazy.edu',
    password: 'password123',
    role: 'student',
    avatarInitials: 'AP',
    department: 'B.Tech CSE',
  },
  {
    id: 'student-2',
    name: 'Diya Nair',
    email: 'diya.nair@student.joineazy.edu',
    password: 'password123',
    role: 'student',
    avatarInitials: 'DN',
    department: 'B.Tech CSE',
  },
  {
    id: 'student-3',
    name: 'Rohan Kulkarni',
    email: 'rohan.kulkarni@student.joineazy.edu',
    password: 'password123',
    role: 'student',
    avatarInitials: 'RK',
    department: 'B.Tech IT',
  },
  {
    id: 'student-4',
    name: 'Sneha Reddy',
    email: 'sneha.reddy@student.joineazy.edu',
    password: 'password123',
    role: 'student',
    avatarInitials: 'SR',
    department: 'B.Tech CSE',
  },
  {
    id: 'student-5',
    name: 'Kabir Verma',
    email: 'kabir.verma@student.joineazy.edu',
    password: 'password123',
    role: 'student',
    avatarInitials: 'KV',
    department: 'B.Tech IT',
  },
];

export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-1',
    code: 'CS301',
    title: 'Modern Frontend Engineering',
    semester: 'Fall 2026',
    description:
      'Component architecture, TypeScript patterns, state management, and accessible UI design with React & Tailwind.',
    professorId: 'prof-1',
    enrolledStudentIds: ['student-1', 'student-2', 'student-3', 'student-4', 'student-5'],
    accentColor: 'indigo',
  },
  {
    id: 'course-2',
    code: 'CS305',
    title: 'Web Accessibility & Design Systems',
    semester: 'Fall 2026',
    description:
      'WCAG 2.2 compliance, keyboard navigation, ARIA patterns, and scalable token-driven design systems.',
    professorId: 'prof-1',
    enrolledStudentIds: ['student-1', 'student-2', 'student-3', 'student-4'],
    accentColor: 'emerald',
  },
  {
    id: 'course-3',
    code: 'SE402',
    title: 'Distributed Systems & Architecture',
    semester: 'Fall 2026',
    description:
      'Caching strategies, API gateways, fault tolerance, and collaborative system design projects.',
    professorId: 'prof-2',
    enrolledStudentIds: ['student-1', 'student-2', 'student-3', 'student-4', 'student-5'],
    accentColor: 'sky',
  },
];

export const INITIAL_GROUPS: Group[] = [
  {
    id: 'grp-1',
    courseId: 'course-1',
    name: 'Team Alpha',
    leaderId: 'student-1', // Aarav is leader
    memberIds: ['student-1', 'student-2'],
    createdAt: offsetISO(-6),
  },
  {
    id: 'grp-2',
    courseId: 'course-1',
    name: 'CodeCrafters',
    leaderId: 'student-3', // Rohan is leader
    memberIds: ['student-3', 'student-4'],
    createdAt: offsetISO(-5),
  },
  {
    id: 'grp-3',
    courseId: 'course-3',
    name: 'Cloud Ninjas',
    leaderId: 'student-2',
    memberIds: ['student-2', 'student-1', 'student-5'],
    createdAt: offsetISO(-4),
  },
];

export const INITIAL_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asg-1',
    courseId: 'course-1',
    title: 'React Component Architecture & Hooks',
    description:
      'Build a modular dashboard using custom React hooks and Tailwind CSS. Upload your project archive to the shared OneDrive folder.',
    deadline: offsetDateTime(3, '23:59'),
    oneDriveLink: 'https://onedrive.live.com/?id=react-architecture-lab',
    submissionType: 'individual',
    createdBy: 'prof-1',
    createdAt: offsetISO(-7),
  },
  {
    id: 'asg-2',
    courseId: 'course-1',
    title: 'Collaborative Design System Sprint',
    description:
      'Work in your course group to build a reusable component kit (modals, toasts, badges). Only the group leader should acknowledge once uploaded to OneDrive.',
    deadline: offsetDateTime(5, '18:00'),
    oneDriveLink: 'https://onedrive.live.com/?id=design-system-sprint',
    submissionType: 'group',
    createdBy: 'prof-1',
    createdAt: offsetISO(-4),
  },
  {
    id: 'asg-3',
    courseId: 'course-1',
    title: 'State Persistence & Error Handling Lab',
    description:
      'Implement localStorage persistence with graceful error and loading states. Submit your walkthrough PDF via OneDrive.',
    deadline: offsetDateTime(-2, '17:00'),
    oneDriveLink: 'https://onedrive.live.com/?id=state-persistence-lab',
    submissionType: 'individual',
    createdBy: 'prof-1',
    createdAt: offsetISO(-10),
  },
  {
    id: 'asg-4',
    courseId: 'course-2',
    title: 'WCAG 2.2 Accessibility Audit Report',
    description:
      'Audit an existing web application for keyboard navigation, ARIA roles, and color contrast. Upload your findings report to OneDrive.',
    deadline: offsetDateTime(6, '23:59'),
    oneDriveLink: 'https://onedrive.live.com/?id=wcag-audit-report',
    submissionType: 'individual',
    createdBy: 'prof-1',
    createdAt: offsetISO(-3),
  },
  {
    id: 'asg-5',
    courseId: 'course-3',
    title: 'API Gateway & Caching Architecture',
    description:
      'As a group, design an API gateway with Redis caching and rate limiting. Upload the architecture diagram and trade-off doc to OneDrive.',
    deadline: offsetDateTime(4, '20:00'),
    oneDriveLink: 'https://onedrive.live.com/?id=api-gateway-group',
    submissionType: 'group',
    createdBy: 'prof-2',
    createdAt: offsetISO(-5),
  },
  {
    id: 'asg-6',
    courseId: 'course-3',
    title: 'Consensus Protocols Case Study',
    description:
      'Write a concise individual comparison of Raft vs Paxos fault-tolerance guarantees and upload to OneDrive.',
    deadline: offsetDateTime(9, '23:59'),
    oneDriveLink: 'https://onedrive.live.com/?id=consensus-case-study',
    submissionType: 'individual',
    createdBy: 'prof-2',
    createdAt: offsetISO(-2),
  },
];

export const INITIAL_INDIVIDUAL_SUBMISSIONS: IndividualSubmissionsMap = {
  'asg-1': {
    'student-1': {
      submitted: true,
      submittedAt: offsetISO(-1),
      acknowledgedById: 'student-1',
      acknowledgedByName: 'Aarav Patel',
    },
    'student-2': {
      submitted: true,
      submittedAt: offsetISO(-2),
      acknowledgedById: 'student-2',
      acknowledgedByName: 'Diya Nair',
    },
  },
  'asg-3': {
    'student-1': {
      submitted: true,
      submittedAt: offsetISO(-3),
      acknowledgedById: 'student-1',
      acknowledgedByName: 'Aarav Patel',
    },
    'student-3': {
      submitted: true,
      submittedAt: offsetISO(-3),
      acknowledgedById: 'student-3',
      acknowledgedByName: 'Rohan Kulkarni',
    },
  },
  'asg-4': {
    'student-2': {
      submitted: true,
      submittedAt: offsetISO(-1),
      acknowledgedById: 'student-2',
      acknowledgedByName: 'Diya Nair',
    },
  },
};

export const INITIAL_GROUP_SUBMISSIONS: GroupSubmissionsMap = {
  'asg-5': {
    'grp-3': {
      submitted: true,
      submittedAt: offsetISO(-1),
      acknowledgedById: 'student-2',
      acknowledgedByName: 'Diya Nair',
    },
  },
};
