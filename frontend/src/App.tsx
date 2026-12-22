import { useCallback, useEffect, useState } from 'react';
import { AuthScreen } from './components/auth/AuthScreen';
import { AssignmentFormValues } from './components/admin/AssignmentFormModal';
import { ProfessorDashboard } from './components/admin/ProfessorDashboard';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { ErrorBanner } from './components/common/ErrorBanner';
import { Header } from './components/common/Header';
import { LoadingState } from './components/common/LoadingState';
import { ToastContainer, ToastItem } from './components/common/ToastContainer';
import { StudentDashboard } from './components/student/StudentDashboard';
import { AppState, Assignment, Course, Group, User, UserRole } from './types';
import {
  clearAuthToken,
  createSimulatedJWT,
  getStoredAuthPayload,
  saveAuthToken,
} from './utils/auth';
import {
  loadAppState,
  loadThemePreference,
  resetAppState,
  saveAppState,
  saveThemePreference,
} from './utils/storage';

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function App() {
  const [appState, setAppState] = useState<AppState>(() => loadAppState().state);
  const [error, setError] = useState<string | null>(() => loadAppState().error);
  const [currentUserId, setCurrentUserId] = useState<string | null>(
    () => getStoredAuthPayload()?.sub ?? null
  );
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadThemePreference());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback((type: ToastItem['type'], message: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveThemePreference(theme);
  }, [theme]);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 160);
    return () => window.clearTimeout(timer);
  }, []);

  const updateAppState = (updater: (prev: AppState) => AppState) => {
    setAppState((prev) => {
      const next = updater(prev);
      const saveError = saveAppState(next);
      if (saveError) setError(saveError);
      return next;
    });
  };

  const currentUser =
    appState.users.find((u) => u.id === currentUserId) ?? null;

  const handleLogin = (email: string, password: string): string | null => {
    const user = appState.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (!user || user.password !== password) {
      return 'Invalid email or password. Please check your credentials.';
    }

    const token = createSimulatedJWT(user);
    saveAuthToken(token);
    setSelectedCourseId(null);
    setIsLoading(true);
    setCurrentUserId(user.id);
    window.setTimeout(() => setIsLoading(false), 150);
    addToast('success', `Signed in as ${user.name}`);
    return null;
  };

  const handleRegister = (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    department: string;
  }): string | null => {
    const exists = appState.users.some(
      (u) => u.email.toLowerCase() === payload.email.toLowerCase()
    );
    if (exists) {
      return 'An account with this email already exists. Please sign in instead.';
    }

    const newUser: User = {
      id: `${payload.role === 'professor' ? 'prof' : 'student'}-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: payload.role,
      avatarInitials: getInitials(payload.name),
      department: payload.department,
    };

    updateAppState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      // Auto-enroll newly registered students in existing semester courses
      courses:
        payload.role === 'student'
          ? prev.courses.map((c) => ({
              ...c,
              enrolledStudentIds: [...c.enrolledStudentIds, newUser.id],
            }))
          : prev.courses,
    }));

    const token = createSimulatedJWT(newUser);
    saveAuthToken(token);
    setSelectedCourseId(null);
    setCurrentUserId(newUser.id);
    addToast('success', `Account created! Welcome, ${newUser.name}`);
    return null;
  };

  const handleLogout = () => {
    clearAuthToken();
    setCurrentUserId(null);
    setSelectedCourseId(null);
    addToast('info', 'You have been logged out.');
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Professor actions
  const handleCreateCourse = (payload: {
    code: string;
    title: string;
    description: string;
  }) => {
    if (!currentUser) return;
    const studentIds = appState.users
      .filter((u) => u.role === 'student')
      .map((u) => u.id);
    const colors: Course['accentColor'][] = ['indigo', 'emerald', 'sky', 'amber', 'rose'];
    const newCourse: Course = {
      id: `course-${Date.now()}`,
      code: payload.code,
      title: payload.title,
      semester: 'Fall 2026',
      description: payload.description,
      professorId: currentUser.id,
      enrolledStudentIds: studentIds,
      accentColor: colors[appState.courses.length % colors.length],
    };

    updateAppState((prev) => ({
      ...prev,
      courses: [newCourse, ...prev.courses],
    }));
    addToast('success', `Course ${newCourse.code} created.`);
  };

  const handleCreateAssignment = (courseId: string, values: AssignmentFormValues) => {
    if (!currentUser) return;
    const newAssignment: Assignment = {
      id: `asg-${Date.now()}`,
      courseId,
      title: values.title,
      description: values.description,
      deadline: values.deadline,
      oneDriveLink: values.oneDriveLink,
      submissionType: values.submissionType,
      createdBy: currentUser.id,
      createdAt: new Date().toISOString(),
    };

    updateAppState((prev) => ({
      ...prev,
      assignments: [newAssignment, ...prev.assignments],
    }));
    addToast('success', `Assignment "${newAssignment.title}" created.`);
  };

  const handleUpdateAssignment = (id: string, values: AssignmentFormValues) => {
    updateAppState((prev) => ({
      ...prev,
      assignments: prev.assignments.map((a) =>
        a.id === id
          ? {
              ...a,
              title: values.title,
              description: values.description,
              deadline: values.deadline,
              oneDriveLink: values.oneDriveLink,
              submissionType: values.submissionType,
            }
          : a
      ),
    }));
    addToast('success', 'Assignment updated.');
  };

  const handleDeleteAssignment = (id: string) => {
    updateAppState((prev) => {
      const nextInd = { ...prev.individualSubmissions };
      const nextGrp = { ...prev.groupSubmissions };
      delete nextInd[id];
      delete nextGrp[id];
      return {
        ...prev,
        assignments: prev.assignments.filter((a) => a.id !== id),
        individualSubmissions: nextInd,
        groupSubmissions: nextGrp,
      };
    });
    addToast('info', 'Assignment deleted.');
  };

  // Student actions
  const handleSubmitIndividual = (assignmentId: string, student: User) => {
    updateAppState((prev) => ({
      ...prev,
      individualSubmissions: {
        ...prev.individualSubmissions,
        [assignmentId]: {
          ...(prev.individualSubmissions[assignmentId] ?? {}),
          [student.id]: {
            submitted: true,
            submittedAt: new Date().toISOString(),
            acknowledgedById: student.id,
            acknowledgedByName: student.name,
          },
        },
      },
    }));
    addToast('success', 'Assignment submission acknowledged!');
  };

  const handleSubmitGroup = (assignmentId: string, groupId: string, leader: User) => {
    updateAppState((prev) => ({
      ...prev,
      groupSubmissions: {
        ...prev.groupSubmissions,
        [assignmentId]: {
          ...(prev.groupSubmissions[assignmentId] ?? {}),
          [groupId]: {
            submitted: true,
            submittedAt: new Date().toISOString(),
            acknowledgedById: leader.id,
            acknowledgedByName: leader.name,
          },
        },
      },
    }));
    addToast('success', 'Group submission acknowledged for all members!');
  };

  const handleCreateGroup = (courseId: string, groupName: string, leader: User) => {
    const newGroup: Group = {
      id: `grp-${Date.now()}`,
      courseId,
      name: groupName,
      leaderId: leader.id,
      memberIds: [leader.id],
      createdAt: new Date().toISOString(),
    };
    updateAppState((prev) => ({
      ...prev,
      groups: [...prev.groups, newGroup],
    }));
    addToast('success', `Group "${groupName}" created! You are the leader.`);
  };

  const handleJoinGroup = (groupId: string, student: User) => {
    updateAppState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId && !g.memberIds.includes(student.id)
          ? { ...g, memberIds: [...g.memberIds, student.id] }
          : g
      ),
    }));
    addToast('success', 'Joined group successfully!');
  };

  const handleResetDemoData = () => {
    const fresh = resetAppState();
    setAppState(fresh);
    setError(null);
    setIsResetDialogOpen(false);
    addToast('info', 'Demo data restored to initial state.');
  };

  // Protected route guard: if no valid session, render AuthScreen
  if (!currentUser) {
    return (
      <>
        <AuthScreen
          users={appState.users}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header
        currentUser={currentUser}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onLogout={handleLogout}
        onResetDemoData={() => setIsResetDialogOpen(true)}
        onGoHome={() => setSelectedCourseId(null)}
      />

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {error && (
          <ErrorBanner
            message={error}
            onDismiss={() => setError(null)}
            onRetry={() => {
              const { state, error: loadErr } = loadAppState();
              setAppState(state);
              setError(loadErr);
            }}
          />
        )}

        {isLoading ? (
          <LoadingState
            label={`Loading ${currentUser.role === 'professor' ? 'Professor' : 'Student'} dashboard...`}
          />
        ) : currentUser.role === 'professor' ? (
          <ProfessorDashboard
            professor={currentUser}
            courses={appState.courses}
            groups={appState.groups}
            assignments={appState.assignments}
            users={appState.users}
            individualSubmissions={appState.individualSubmissions}
            groupSubmissions={appState.groupSubmissions}
            selectedCourseId={selectedCourseId}
            onSelectCourse={setSelectedCourseId}
            onCreateAssignment={handleCreateAssignment}
            onUpdateAssignment={handleUpdateAssignment}
            onDeleteAssignment={handleDeleteAssignment}
            onCreateCourse={handleCreateCourse}
          />
        ) : (
          <StudentDashboard
            student={currentUser}
            courses={appState.courses}
            groups={appState.groups}
            assignments={appState.assignments}
            users={appState.users}
            individualSubmissions={appState.individualSubmissions}
            groupSubmissions={appState.groupSubmissions}
            selectedCourseId={selectedCourseId}
            onSelectCourse={setSelectedCourseId}
            onSubmitIndividual={handleSubmitIndividual}
            onSubmitGroup={handleSubmitGroup}
            onCreateGroup={handleCreateGroup}
            onJoinGroup={handleJoinGroup}
          />
        )}
      </main>

      <ConfirmDialog
        isOpen={isResetDialogOpen}
        title="Reset Demo Data"
        description="This will restore all users, courses, groups, assignments, and submissions back to the initial seeded state."
        confirmLabel="Reset Data"
        variant="danger"
        onConfirm={handleResetDemoData}
        onCancel={() => setIsResetDialogOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
