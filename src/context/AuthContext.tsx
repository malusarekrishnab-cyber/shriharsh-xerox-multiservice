import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import React, {createContext, useContext, useEffect, useRef, useState} from 'react';
import {isAllowlistedAdminEmail} from '../config/adminAllowlist';
import {auth} from '../lib/firebase';
import {logAdminActivity} from '../services/firestoreService';

const ADMIN_AUTH_CACHE_KEY = 'shriharsh_admin_auth_cache_v1';
const ADMIN_AUTH_CACHE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours max per tab session

interface CachedAdminAuthState {
  uid: string;
  email: string;
  emailVerified: boolean;
  isAllowlisted: boolean;
  isAuthorizedAdmin: boolean;
  cachedAt: number;
}

function readCachedAdminAuth(): CachedAdminAuthState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(ADMIN_AUTH_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedAdminAuthState>;
    if (
      !parsed ||
      typeof parsed.uid !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.emailVerified !== 'boolean' ||
      typeof parsed.isAllowlisted !== 'boolean' ||
      typeof parsed.isAuthorizedAdmin !== 'boolean' ||
      typeof parsed.cachedAt !== 'number'
    ) {
      return null;
    }
    if (Date.now() - parsed.cachedAt > ADMIN_AUTH_CACHE_TTL_MS) {
      window.sessionStorage.removeItem(ADMIN_AUTH_CACHE_KEY);
      return null;
    }
    return parsed as CachedAdminAuthState;
  } catch {
    return null;
  }
}

function writeCachedAdminAuth(entry: CachedAdminAuthState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ADMIN_AUTH_CACHE_KEY, JSON.stringify(entry));
  } catch {
    // Ignore sessionStorage quota/privacy errors
  }
}

function clearCachedAdminAuth(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(ADMIN_AUTH_CACHE_KEY);
  } catch {
    // Ignore storage removal errors
  }
}

