import { useState, type FormEvent } from 'react';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import FormField from '../components/FormField';
import PageHeader from '../components/PageHeader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { friendlyAuthError, resetPassword, updateDisplayName } from '../services/authService';
import { formatDate } from '../utils/format';
import { validateName } from '../utils/validators';

/** Account settings for the signed-in user (any role). */
export default function ProfilePage() {
  useDocumentTitle('Account');
  const { user, isAdmin, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState(user?.displayName ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!user) return null;
  const changed = name.trim() !== user.displayName;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const msg = validateName(name, 'Display name');
    setError(msg);
    if (msg) return;
    setSaving(true);
    try {
      await updateDisplayName(user.uid, name.trim());
      await refreshUser();
      showToast('Display name updated.');
    } catch (err) {
      showToast(friendlyAuthError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    try {
      await resetPassword(user.email);
      showToast(`A password reset link was sent to ${user.email}.`, 'info');
    } catch (err) {
      showToast(friendlyAuthError(err), 'error');
    }
  };

  return (
    <>
      <PageHeader title="Account settings" />
      <div className="two-col">
        <section className="panel">
          <div className="profile__head">
            <Avatar name={user.displayName} size={64} />
            <div>
              <h2>{user.displayName}</h2>
              <p className="muted">{user.email}</p>
            </div>
          </div>
          <dl className="detail-list">
            <div><dt>Role</dt><dd>{isAdmin ? 'Administrator' : 'Student'}</dd></div>
            <div><dt>Member since</dt><dd>{formatDate(user.createdAt)}</dd></div>
          </dl>
        </section>
        <section className="panel">
          <h2>Edit profile</h2>
          <form onSubmit={handleSave} noValidate className="form-stack">
            <FormField id="displayName" label="Display name" required value={name} onChange={setName} error={error} />
            <FormField id="acct-email" type="email" label="Email" value={user.email} onChange={() => {}} disabled hint="Email cannot be changed here." />
            <div className="form-actions">
              <Button type="submit" loading={saving} disabled={!changed}>Save changes</Button>
            </div>
          </form>
          <hr />
          <h3>Password</h3>
          <p className="muted">We will email you a secure link to set a new password.</p>
          <Button variant="secondary" onClick={handleReset}>Send password reset email</Button>
        </section>
      </div>
    </>
  );
}
