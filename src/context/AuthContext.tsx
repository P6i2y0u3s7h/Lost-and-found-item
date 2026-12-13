import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { INITIAL_USERS } from '../data/seedData';
import {
  auth,
  db,
  googleProvider,
  isFirebaseConfigured,
  setAuthSessionPersistence,
} from '../lib/firebase';
import { generateId } from '../lib/utils';
import { uploadToBucket } from '../services/storageService';
import type { UserProfile } from '../types';

const AUTH_STORAGE_KEY = 'findit_current_user';
const USERS_STORAGE_KEY = 'findit_users_v1';

interface RegisterPayload {
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  password: string;
  avatarFile?: File | null;
  avatarUrl?: string;
}

interface RegisterResult {
  requiresEmailVerification: boolean;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isDemoMode: boolean;
  emailVerified: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginAsDemo: (role: 'student' | 'admin') => Promise<void>;
  register: (payload: RegisterPayload) => Promise<RegisterResult>;
  resendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  confirmNewPassword: (newPassword: string, oobCode?: string | null) => Promise<void>;
  updateUserProfile: (
    updates: Partial<UserProfile>,
    avatarFile?: File | null
  ) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function getLocalUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(INITIAL_USERS));
  return INITIAL_USERS;
}

function saveLocalUsers(users: UserProfile[]) {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

async function fetchOrCreateFirestoreProfile(fbUser: FirebaseUser): Promise<UserProfile> {
  if (!db) throw new Error('Firestore not configured');
  const userRef = doc(db, 'users', fbUser.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const existing = snap.data() as UserProfile;
    await updateDoc(userRef, { online: true }).catch(() => {});
    return { ...existing, id: fbUser.uid, online: true };
  }

  const profile: UserProfile = {
    id: fbUser.uid,
    fullName: fbUser.displayName || 'Campus Student',
    email: fbUser.email || '',
    studentId: `STU-${fbUser.uid.slice(0, 6).toUpperCase()}`,
    department: 'General Studies',
    avatarUrl: fbUser.photoURL || '',
    role: 'student',
    verified: fbUser.emailVerified,
    phone: '',
    bio: '',
    online: true,
    joinedAt: new Date().toISOString(),
    notificationPrefs: {
      matches: true,
      messages: true,
      recoveryUpdates: true,
      systemUpdates: true,
    },
  };

  await setDoc(userRef, profile);
  return profile;
}

function loadInitialLocalUser(): UserProfile | null {
  if (isFirebaseConfigured) return null;
  getLocalUsers();
  try {
    const saved =
      localStorage.getItem(AUTH_STORAGE_KEY) ||
      sessionStorage.getItem(AUTH_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(loadInitialLocalUser);
  const [emailVerified, setEmailVerified] = useState<boolean>(true);
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) return;
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setEmailVerified(fbUser.emailVerified);
        try {
          const profile = await fetchOrCreateFirestoreProfile(fbUser);
          setUser(profile);
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
        setEmailVerified(true);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const persistLocalUser = (profile: UserProfile | null, rememberMe = true) => {
    setUser(profile);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    if (profile) {
      const target = rememberMe ? localStorage : sessionStorage;
      target.setItem(AUTH_STORAGE_KEY, JSON.stringify(profile));
    }
  };

  const login = async (email: string, password: string, rememberMe = true) => {
    if (isFirebaseConfigured && auth) {
      await setAuthSessionPersistence(rememberMe);
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return;
    }

    if (!email.trim() || !password.trim()) {
      throw new Error('Please enter both your email and password.');
    }

    const users = getLocalUsers();
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!matched) {
      throw new Error(
        'No account found with that email. Please create an account or use a demo login.'
      );
    }

    persistLocalUser({ ...matched, online: true }, rememberMe);
  };

  const loginWithGoogle = async () => {
    if (isFirebaseConfigured && auth && googleProvider) {
      const cred = await signInWithPopup(auth, googleProvider);
      await fetchOrCreateFirestoreProfile(cred.user);
      return;
    }
    const users = getLocalUsers();
    persistLocalUser({ ...users[0], online: true }, true);
  };

  const loginAsDemo = async (role: 'student' | 'admin') => {
    const users = getLocalUsers();
    const target =
      users.find((u) => u.role === role) ||
      (role === 'admin' ? INITIAL_USERS[3] : INITIAL_USERS[0]);
    persistLocalUser({ ...target, online: true }, true);
  };

  const register = async (payload: RegisterPayload): Promise<RegisterResult> => {
    if (isFirebaseConfigured && auth && db) {
      const cred = await createUserWithEmailAndPassword(
        auth,
        payload.email.trim(),
        payload.password
      );

      let avatarUrl = payload.avatarUrl || '';
      if (payload.avatarFile) {
        avatarUrl = await uploadToBucket(
          'profile-images',
          payload.avatarFile,
          cred.user.uid
        );
      }

      await updateProfile(cred.user, {
        displayName: payload.fullName.trim(),
        photoURL: avatarUrl || undefined,
      });

      const profile: UserProfile = {
        id: cred.user.uid,
        fullName: payload.fullName.trim(),
        email: payload.email.trim().toLowerCase(),
        studentId: payload.studentId.trim().toUpperCase(),
        department: payload.department,
        avatarUrl,
        role: 'student',
        verified: false,
        phone: '',
        bio: '',
        online: true,
        joinedAt: new Date().toISOString(),
        notificationPrefs: {
          matches: true,
          messages: true,
          recoveryUpdates: true,
          systemUpdates: true,
        },
      };

      await setDoc(doc(db, 'users', cred.user.uid), profile);
      await sendEmailVerification(cred.user, {
        url: `${window.location.origin}/dashboard`,
      });
      setUser(profile);
      setEmailVerified(false);

      return { requiresEmailVerification: true };
    }

    const users = getLocalUsers();
    const exists = users.some(
      (u) => u.email.toLowerCase() === payload.email.trim().toLowerCase()
    );
    if (exists) {
      throw new Error('An account with this college email already exists.');
    }

    const newUser: UserProfile = {
      id: generateId('user'),
      fullName: payload.fullName.trim(),
      email: payload.email.trim().toLowerCase(),
      studentId: payload.studentId.trim().toUpperCase(),
      department: payload.department,
      avatarUrl:
        payload.avatarUrl ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
      role: 'student',
      online: true,
      joinedAt: new Date().toISOString(),
      notificationPrefs: {
        matches: true,
        messages: true,
        recoveryUpdates: true,
        systemUpdates: true,
      },
    };

    saveLocalUsers([...users, newUser]);
    persistLocalUser(newUser, true);
    return { requiresEmailVerification: false };
  };

  const resendVerificationEmail = async () => {
    if (isFirebaseConfigured && auth?.currentUser) {
      await sendEmailVerification(auth.currentUser, {
        url: `${window.location.origin}/dashboard`,
      });
      return;
    }
    if (isFirebaseConfigured) {
      throw new Error('Please sign in first so we can resend your verification link.');
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      if (user && db) {
        await updateDoc(doc(db, 'users', user.id), { online: false }).catch(
          () => {}
        );
      }
      await signOut(auth);
      setUser(null);
      return;
    }
    persistLocalUser(null);
  };

  const resetPassword = async (email: string) => {
    if (!email.trim() || !email.includes('@')) {
      throw new Error('Please enter a valid college email address.');
    }
    if (isFirebaseConfigured && auth) {
      await sendPasswordResetEmail(auth, email.trim(), {
        url: `${window.location.origin}/reset-password`,
      });
    }
  };

  const confirmNewPassword = async (
    newPassword: string,
    oobCode?: string | null
  ) => {
    if (!isFirebaseConfigured || !auth) return;
    if (oobCode) {
      await confirmPasswordReset(auth, oobCode, newPassword);
      return;
    }
    if (auth.currentUser) {
      await updatePassword(auth.currentUser, newPassword);
      return;
    }
    throw new Error('Invalid or expired password reset session.');
  };

  const updateUserProfile = async (
    updates: Partial<UserProfile>,
    avatarFile?: File | null
  ) => {
    if (!user) return;
    let nextAvatarUrl = updates.avatarUrl ?? user.avatarUrl;

    if (avatarFile) {
      nextAvatarUrl = await uploadToBucket('profile-images', avatarFile, user.id);
    }

    const updated: UserProfile = {
      ...user,
      ...updates,
      avatarUrl: nextAvatarUrl,
      // Never allow client-side role or verification escalation
      role: user.role,
      verified: user.verified,
    };

    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'users', user.id), {
        fullName: updated.fullName,
        studentId: updated.studentId,
        department: updated.department,
        phone: updated.phone || '',
        bio: updated.bio || '',
        avatarUrl: updated.avatarUrl,
        notificationPrefs: updated.notificationPrefs,
      });
      if (auth?.currentUser) {
        await updateProfile(auth.currentUser, {
          displayName: updated.fullName,
          photoURL: updated.avatarUrl || undefined,
        }).catch(() => {});
      }
    } else {
      const users = getLocalUsers().map((u) => (u.id === user.id ? updated : u));
      saveLocalUsers(users);
      persistLocalUser(updated, true);
    }

    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode: !isFirebaseConfigured,
        emailVerified,
        login,
        loginWithGoogle,
        loginAsDemo,
        register,
        resendVerificationEmail,
        logout,
        resetPassword,
        confirmNewPassword,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