function buildCacheEntry(nextUser: User, isAllowlisted: boolean): CachedAdminAuthState {
  return {
    uid: nextUser.uid,
    email: (nextUser.email || '').trim().toLowerCase(),
    emailVerified: nextUser.emailVerified,
    isAllowlisted,
    isAuthorizedAdmin: Boolean(isAllowlisted && nextUser.emailVerified),
    cachedAt: Date.now(),
  };
}

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAllowlistedUser: boolean;
  isAuthorizedAdmin: boolean;
  needsEmailVerification: boolean;
  authError: string;
  clearAuthError: () => void;
  loginWithEmailPassword: (
    email: string,
    password: string
  ) => Promise<{ok: boolean; unauthorized?: boolean}>;
  loginWithGoogle: () => Promise<{ok: boolean; unauthorized?: boolean}>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const [cachedAuth, setCachedAuth] = useState<CachedAdminAuthState | null>(() =>
    readCachedAdminAuth()
  );
  const cachedAuthRef = useRef<CachedAdminAuthState | null>(cachedAuth);

  const commitCache = (entry: CachedAdminAuthState | null) => {
    cachedAuthRef.current = entry;
    setCachedAuth(entry);
    if (entry) {
      writeCachedAdminAuth(entry);
    } else {
      clearCachedAdminAuth();
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      if (!nextUser) {
        commitCache(null);
        setUser(null);
        setAuthReady(true);
        return;
      }

      const normalizedEmail = (nextUser.email || '').trim().toLowerCase();
      const existingCache = cachedAuthRef.current ?? readCachedAdminAuth();
      const cacheMatchesUser = Boolean(
        existingCache &&
          existingCache.uid === nextUser.uid &&
          existingCache.email === normalizedEmail &&
          existingCache.emailVerified === nextUser.emailVerified
      );

      // Reuse cached allowlist evaluation for the verified session without redundant re-checks
      if (cacheMatchesUser && existingCache) {
        if (!existingCache.isAllowlisted) {
          commitCache(null);
          await signOut(auth);
          setUser(null);
          setAuthError(
            'Access denied: only the two authorized administrator accounts can sign in to the Admin Dashboard.'
          );
          setAuthReady(true);
          return;
        }
        cachedAuthRef.current = existingCache;
        setCachedAuth(existingCache);
        setUser(nextUser);
        setAuthReady(true);
        return;
      }

      const allowlisted = isAllowlistedAdminEmail(normalizedEmail);
      if (!allowlisted) {
        commitCache(null);
        await signOut(auth);
        setUser(null);
        setAuthError(
          'Access denied: only the two authorized administrator accounts can sign in to the Admin Dashboard.'
        );
        setAuthReady(true);
        return;
      }

      const freshCache = buildCacheEntry(nextUser, true);
      commitCache(freshCache);
      setUser(nextUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const isAllowlistedUser = Boolean(
    cachedAuth &&
      cachedAuth.isAllowlisted &&
      (!user || cachedAuth.uid === user.uid)
  );

  const isAuthorizedAdmin = Boolean(
    cachedAuth &&
      cachedAuth.isAuthorizedAdmin &&
      (user
        ? user.emailVerified && cachedAuth.uid === user.uid
        : true)
  );

  const needsEmailVerification = Boolean(
    user && !user.emailVerified && isAllowlistedUser
  );

  const loginWithEmailPassword = async (
    email: string,
    password: string
  ): Promise<{ok: boolean; unauthorized?: boolean}> => {
    setAuthError('');
    const normalized = email.trim().toLowerCase();
    if (!isAllowlistedAdminEmail(normalized)) {
      commitCache(null);
      setAuthError(
        'Access denied: this email address is not on the authorized administrator allowlist.'
      );
      return {ok: false, unauthorized: true};
    }

    try {
      const cred = await signInWithEmailAndPassword(auth, normalized, password);
      if (!isAllowlistedAdminEmail(cred.user.email)) {
        commitCache(null);
        await signOut(auth);
        setAuthError('Unauthorized account.');
        return {ok: false, unauthorized: true};
      }
      commitCache(buildCacheEntry(cred.user, true));
      if (cred.user.emailVerified) {
        await logAdminActivity('login', `Admin signed in via Email/Password (${cred.user.email})`);
      }
      return {ok: true};
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('auth/operation-not-allowed')) {
        setAuthError(
          'Email/Password sign-in is not yet enabled in Firebase Console (Authentication → Sign-in method → Email/Password), or use Google Sign-In below.'
        );
      } else if (
        msg.includes('auth/invalid-credential') ||
        msg.includes('auth/wrong-password') ||
        msg.includes('auth/user-not-found')
      ) {
        setAuthError('Invalid administrator email or password.');
      } else {
        setAuthError(msg);
      }
      return {ok: false};
    }
  };

  const loginWithGoogle = async (): Promise<{ok: boolean; unauthorized?: boolean}> => {
    setAuthError('');
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({prompt: 'select_account'});
      const cred = await signInWithPopup(auth, provider);
      if (!isAllowlistedAdminEmail(cred.user.email)) {
        commitCache(null);
        await signOut(auth);
        setAuthError(
          `Unauthorized account (${cred.user.email || 'unknown'}). Only the two authorized admin emails are permitted.`
        );
        return {ok: false, unauthorized: true};
      }
      commitCache(buildCacheEntry(cred.user, true));
      if (cred.user.emailVerified) {
        await logAdminActivity('login', `Admin signed in via Google (${cred.user.email})`);
      }
      return {ok: true};
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      setAuthError(msg);
      return {ok: false};
    }
  };

  const sendPasswordReset = async (email: string): Promise<void> => {
    setAuthError('');
    const normalized = email.trim().toLowerCase();
    if (!isAllowlistedAdminEmail(normalized)) {
      throw new Error('Password reset is restricted to authorized administrator emails.');
    }
    await sendPasswordResetEmail(auth, normalized);
  };

  const resendVerification = async (): Promise<void> => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const logout = async (): Promise<void> => {
    setAuthError('');
    commitCache(null);
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAllowlistedUser,
        isAuthorizedAdmin,
        needsEmailVerification,
        authError,
        clearAuthError: () => setAuthError(''),
        loginWithEmailPassword,
        loginWithGoogle,
        sendPasswordReset,
        resendVerification,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
