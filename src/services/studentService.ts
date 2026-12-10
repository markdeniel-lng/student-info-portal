// CRUD operations for the `students` Firestore collection.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
  type DocumentSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Student, StudentInput } from '../types';

const studentsRef = collection(db, 'students');

function toStudent(snap: QueryDocumentSnapshot<DocumentData> | DocumentSnapshot<DocumentData>): Student {
  const data = snap.data() ?? {};
  return {
    id: snap.id,
    ...(data as StudentInput),
    createdAt: data.createdAt?.toDate?.() ?? null,
    updatedAt: data.updatedAt?.toDate?.() ?? null,
  };
}

/** CREATE — add a new student record. Returns the new document id. */
export async function createStudent(input: StudentInput): Promise<string> {
  const exists = await isStudentNoTaken(input.studentNo);
  if (exists) throw new Error(`Student number ${input.studentNo} is already registered.`);
  const ref = await addDoc(studentsRef, {
    ...input,
    email: input.email.toLowerCase(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

/** READ — subscribe to all students in real time (admin). Returns an unsubscribe function. */
export function subscribeToStudents(
  onData: (students: Student[]) => void,
  onError: (err: Error) => void,
): () => void {
  const q = query(studentsRef, orderBy('lastName'));
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map(toStudent)),
    (err) => onError(err),
  );
}

/** READ — get a single student by document id. */
export async function getStudent(id: string): Promise<Student | null> {
  const snap = await getDoc(doc(db, 'students', id));
  return snap.exists() ? toStudent(snap) : null;
}

/** READ — find the record that belongs to a signed-in student (matched by email). */
export async function getStudentByEmail(email: string): Promise<Student | null> {
  const q = query(studentsRef, where('email', '==', email.toLowerCase()), limit(1));
  const snap = await getDocs(q);
  return snap.empty ? null : toStudent(snap.docs[0]);
}

async function isStudentNoTaken(studentNo: string, ignoreId?: string): Promise<boolean> {
  const q = query(studentsRef, where('studentNo', '==', studentNo), limit(2));
  const snap = await getDocs(q);
  return snap.docs.some((d) => d.id !== ignoreId);
}

/** UPDATE — replace the editable fields of a student (admin). */
export async function updateStudent(id: string, input: StudentInput): Promise<void> {
  const taken = await isStudentNoTaken(input.studentNo, id);
  if (taken) throw new Error(`Student number ${input.studentNo} is already used by another record.`);
  await updateDoc(doc(db, 'students', id), {
    ...input,
    email: input.email.toLowerCase(),
    updatedAt: serverTimestamp(),
  });
}

/** UPDATE — a student edits only their own contact details. */
export async function updateStudentContact(id: string, phone: string, address: string): Promise<void> {
  await updateDoc(doc(db, 'students', id), { phone, address, updatedAt: serverTimestamp() });
}

/** DELETE — remove a student record (admin). */
export async function deleteStudent(id: string): Promise<void> {
  await deleteDoc(doc(db, 'students', id));
}
