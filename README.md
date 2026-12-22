# Joineazy — Student, Group & Assignment Management (Round 2)

A polished, responsive **Student, Group & Assignment Management** web application built with **React**, **TypeScript**, and **Tailwind CSS v4** inside `/frontend`.

---

## Demo Login Details (Both Roles)

All seeded accounts use the password **`password123`** (and one-click autofill pills are also available on the Sign In screen):

| Role | Name | Email | Password | Notes |
| --- | --- | --- | --- | --- |
| **Professor** | Dr. Ananya Sharma | `ananya.sharma@joineazy.edu` | `password123` | Teaches `CS301` & `CS305` |
| **Professor** | Prof. Vikram Mehta | `vikram.mehta@joineazy.edu` | `password123` | Teaches `SE402` |
| **Student** | Aarav Patel | `aarav.patel@student.joineazy.edu` | `password123` | Group Leader (`Team Alpha` in `CS301`) |
| **Student** | Diya Nair | `diya.nair@student.joineazy.edu` | `password123` | Group Member (`Team Alpha` in `CS301`), Leader (`Cloud Ninjas` in `SE402`) |
| **Student** | Kabir Verma | `kabir.verma@student.joineazy.edu` | `password123` | Not in any group in `CS301` (ideal for testing Create/Join Group) |

You can also **Register** a brand-new account as either **Student** or **Professor** directly from the Auth screen.

---

## Setup Steps

1. **Navigate to the `/frontend` directory**:
   ```bash
   cd frontend
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Start the development server**:
   ```bash
   npm run dev
   ```
4. **Run tests**:
   ```bash
   npm test
   ```
5. **Build for production**:
   ```bash
   npm run build
   ```

---

## Component Structure Diagram

```text
frontend/src/
├── App.tsx                                # JWT session guard, role routing, Toast & state persistence
├── components/
│   ├── auth/
│   │   └── AuthScreen.tsx                 # Login & Register forms with validation + demo autofill
│   ├── common/
│   │   ├── ConfirmDialog.tsx              # Accessible confirmation dialog (Escape / backdrop)
│   │   ├── CourseCard.tsx                 # Reusable course card for Professor & Student dashboards
│   │   ├── EmptyState.tsx                 # Contextual empty states
│   │   ├── ErrorBanner.tsx                # Recoverable storage error alert
│   │   ├── Header.tsx                     # Role badge, theme toggle, reset demo data, logout
│   │   ├── LoadingState.tsx               # Skeleton loader
│   │   ├── ProgressBar.tsx                # Animated completion progress bar
│   │   └── ToastContainer.tsx             # Toast notifications (success, error, info)
│   ├── admin/ (Professor Flow)
│   │   ├── ProfessorDashboard.tsx         # Course cards -> Course Assignments page + New Course modal
│   │   ├── AdminAssignmentCard.tsx        # Individual/Group tracking bar + drill-down list
│   │   └── AssignmentFormModal.tsx        # Create/Edit assignment (date+time deadline, OneDrive, type)
│   └── student/ (Student Flow)
│       ├── StudentDashboard.tsx           # Enrolled courses -> Assignments + Course Group bar
│       ├── AssignmentCard.tsx             # Individual & Group submission rules + overdue highlights
│       ├── GroupModal.tsx                 # Create group (become leader) or join existing group
│       └── TwoStepSubmitModal.tsx         # Two-step acknowledgement ("Yes, I have submitted" -> Confirm)
├── data/seedData.ts                       # Seeded users, courses, groups, assignments & submissions
├── types/index.ts                         # TypeScript domain models
└── utils/
    ├── auth.ts                            # Simulated JWT creation, verification & logout clearing
    ├── dateUtils.ts                       # Date+time formatting, overdue checks & relative labels
    └── storage.ts                         # localStorage persistence & error recovery
```

---

## Key Design Choices

1. **JWT-Style Session Guard**: `utils/auth.ts` generates and validates a base64url-encoded `header.payload.signature` token in `localStorage`. Protected dashboard and course views require a valid token; logging out immediately clears it.
2. **Course-Centric Navigation**: Both Professors and Students land on a clean Course Cards dashboard and drill into a specific course's Assignments page, keeping workflows focused and clutter-free.
3. **Separate Individual vs. Group Submission Maps**: Storing `individualSubmissions[assignmentId][studentId]` separately from `groupSubmissions[assignmentId][groupId]` makes group-leader acknowledgements automatically propagate `"Acknowledged by [Leader] on [date and time]"` to every group member without data duplication.
4. **Accessible, Responsive UI with Polish**: Built with Tailwind CSS v4 (light & dark themes), toast feedback on every mutation, overdue deadline highlighting, and keyboard-accessible modals.
