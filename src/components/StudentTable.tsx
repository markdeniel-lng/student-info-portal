import { Link } from 'react-router-dom';
import type { Student } from '../types';
import { fullName, yearLabel } from '../utils/format';
import Avatar from './Avatar';
import Badge from './Badge';

interface StudentTableProps {
  students: Student[];
  onDelete: (student: Student) => void;
  sortKey: SortKey;
  sortDir: 'asc' | 'desc';
  onSort: (key: SortKey) => void;
}

export type SortKey = 'lastName' | 'studentNo' | 'program' | 'yearLevel';

/** Student list. Shows as a table on desktop and as stacked cards on small screens (via CSS). */
export default function StudentTable({ students, onDelete, sortKey, sortDir, onSort }: StudentTableProps) {
  const header = (key: SortKey, label: string) => (
    <th scope="col" aria-sort={sortKey === key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button className="th-sort" onClick={() => onSort(key)}>
        {label}
        <span aria-hidden="true">{sortKey === key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ' ↕'}</span>
      </button>
    </th>
  );

  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption className="sr-only">List of students</caption>
        <thead>
          <tr>
            {header('lastName', 'Name')}
            {header('studentNo', 'Student No.')}
            {header('program', 'Program')}
            {header('yearLevel', 'Year & Section')}
            <th scope="col">Status</th>
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id}>
              <td data-label="Name">
                <div className="cell-person">
                  <Avatar name={`${s.firstName} ${s.lastName}`} size={34} />
                  <div>
                    <Link to={`/students/${s.id}`} className="cell-person__name">
                      {fullName(s)}
                    </Link>
                    <small>{s.email}</small>
                  </div>
                </div>
              </td>
              <td data-label="Student No." className="mono">
                {s.studentNo}
              </td>
              <td data-label="Program">{s.program}</td>
              <td data-label="Year & Section">
                {yearLabel(s.yearLevel)} – {s.section}
              </td>
              <td data-label="Status">
                <Badge tone={s.status}>{s.status}</Badge>
              </td>
              <td className="cell-actions">
                <Link to={`/students/${s.id}`} className="btn btn--ghost btn--sm">
                  View
                </Link>
                <Link to={`/students/${s.id}/edit`} className="btn btn--secondary btn--sm">
                  Edit
                </Link>
                <button className="btn btn--danger btn--sm" onClick={() => onDelete(s)} aria-label={`Delete ${fullName(s)}`}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
