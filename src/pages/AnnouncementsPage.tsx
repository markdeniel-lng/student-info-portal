import { useCallback, useMemo, useState } from 'react';
import AnnouncementCard from '../components/AnnouncementCard';
import AnnouncementForm from '../components/AnnouncementForm';
import Button from '../components/Button';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import SearchBar from '../components/SearchBar';
import { Alert, EmptyState, Loader } from '../components/StatusViews';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useFirestoreList } from '../hooks/useFirestoreList';
import {
  createAnnouncement,
  deleteAnnouncement,
  subscribeToAnnouncements,
  updateAnnouncement,
} from '../services/announcementService';
import { CATEGORIES, type Announcement, type AnnouncementInput } from '../types';

export default function AnnouncementsPage() {
  useDocumentTitle('Announcements');
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const { items, loading, error } = useFirestoreList(subscribeToAnnouncements);

  const [category, setCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Announcement | null>(null);
  const [toDelete, setToDelete] = useState<Announcement | null>(null);
  const [deleting, setDeleting] = useState(false);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(
      (a) =>
        (category === 'All' || a.category === category) &&
        (!q || a.title.toLowerCase().includes(q) || a.body.toLowerCase().includes(q)),
    );
  }, [items, category, search]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (a: Announcement) => {
    setEditing(a);
    setFormOpen(true);
  };
  const closeForm = useCallback(() => setFormOpen(false), []);

  const handleSubmit = async (input: AnnouncementInput) => {
    try {
      if (editing) {
        await updateAnnouncement(editing.id, input);
        showToast('Announcement updated.');
      } else {
        await createAnnouncement(input);
        showToast('Announcement posted.');
      }
      setFormOpen(false);
    } catch {
      showToast('Could not save the announcement.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteAnnouncement(toDelete.id);
      showToast('Announcement deleted.');
      setToDelete(null);
    } catch {
      showToast('Could not delete the announcement.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Announcements"
        subtitle="News and reminders from the College of ICT."
        actions={isAdmin && <Button onClick={openCreate}>+ New announcement</Button>}
      />

      <section className="toolbar" aria-label="Filter announcements">
        <SearchBar value={search} onChange={setSearch} placeholder="Search announcements" label="Search announcements" />
        <div className="chips" role="group" aria-label="Category">
          {['All', ...CATEGORIES].map((c) => (
            <button key={c} className={`chip ${category === c ? 'chip--active' : ''}`} aria-pressed={category === c} onClick={() => setCategory(c)}>
              {c}
            </button>
          ))}
        </div>
      </section>

      {error && <Alert>{error}</Alert>}
      {loading ? (
        <Loader label="Loading announcements…" />
      ) : visible.length === 0 ? (
        <EmptyState
          title={items.length ? 'No matching announcements' : 'No announcements yet'}
          message={items.length ? 'Try another category or search term.' : isAdmin ? 'Post the first announcement for students.' : 'Check back later.'}
        />
      ) : (
        <div className="card-grid">
          {visible.map((a) => (
            <AnnouncementCard key={a.id} item={a} canManage={isAdmin} onEdit={openEdit} onDelete={setToDelete} />
          ))}
        </div>
      )}

      <Modal open={formOpen} title={editing ? 'Edit announcement' : 'New announcement'} onClose={closeForm}>
        <AnnouncementForm initial={editing} authorName={user?.displayName ?? 'Admin'} onSubmit={handleSubmit} onCancel={closeForm} />
      </Modal>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete announcement?"
        message={`"${toDelete?.title}" will be removed for all users.`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  );
}
