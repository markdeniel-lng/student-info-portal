import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import PageHeader from '../components/PageHeader';
import StudentProfile from '../components/StudentProfile';
import { EmptyState, Loader } from '../components/StatusViews';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { deleteStudent, getStudent } from '../services/studentService';
import type { Student } from '../types';
import { fullName } from '../utils/format';

export default function StudentDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  useDocumentTitle(student ? fullName(student) : 'Student');

  useEffect(() => {
    setLoading(true);
    getStudent(id)
      .then(setStudent)
      .catch(() => showToast('Could not load the record.', 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteStudent(id);
      showToast('Student record deleted.');
      navigate('/students');
    } catch {
      showToast('Could not delete the record.', 'error');
      setDeleting(false);
    }
  };

  if (loading) return <Loader label="Loading record…" />;
  if (!student)
    return (
      <EmptyState
        title="Student not found"
        message="The record may have been deleted."
        action={<Link to="/students" className="btn btn--primary btn--md">Back to students</Link>}
      />
    );

  return (
    <>
      <PageHeader title="Student record" actions={<Link to="/students" className="btn btn--ghost btn--md">← All students</Link>} />
      <StudentProfile
        student={student}
        actions={
          <>
            <Link to={`/students/${id}/edit`} className="btn btn--secondary btn--md">Edit</Link>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>Delete</Button>
          </>
        }
      />
      <ConfirmDialog
        open={confirmOpen}
        title="Delete student record?"
        message={`This will permanently delete the record of ${fullName(student)}. This cannot be undone.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
