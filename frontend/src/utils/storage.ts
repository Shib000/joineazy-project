import {
  INITIAL_ASSIGNMENTS,
  INITIAL_COURSES,
  INITIAL_GROUPS,
  INITIAL_GROUP_SUBMISSIONS,
  INITIAL_INDIVIDUAL_SUBMISSIONS,
  INITIAL_USERS,
} from '../data/seedData';
import { AppState } from '../types';

const STORAGE_KEY = 'joineazy_round2_state_v1';
const THEME_STORAGE_KEY = 'joineazy_theme_v1';

export function getInitialAppState(): AppState {
  return {
    users: INITIAL_USERS,
    courses: INITIAL_COURSES,
    groups: INITIAL_GROUPS,
    assignments: INITIAL_ASSIGNMENTS,
    individualSubmissions: INITIAL_INDIVIDUAL_SUBMISSIONS,
    groupSubmissions: INITIAL_GROUP_SUBMISSIONS,
  };
}

export function loadAppState(): { state: AppState; error: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialAppState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return { state: initial, error: null };
    }

    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      !Array.isArray(parsed.users) ||
      !Array.isArray(parsed.courses) ||
      !Array.isArray(parsed.groups) ||
      !Array.isArray(parsed.assignments) ||
      typeof parsed.individualSubmissions !== 'object' ||
      parsed.individualSubmissions === null ||
      typeof parsed.groupSubmissions !== 'object' ||
      parsed.groupSubmissions === null
    ) {
      throw new Error('Stored dashboard data is corrupted.');
    }

    return {
      state: {
        users: parsed.users,
        courses: parsed.courses,
        groups: parsed.groups,
        assignments: parsed.assignments,
        individualSubmissions: parsed.individualSubmissions,
        groupSubmissions: parsed.groupSubmissions,
      },
      error: null,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to load data from localStorage.';
    return {
      state: getInitialAppState(),
      error: `${message} Loaded default seeded data instead.`,
    };
  }
}

export function saveAppState(state: AppState): string | null {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch (err) {
    return err instanceof Error
      ? err.message
      : 'Failed to save changes to localStorage.';
  }
}

export function resetAppState(): AppState {
  const initial = getInitialAppState();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  } catch {
    // Ignore storage errors
  }
  return initial;
}

export function loadThemePreference(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Ignore
  }
  return 'light';
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore
  }
}
