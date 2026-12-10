import { useEffect, useState, type FormEvent } from 'react';
import Button from '../components/Button';
import FormField from '../components/FormField';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import StudentProfile from '../components/StudentProfile';
import { Alert, Loader } from '../components/StatusViews';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getStudentByEmail, updateStudentContact } from '../services/studentService';
import type { Student } from '../types';
import { validatePhone } from '../utils/validators';

/** A student's own record. Students can update only their mobile number and address. */
export default function MyRecordPage() {
  useDocumentTitle('My record');
  const { user } = useAuth();
  const { showToast } = useToast();
  const [record, setRecord] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [errors, setErrors] = useState<{ phone?: string; address?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getStudentByEmail(user.email)
      .then(setRecord)
      .catch(() => setError('Could not load your record.'))
      .finally(() => setLoading(false));
  }, [user]);

  const openEdit = () => {
    if (!record) return;
    setPhone(record.phone);
    setAddress(record.address);
    setErrors({});
    setEditing(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const found = {
      phone: validatePhone(phone) || undefined,
      address: address.trim().length < 5 ? 'Please enter your complete address.' : undefined,
    };
    setErrors(found);
    if (found.phone || found.address || !record) return;
    setSaving(true);
    try {
      await updateStudentContact(record.id, phone.trim(), address.trim());
      setRecord({ ...record, phone: phone.trim(), address: address.trim(), updatedAt: new Date() });
      showToast('Your contact details were updated.');
      setEditing(false);
    } catch {
      showToast('Update failed. Please try again.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading your record…" />;

  return (
    <>
      <PageHeader title="My student record" subtitle="Contact the CICT office if any academic information is incorrect." />
      {error && <Alert>{error}</Alert>}
      {!record && !error ? (
        <Alert type="info">
          No student record is linked to <strong>{user?.email}</strong> yet. Ask the CICT office to register your record
          with this email address.
        </Alert>
      ) : (
        record && <StudentProfile student={record} actions={<Button onClick={openEdit}>Update contact info</Button>} />
      )}

      <Modal open={editing} title="Update contact information" onClose={() => setEditing(false)}>
        <form onSubmit={handleSave} noValidate className="form-stack">
          <FormField id="my-phone" type="tel" label="Mobile number" required maxLength={11} value={phone} onChange={(v) => setPhone(v.replace(/\D/g, ''))} error={errors.phone} placeholder="09XXXXXXXXX" />
          <FormField id="my-address" as="textarea" rows={3} label="Home address" required value={address} onChange={setAddress} error={errors.address} />
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setEditing(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" loading={saving}>Save</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
