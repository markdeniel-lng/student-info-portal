// Global authentication state: who is signed in and what role they have.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../services/firebase';
import { loadAppUser } from '../services/authService';
import type { AppUser } from '../types';

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  isAdmin: boolean;
  /** Re-read the users/{uid} document (e.g. after editing the profile). */
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured) return;
    // Listen for sign-in / sign-out; the returned function unsubscribes on unmount.
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      try {
        setUser(await loadAppUser(fbUser.uid, fbUser.email ?? '', fbUser.displayName));
      } catch (err) {
        console.error('Failed to load user profile', err);
        setUser({ uid: fbUser.uid, email: fbUser.email ?? '', displayName: fbUser.displayName ?? '', role: 'student' });
      } finally {
        setLoading(false);
      }
    });
    return unsubscribe;
  }, []);

  const refreshUser = async () => {
    const fbUser = auth.currentUser;
    if (fbUser) setUser(await loadAppUser(fbUser.uid, fbUser.email ?? '', fbUser.displayName));
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin: user?.role === 'admin', refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
