import type { ReactNode } from 'react';
import type { Student } from '../types';
import { PROGRAM_NAMES } from '../types';
import { computeAge, formatDate, fullName, yearLabel } from '../utils/format';
import Avatar from './Avatar';
import Badge from './Badge';

/** Read-only student record view, shared by the admin detail page and the student's "My Record" page. */
export default function StudentProfile({ student, actions }: { student: Student; actions?: ReactNode }) {
  const age = computeAge(student.birthdate);
  const rows: [string, ReactNode][] = [
    ['Student number', <span className="mono">{student.studentNo}</span>],
    ['Program', `${student.program} – ${PROGRAM_NAMES[student.program]}`],
    ['Year & section', `${yearLabel(student.yearLevel)} – ${student.section}`],
    ['Email', <a href={`mailto:${student.email}`}>{student.email}</a>],
    ['Mobile', <a href={`tel:${student.phone}`}>{student.phone}</a>],
    ['Sex', student.sex],
    ['Birthdate', `${formatDate(new Date(student.birthdate))}${age !== null ? ` (${age} yrs old)` : ''}`],
    ['Address', student.address],
    ['Record created', formatDate(student.createdAt, true)],
    ['Last updated', formatDate(student.updatedAt, true)],
  ];

  return (
    <section className="panel profile">
      <header className="profile__head">
        <Avatar name={`${student.firstName} ${student.lastName}`} size={72} />
        <div>
          <h2>{fullName(student)}</h2>
          <Badge tone={student.status}>{student.status}</Badge>
        </div>
        {actions && <div className="profile__actions">{actions}</div>}
      </header>
      <dl className="detail-list">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
