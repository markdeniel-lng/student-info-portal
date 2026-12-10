// CRUD operations for the `announcements` Firestore collection.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Announcement, AnnouncementInput } from '../types';

const announcementsRef = collection(db, 'announcements');

/** CREATE */
export async function createAnnouncement(input: AnnouncementInput): Promise<void> {
  await addDoc(announcementsRef, {
    ...input,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/** READ — real-time list, newest first. Pinned items are sorted to the top on the client. */
export function subscribeToAnnouncements(
  onData: (items: Announcement[]) => void,
  onError: (err: Error) => void,
): () => void {
  const q = query(announcementsRef, orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...(data as AnnouncementInput),
          createdAt: data.createdAt?.toDate?.() ?? null,
          updatedAt: data.updatedAt?.toDate?.() ?? null,
        } satisfies Announcement;
      });
      items.sort((a, b) => Number(b.pinned) - Number(a.pinned));
      onData(items);
    },
    (err) => onError(err),
  );
}

/** UPDATE */
export async function updateAnnouncement(id: string, input: AnnouncementInput): Promise<void> {
  await updateDoc(doc(db, 'announcements', id), { ...input, updatedAt: serverTimestamp() });
}

/** DELETE */
export async function deleteAnnouncement(id: string): Promise<void> {
  await deleteDoc(doc(db, 'announcements', id));
}
