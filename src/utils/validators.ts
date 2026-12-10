// Pure validation helpers. Each returns an error message, or '' when the value is valid.
import type { AnnouncementInput, FormErrors, StudentInput } from '../types';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const STUDENT_NO_RE = /^\d{4}-\d{5}$/; // 2024-00123
export const PH_MOBILE_RE = /^09\d{9}$/; // 09XXXXXXXXX
const NAME_RE = /^[A-Za-zÀ-ÿñÑ.' -]+$/;

export const required = (v: string, label: string) => (v.trim() ? '' : `${label} is required.`);

export function validateEmail(v: string): string {
  if (!v.trim()) return 'Email is required.';
  return EMAIL_RE.test(v.trim()) ? '' : 'Enter a valid email address.';
}

export function validatePassword(v: string): string {
  if (!v) return 'Password is required.';
  if (v.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Za-z]/.test(v) || !/\d/.test(v)) return 'Password must contain letters and numbers.';
  return '';
}

export function validatePhone(v: string): string {
  if (!v.trim()) return 'Mobile number is required.';
  return PH_MOBILE_RE.test(v.trim()) ? '' : 'Use the format 09XXXXXXXXX (11 digits).';
}

export function validateName(v: string, label: string, optional = false): string {
  if (!v.trim()) return optional ? '' : `${label} is required.`;
  if (v.trim().length < 2) return `${label} must be at least 2 characters.`;
  return NAME_RE.test(v.trim()) ? '' : `${label} may only contain letters, spaces, periods and hyphens.`;
}

export function validateBirthdate(v: string): string {
  if (!v) return 'Birthdate is required.';
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return 'Enter a valid date.';
  const age = (Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000);
  if (age < 14 || age > 80) return 'Age must be between 14 and 80 years.';
  return '';
}

export function validateStudent(s: StudentInput): FormErrors<StudentInput> {
  const errors: FormErrors<StudentInput> = {
    studentNo: !s.studentNo.trim()
      ? 'Student number is required.'
      : STUDENT_NO_RE.test(s.studentNo.trim())
        ? ''
        : 'Use the format YYYY-NNNNN (e.g. 2024-00123).',
    firstName: validateName(s.firstName, 'First name'),
    middleName: validateName(s.middleName, 'Middle name', true),
    lastName: validateName(s.lastName, 'Last name'),
    email: validateEmail(s.email),
    phone: validatePhone(s.phone),
    birthdate: validateBirthdate(s.birthdate),
    address: required(s.address, 'Address') || (s.address.trim().length < 5 ? 'Address is too short.' : ''),
    section: !s.section.trim()
      ? 'Section is required.'
      : /^[A-Za-z0-9-]{1,5}$/.test(s.section.trim())
        ? ''
        : 'Section must be 1–5 letters/numbers (e.g. A, 2B).',
  };
  return stripEmpty(errors);
}

export function validateAnnouncement(a: AnnouncementInput): FormErrors<AnnouncementInput> {
  return stripEmpty({
    title: !a.title.trim()
      ? 'Title is required.'
      : a.title.trim().length > 100
        ? 'Title must be 100 characters or less.'
        : '',
    body: !a.body.trim()
      ? 'Message is required.'
      : a.body.trim().length < 10
        ? 'Message must be at least 10 characters.'
        : '',
  });
}

/** Remove keys whose message is empty so `Object.keys(errors).length === 0` means valid. */
export function stripEmpty<T>(errors: FormErrors<T>): FormErrors<T> {
  const out: FormErrors<T> = {};
  (Object.keys(errors) as (keyof T)[]).forEach((k) => {
    if (errors[k]) out[k] = errors[k];
  });
  return out;
}

export const hasErrors = (e: object) => Object.keys(e).length > 0;
