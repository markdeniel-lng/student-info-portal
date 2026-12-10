// Shared TypeScript types for the Student Information Portal

export type Role = 'admin' | 'student';

/** A signed-in account, stored in the `users` collection (document id = Firebase Auth uid). */
export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
  createdAt?: Date | null;
}

export type Program = 'BSIT' | 'BSIS' | 'BSCS' | 'BTVTEd-CSS';
export type YearLevel = 1 | 2 | 3 | 4;
export type StudentStatus = 'Active' | 'Inactive' | 'Graduated';
export type Sex = 'Male' | 'Female';

/** A student record, stored in the `students` collection. */
export interface Student {
  id: string; // Firestore document id
  studentNo: string; // e.g. 2024-00123
  firstName: string;
  middleName: string;
  lastName: string;
  email: string;
  phone: string;
  sex: Sex;
  birthdate: string; // yyyy-mm-dd
  address: string;
  program: Program;
  yearLevel: YearLevel;
  section: string;
  status: StudentStatus;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

/** The editable fields of a student (no id or timestamps). */
export type StudentInput = Omit<Student, 'id' | 'createdAt' | 'updatedAt'>;

export type AnnouncementCategory = 'General' | 'Academic' | 'Event' | 'Urgent';

/** An announcement, stored in the `announcements` collection. */
export interface Announcement {
  id: string;
  title: string;
  body: string;
  category: AnnouncementCategory;
  pinned: boolean;
  authorName: string;
  createdAt?: Date | null;
  updatedAt?: Date | null;
}

export type AnnouncementInput = Omit<Announcement, 'id' | 'createdAt' | 'updatedAt'>;

/** Map of field name -> error message, used by every form. */
export type FormErrors<T> = Partial<Record<keyof T, string>>;

export const PROGRAMS: Program[] = ['BSIT', 'BSIS', 'BSCS', 'BTVTEd-CSS'];
export const YEAR_LEVELS: YearLevel[] = [1, 2, 3, 4];
export const STATUSES: StudentStatus[] = ['Active', 'Inactive', 'Graduated'];
export const CATEGORIES: AnnouncementCategory[] = ['General', 'Academic', 'Event', 'Urgent'];

export const PROGRAM_NAMES: Record<Program, string> = {
  BSIT: 'BS Information Technology',
  BSIS: 'BS Information Systems',
  BSCS: 'BS Computer Science',
  'BTVTEd-CSS': 'BTVTEd – Computer System Servicing',
};
