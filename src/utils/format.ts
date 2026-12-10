import type { Student } from '../types';

export const fullName = (s: Pick<Student, 'firstName' | 'middleName' | 'lastName'>) =>
  `${s.lastName}, ${s.firstName}${s.middleName ? ` ${s.middleName.charAt(0)}.` : ''}`;

export const initials = (name: string) =>
  name
    .split(/[\s,]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

export function formatDate(d?: Date | null, withTime = false): string {
  if (!d) return '—';
  return d.toLocaleDateString('en-PH', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...(withTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  });
}

export function timeAgo(d?: Date | null): string {
  if (!d) return 'just now';
  const secs = Math.round((Date.now() - d.getTime()) / 1000);
  if (secs < 60) return 'just now';
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days} day${days > 1 ? 's' : ''} ago`;
  return formatDate(d);
}

export function computeAge(birthdate: string): number | null {
  const d = new Date(birthdate);
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

export const yearLabel = (y: number) => ['1st', '2nd', '3rd', '4th'][y - 1] + ' Year';

/** Build a CSV file from the student list and trigger a download. */
export function exportStudentsCsv(students: Student[]): void {
  const header = ['Student No', 'Last Name', 'First Name', 'Middle Name', 'Email', 'Phone', 'Sex', 'Program', 'Year', 'Section', 'Status'];
  const rows = students.map((s) => [
    s.studentNo, s.lastName, s.firstName, s.middleName, s.email, s.phone, s.sex, s.program, s.yearLevel, s.section, s.status,
  ]);
  const csv = [header, ...rows]
    .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\r\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `students-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
