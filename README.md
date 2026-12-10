# Student Information Portal

A frontend web application for the **College of Information and Communication Technology, Sorsogon State University – Bulan Campus**. The registrar/CICT office manages student records and announcements; students sign in to view their own record, update their contact details and read announcements.

Built with **React 19 + TypeScript (TSX) + Vite**, **Firebase Authentication**, **Cloud Firestore**, and deployed on **Vercel**.

## Features

| Area | Admin | Student |
|---|---|---|
| Sign in / register / password reset | ✔ | ✔ |
| Dashboard (stats, program chart, latest announcements) | ✔ | ✔ (own record summary) |
| Student records – Create, Read, Update, Delete | ✔ | — |
| Search, filter (program/year/status), sort, paginate, export CSV | ✔ | — |
| My Record – view own record, update mobile no. & address | — | ✔ |
| Announcements – Create, Read, Update, Delete, pin, filter | ✔ (CRUD) | ✔ (read) |
| Account settings – edit display name, reset password | ✔ | ✔ |

Also: real-time updates (Firestore `onSnapshot`), form validation with inline errors, loading/empty/error states, toast notifications, confirmation dialogs, responsive layouts (desktop / tablet / phone), keyboard and screen-reader support (skip link, labelled fields, `aria-*` attributes, focus styles).

## Routes

| Path | Page | Access |
|---|---|---|
| `/login`, `/register` | Sign in, create account | Public |
| `/dashboard` | Dashboard | Signed in |
| `/announcements` | Announcements | Signed in |
| `/my-record` | Student's own record | Signed in |
| `/profile` | Account settings | Signed in |
| `/students` | Student list | Admin |
| `/students/new`, `/students/:id`, `/students/:id/edit` | Add / view / edit student | Admin |
| `*` | 404 page | — |

## Folder structure

```
src/
  components/   Reusable UI: Button, FormField, Modal, ConfirmDialog, PageHeader, StatCard,
                Badge, Avatar, SearchBar, StudentTable, StudentProfile, AnnouncementCard,
                AnnouncementForm, StatusViews (Loader/EmptyState/Alert), Layout, ProtectedRoute
  context/      AuthContext (signed-in user + role), ToastContext (notifications)
  hooks/        useFirestoreList (real-time list with loading/error), useDocumentTitle
  pages/        One file per route
  services/     firebase.ts (config), authService, studentService, announcementService
  styles/       global.css
  types/        Shared TypeScript types
  utils/        validators.ts, format.ts
firestore.rules  Firestore Security Rules
vercel.json      SPA rewrite so deep links work on Vercel
```

## Firestore data model

```
users/{uid}            email, displayName, role ('admin' | 'student'), createdAt
students/{autoId}      studentNo, firstName, middleName, lastName, email, phone, sex, birthdate,
                       address, program, yearLevel, section, status, createdAt, updatedAt
announcements/{autoId} title, body, category, pinned, authorName, createdAt, updatedAt
```

A student account is linked to a student record by **email**: the record's `email` must match the email the student registers with.

## Setup

**Requirements:** Node.js 18+ and a Firebase project.

1. **Clone and install**
   ```bash
   git clone <your-repo-url>
   cd student-info-portal
   npm install
   ```
2. **Create the Firebase project** at <https://console.firebase.google.com>
   - Add a **Web app** and copy its config.
   - **Authentication → Sign-in method →** enable **Email/Password**.
   - **Firestore Database →** create the database (production mode).
   - **Firestore → Rules →** paste the contents of `firestore.rules` and **Publish**.
3. **Environment variables** – copy `.env.example` to `.env.local` and fill in the values.
4. **Run**
   ```bash
   npm run dev
   ```
5. **Make the first admin** – register an account in the app, then in Firebase Console → Firestore → `users` → that user's document, change `role` from `student` to `admin`. Sign out and in again.
6. *(Optional)* Firestore may ask you to create an index the first time a query runs; click the link in the browser console to create it.

## Deploy to Vercel

1. Push the repository to GitHub.
2. In Vercel: **Add New → Project →** import the repo (framework preset: **Vite**).
3. Add the six `VITE_FIREBASE_*` variables under **Settings → Environment Variables**.
4. Deploy. Then in Firebase **Authentication → Settings → Authorized domains**, add your `*.vercel.app` domain.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Type-check only |

## Team

| Role | Member |
|---|---|
| Project Leader / System Analyst | _Name_ |
| Technical Writer | _Name_ |
| Frontend Developer | _Name_ |
| Frontend Developer | _Name_ |
