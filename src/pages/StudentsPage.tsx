import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import PageHeader from '../components/PageHeader';
import SearchBar from '../components/SearchBar';
import StudentTable, { type SortKey } from '../components/StudentTable';
import { Alert, EmptyState, Loader } from '../components/StatusViews';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFirestoreList } from '../hooks/useFirestoreList';
import { deleteStudent, subscribeToStudents } from '../services/studentService';
import { PROGRAMS, STATUSES, YEAR_LEVELS, type Student } from '../types';
import { exportStudentsCsv, fullName, yearLabel } from '../utils/format';

const PAGE_SIZE = 10;

export default function StudentsPage() {
  useDocumentTitle('Students');
  const { showToast } = useToast();
  const { items, loading, error } = useFirestoreList(subscribeToStudents);

  const [search, setSearch] = useState('');
  const [program, setProgram] = useState('');
  const [year, setYear] = useState('');
  const [status, setStatus] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('lastName');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState<Student | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Filter + search + sort are derived from state, recalculated only when inputs change.
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter(
      (s) =>
        (!q ||
          `${s.firstName} ${s.middleName} ${s.lastName}`.toLowerCase().includes(q) ||
          s.studentNo.includes(q) ||
          s.email.includes(q)) &&
        (!program || s.program === program) &&
        (!year || s.yearLevel === Number(year)) &&
        (!status || s.status === status),
    );
    return list.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [items, search, program, year, status, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const hasFilters = Boolean(search || program || year || status);

  const resetFilters = () => {
    setSearch('');
    setProgram('');
    setYear('');
    setStatus('');
    setPage(1);
  };

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteStudent(toDelete.id);
      showToast(`${fullName(toDelete)} was deleted.`);
      setToDelete(null);
    } catch {
      showToast('Could not delete the record. Please try again.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Students"
        subtitle="Create, search, update and delete student records."
        actions={
          <>
            <Button variant="secondary" onClick={() => exportStudentsCsv(filtered)} disabled={!filtered.length}>
              Export CSV
            </Button>
            <Link to="/students/new" className="btn btn--primary btn--md">
              + Add student
            </Link>
          </>
        }
      />

      <section className="toolbar" aria-label="Search and filters">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search name, student no. or email" label="Search students" />
        <select aria-label="Filter by program" value={program} onChange={(e) => { setProgram(e.target.value); setPage(1); }}>
          <option value="">All programs</option>
          {PROGRAMS.map((p) => <option key={p}>{p}</option>)}
        </select>
        <select aria-label="Filter by year level" value={year} onChange={(e) => { setYear(e.target.value); setPage(1); }}>
          <option value="">All years</option>
          {YEAR_LEVELS.map((y) => <option key={y} value={y}>{yearLabel(y)}</option>)}
        </select>
        <select aria-label="Filter by status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        {hasFilters && <Button variant="ghost" size="sm" onClick={resetFilters}>Clear filters</Button>}
      </section>

      {error && <Alert>{error}</Alert>}

      {loading ? (
        <Loader label="Loading students…" />
      ) : items.length === 0 ? (
        <EmptyState
          title="No students yet"
          message="Add the first student record to get started."
          action={<Link to="/students/new" className="btn btn--primary btn--md">+ Add student</Link>}
        />
      ) : filtered.length === 0 ? (
        <EmptyState title="No matching students" message="Try a different search or clear the filters." action={<Button variant="secondary" onClick={resetFilters}>Clear filters</Button>} />
      ) : (
        <>
          <p className="result-count" aria-live="polite">
            Showing {visible.length} of {filtered.length} student{filtered.length !== 1 && 's'}
          </p>
          <StudentTable students={visible} onDelete={setToDelete} sortKey={sortKey} sortDir={sortDir} onSort={handleSort} />
          {pageCount > 1 && (
            <nav className="pagination" aria-label="Pagination">
              <Button variant="secondary" size="sm" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>‹ Prev</Button>
              <span>Page {currentPage} of {pageCount}</span>
              <Button variant="secondary" size="sm" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next ›</Button>
            </nav>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete student record?"
        message={toDelete ? `This will permanently delete the record of ${fullName(toDelete)} (${toDelete.studentNo}). This cannot be undone.` : ''}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
