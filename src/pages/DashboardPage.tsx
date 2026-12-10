import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AnnouncementCard from '../components/AnnouncementCard';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { Alert, EmptyState, Loader } from '../components/StatusViews';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFirestoreList } from '../hooks/useFirestoreList';
import { subscribeToAnnouncements } from '../services/announcementService';
import { getStudentByEmail, subscribeToStudents } from '../services/studentService';
import { PROGRAMS, type Student } from '../types';
import { yearLabel } from '../utils/format';

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function DashboardPage() {
  useDocumentTitle('Dashboard');
  const { user, isAdmin } = useAuth();
  const announcements = useFirestoreList(subscribeToAnnouncements);
  const students = useFirestoreList(subscribeToStudents, isAdmin);

  // Students see a summary of their own record
  const [myRecord, setMyRecord] = useState<Student | null | undefined>(undefined);
  useEffect(() => {
    if (isAdmin || !user) return;
    getStudentByEmail(user.email)
      .then(setMyRecord)
      .catch(() => setMyRecord(null));
  }, [isAdmin, user]);

  const stats = useMemo(() => {
    const list = students.items;
    return {
      total: list.length,
      active: list.filter((s) => s.status === 'Active').length,
      graduated: list.filter((s) => s.status === 'Graduated').length,
      byProgram: PROGRAMS.map((p) => ({ program: p, count: list.filter((s) => s.program === p).length })),
    };
  }, [students.items]);

  const maxProgram = Math.max(1, ...stats.byProgram.map((p) => p.count));

  return (
    <>
      <PageHeader title={`${greeting()}, ${user?.displayName.split(' ')[0]}!`} subtitle={new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} />

      {isAdmin ? (
        <>
          {students.error && <Alert>{students.error}</Alert>}
          <section className="stat-grid" aria-label="Summary">
            <StatCard label="Total students" value={students.loading ? '…' : stats.total} />
            <StatCard label="Active" value={students.loading ? '…' : stats.active} tone="green" />
            <StatCard label="Graduated" value={students.loading ? '…' : stats.graduated} tone="blue" />
            <StatCard label="Announcements" value={announcements.loading ? '…' : announcements.items.length} tone="gold" />
          </section>

          <section className="panel">
            <div className="panel__head">
              <h2>Students per program</h2>
              <Link to="/students" className="link">Manage students →</Link>
            </div>
            <ul className="bar-list">
              {stats.byProgram.map((p) => (
                <li key={p.program}>
                  <span className="bar-list__label">{p.program}</span>
                  <span className="bar-list__track">
                    <span className="bar-list__fill" style={{ width: `${(p.count / maxProgram) * 100}%` }} />
                  </span>
                  <span className="bar-list__value">{p.count}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <section className="panel">
          <div className="panel__head">
            <h2>My student record</h2>
            {myRecord && <Link to="/my-record" className="link">View full record →</Link>}
          </div>
          {myRecord === undefined ? (
            <Loader label="Loading your record…" />
          ) : myRecord === null ? (
            <Alert type="info">
              No student record is linked to <strong>{user?.email}</strong> yet. Please ask the CICT office to register your
              record using this email.
            </Alert>
          ) : (
            <dl className="summary-grid">
              <div><dt>Student No.</dt><dd className="mono">{myRecord.studentNo}</dd></div>
              <div><dt>Program</dt><dd>{myRecord.program}</dd></div>
              <div><dt>Year & Section</dt><dd>{yearLabel(myRecord.yearLevel)} – {myRecord.section}</dd></div>
              <div><dt>Status</dt><dd>{myRecord.status}</dd></div>
            </dl>
          )}
        </section>
      )}

      <section className="panel">
        <div className="panel__head">
          <h2>Latest announcements</h2>
          <Link to="/announcements" className="link">See all →</Link>
        </div>
        {announcements.loading ? (
          <Loader />
        ) : announcements.error ? (
          <Alert>{announcements.error}</Alert>
        ) : announcements.items.length === 0 ? (
          <EmptyState title="No announcements yet" />
        ) : (
          <div className="card-grid">
            {announcements.items.slice(0, 3).map((a) => (
              <AnnouncementCard key={a.id} item={a} compact />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
