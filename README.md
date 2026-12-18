# Joineazy — Assignment & Review Dashboard

A responsive, role-based Student Assignment & Review Dashboard built with **React**, **TypeScript**, and **Tailwind CSS**.

## Features

- **Mock Login & Role Switcher**: 2 seeded Admins (Professors) and 5 seeded Students, with a quick user switcher in the header. Each user sees only their own relevant data.
- **Student View**:
  - View assigned coursework with title, description, due date, overdue highlighting, status (`Submitted`, `Pending`, `Overdue`), and external Google Drive submission links.
  - **Two-step submission confirmation**: `Submit Assignment` → `"Yes, I have submitted"` → `Final Confirmation` dialog → status updates to `Submitted`.
  - Overall progress indicator (e.g. `"3 of 5 submitted"`) with an animated progress bar.
- **Admin (Professor) View**:
  - Create, edit, and delete assignments with external Drive links.
  - Assign each assignment to **All Students** or **Selected Students**.
  - View every assigned student's submission status (`Submitted` / `Not Submitted`) and a live class completion progress bar.
  - Strict data isolation: Admins see only the assignments they created.
- **Search, Filter, Sort & Polish**:
  - Search by title/description, filter by status or due date, and sort by due date, title, or status.
  - Dark mode toggle persisted in `localStorage`.
  - Sensible loading, empty, and error states with a "Reset Demo Data" option.
  - Keyboard-accessible modals (`Escape` to close, ARIA attributes).

---

## Setup Steps

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Start the development server**:
   ```bash
   npm run dev
   ```
3. **Run tests**:
   ```bash
   npm test
   ```
4. **Build for production**:
   ```bash
   npm run build
   ```

---

## Folder Structure

```text
src/
├── components/
│   ├── admin/
│   │   ├── AdminAssignmentCard.tsx   # Assignment card with completion bar & student status list
│   │   ├── AdminDashboard.tsx        # Admin overview, filters, CRUD orchestration
│   │   └── AssignmentFormModal.tsx   # Create/Edit assignment modal with audience selector
│   ├── auth/
│   │   └── LoginScreen.tsx           # Mock login screen with seeded Admins & Students
│   ├── common/
│   │   ├── ConfirmDialog.tsx         # Reusable accessible confirmation modal
│   │   ├── EmptyState.tsx            # Contextual empty state component
│   │   ├── ErrorBanner.tsx           # Dismissible error alert with retry action
│   │   ├── Header.tsx                # App bar, role badge, user switcher, theme toggle, reset
│   │   ├── LoadingState.tsx          # Skeleton loading indicator
│   │   └── ProgressBar.tsx           # Accessible progress bar with percentage
│   └── student/
│       ├── AssignmentCard.tsx        # Student assignment card with overdue highlighting
│       ├── StudentDashboard.tsx      # Student progress overview, filters, assignment grid
│       └── TwoStepSubmitModal.tsx    # Two-step submission confirmation flow
├── data/
│   └── seedData.ts                   # Seeded users (2 admins, 5 students) & initial assignments
├── test/
│   ├── setup.ts                      # Testing Library setup
│   └── dashboard.test.tsx            # Component & flow tests
├── types/
│   └── index.ts                      # TypeScript interfaces & filter/sort types
├── utils/
│   ├── dateUtils.ts                  # Date formatting, overdue & due-soon helpers
│   └── storage.ts                    # localStorage persistence, error handling, theme & reset
├── App.tsx                           # Root state management & role routing
├── index.css                         # Tailwind CSS v4 & custom animations
└── main.tsx                          # Application entry point
```

---

## Component Architecture

- **`App.tsx`** acts as the single source of truth for `appState` (`assignments` and `submissions`), `currentUserId`, and `theme`. All mutations flow down as callbacks (`onSubmitAssignment`, `onCreateAssignment`, `onUpdateAssignment`, `onDeleteAssignment`) and are persisted synchronously to `localStorage`.
- **Role-based Views (`StudentDashboard` & `AdminDashboard`)** compute derived views via `useMemo`:
  - `StudentDashboard` filters assignments to those targeting `'all'` or including the active `student.id`.
  - `AdminDashboard` filters assignments to those where `createdBy === admin.id`.
- **Shared Primitives (`common/`)** encapsulate reusable UI patterns (`ConfirmDialog`, `ProgressBar`, `EmptyState`, `LoadingState`, `ErrorBanner`, `Header`) so both dashboards maintain consistent styling, dark-mode support, and accessibility.

---

## Key Design Decisions

1. **Normalized `SubmissionsMap` (`submissions[assignmentId][studentId]`)**: Storing submissions separately from assignment metadata keeps assignment edits clean, avoids duplicating student arrays, and makes O(1) lookup for both student cards and admin completion bars straightforward.
2. **LocalStorage with Safe Fallback**: `storage.ts` wraps `localStorage` reads/writes in `try/catch` and validates parsed JSON shape, surfacing a recoverable `ErrorBanner` if storage is corrupted or unavailable.
3. **Two-Step Submission Modal**: Separating `"Yes, I have submitted"` (with a direct reminder link to the Drive folder) from `"Final Confirmation"` prevents accidental clicks while keeping the interaction fast and keyboard-accessible.
4. **Tailwind CSS v4 + Class-based Dark Mode**: Using `@custom-variant dark` allows instant dark/light switching independent of OS settings, while respecting the user's system preference on first visit.
