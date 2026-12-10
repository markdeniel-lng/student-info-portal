// Firebase Authentication + the matching `users` collection document.
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import type { AppUser } from '../types';

/** Register a new account. Every self-registered account starts with the `student` role. */
export async function register(displayName: string, email: string, password: string): Promise<void> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(cred.user, { displayName });
  await setDoc(doc(db, 'users', cred.user.uid), {
    email: email.toLowerCase(),
    displayName,
    role: 'student',
    createdAt: serverTimestamp(),
  });
}

export async function login(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(auth, email, password);
}

export async function logout(): Promise<void> {
  await signOut(auth);
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

/** Load the `users/{uid}` document. Creates it if missing (e.g. account made in the console). */
export async function loadAppUser(uid: string, email: string, displayName: string | null): Promise<AppUser> {
  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const fresh = { email: email.toLowerCase(), displayName: displayName ?? email, role: 'student' as const };
    await setDoc(ref, { ...fresh, createdAt: serverTimestamp() });
    return { uid, ...fresh, createdAt: new Date() };
  }
  const data = snap.data();
  return {
    uid,
    email: data.email,
    displayName: data.displayName,
    role: data.role === 'admin' ? 'admin' : 'student',
    createdAt: data.createdAt?.toDate?.() ?? null,
  };
}

/** Update the signed-in user's display name (Auth profile + Firestore). */
export async function updateDisplayName(uid: string, displayName: string): Promise<void> {
  if (auth.currentUser) await updateProfile(auth.currentUser, { displayName });
  await updateDoc(doc(db, 'users', uid), { displayName });
}

/** Turn Firebase error codes into readable messages. */
export function friendlyAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  const map: Record<string, string> = {
    'auth/invalid-credential': 'Incorrect email or password.',
    'auth/wrong-password': 'Incorrect email or password.',
    'auth/user-not-found': 'No account found with that email.',
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'auth/network-request-failed': 'Network error. Check your internet connection.',
    'permission-denied': 'You do not have permission to do that.',
  };
  return map[code] ?? (err instanceof Error ? err.message : 'Something went wrong. Please try again.');
}
