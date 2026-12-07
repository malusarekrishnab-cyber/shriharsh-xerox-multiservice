import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import React, {useEffect, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {isAllowlistedAdminEmail} from '../config/adminAllowlist';
import {SeoHead} from '../components/SeoHead';
import {useAuth} from '../context/AuthContext';
import {useBusinessConfig} from '../context/BusinessConfigContext';

import {auth} from '../lib/firebase';

export function AdminLoginPage() {
  const {
    user,
    authReady,
    isAllowlistedUser,
    isAuthorizedAdmin,
    needsEmailVerification,
    authError,
    clearAuthError,
    loginWithEmailPassword,
    loginWithGoogle,
    sendPasswordReset,
    resendVerification,
    logout,
  } = useAuth();
  const {config} = useBusinessConfig();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [submitting, setSubmitting] = useState(false);
  const [infoMsg, setInfoMsg] = useState('');
  const [localErr, setLocalErr] = useState('');

  // Redirect already-signed-in authorized admins to /admin/dashboard and unauthorized accounts to /
  useEffect(() => {
    if (!authReady) return;
    if (isAuthorizedAdmin) {
      navigate('/admin/dashboard', {replace: true});
      return;
    }
    if (user && !isAllowlistedUser) {
      void logout().finally(() => {
        navigate('/', {
          replace: true,
          state: {unauthorizedAdminRedirect: true},
        });
      });
    }
  }, [authReady, user, isAllowlistedUser, isAuthorizedAdmin, logout, navigate]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr('');
    setInfoMsg('');
    clearAuthError();

    if (!email.trim() || !password) {
      setLocalErr('Please enter your administrator email and password.');
      return;
    }

    if (!isAllowlistedAdminEmail(email.trim())) {
      navigate('/', {
        replace: true,
        state: {unauthorizedAdminRedirect: true},
      });
      return;
    }

    setSubmitting(true);
    const res = await loginWithEmailPassword(email.trim(), password);
    setSubmitting(false);
    if (res.unauthorized) {
      navigate('/', {
        replace: true,
        state: {unauthorizedAdminRedirect: true},
      });
      return;
    }
    if (res.ok && auth.currentUser?.emailVerified) {
      navigate('/admin/dashboard', {replace: true});
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr('');
    setInfoMsg('');
    clearAuthError();

    if (!email.trim()) {
      setLocalErr('Enter your authorized administrator email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordReset(email.trim());
      setInfoMsg(
        'Password reset link sent. Please check the inbox (and spam folder) of that authorized admin account.'
      );
    } catch (err) {
      setLocalErr(
        err instanceof Error ? err.message : 'Unable to send password reset email.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLocalErr('');
    setInfoMsg('');
    clearAuthError();
    setSubmitting(true);
    const res = await loginWithGoogle();
    setSubmitting(false);
    if (res.unauthorized) {
      navigate('/', {
        replace: true,
        state: {unauthorizedAdminRedirect: true},
      });
      return;
    }
    if (res.ok && auth.currentUser?.emailVerified) {
      navigate('/admin/dashboard', {replace: true});
    }
  };

  const handleRefreshVerification = async () => {
    if (user) {
      await user.reload();
      window.location.reload();
    }
  };

  const handleResendVerification = async () => {
    setSubmitting(true);
    setLocalErr('');
    try {
      await resendVerification();
      setInfoMsg('Verification email sent. Verify your inbox link, then click Refresh Status.');
    } catch (err) {
      setLocalErr(err instanceof Error ? err.message : 'Could not send verification email.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-slate-50">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-blue-800" />
          <span>Verifying secure administrator session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-slate-50 py-12 sm:py-16 px-4">
      <SeoHead
        title={`Admin Portal | ${config.englishName}`}
        description="Restricted administrator login portal for Shriharsh Xerox & Multi Services."
      />

      <div className="max-w-md mx-auto space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-800 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Public Website</span>
        </Link>

        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-100 pb-5">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-blue-950 text-white">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Admin Dashboard Sign In
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              {config.marathiName} · {config.englishName}
            </p>
          </div>

          {needsEmailVerification && user ? (
            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-950 space-y-2">
                <p className="font-semibold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-600 shrink-0" />
                  <span>Email Verification Required</span>
                </p>
                <p className="text-xs leading-relaxed">
                  Signed in as <strong>{user.email}</strong>, but your email is not yet
                  verified. Firestore Security Rules require a verified email token for
                  admin operations.
                </p>
              </div>

              {infoMsg && (
                <p className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
                  {infoMsg}
                </p>
              )}
              {localErr && (
                <p className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900 font-medium">
                  {localErr}
                </p>
              )}

              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleRefreshVerification}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 rounded-lg cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>I Verified My Email — Refresh Status</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleResendVerification}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>Resend Verification Email</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {(authError || localErr) && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-900 flex items-start gap-2.5"
                >
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{localErr || authError}</span>
                </div>
              )}

              {infoMsg && (
                <div
                  role="status"
                  className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs sm:text-sm text-emerald-950 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {mode === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="admin-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Authorized Admin Email
                    </label>
                    <input
                      id="admin-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="admin-password"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setMode('forgot');
                          setLocalErr('');
                          setInfoMsg('');
                          clearAuthError();
                        }}
                        className="text-xs font-medium text-blue-800 hover:underline cursor-pointer"
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <input
                      id="admin-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <KeyRound className="w-4 h-4" />
                    )}
                    <span>Sign In with Email & Password</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Authorized Admin Email for Password Reset
                    </label>
                    <input
                      id="reset-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@example.com"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-800"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Send Password Reset Link</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setLocalErr('');
                      setInfoMsg('');
                      clearAuthError();
                    }}
                    className="w-full text-center text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </form>
              )}

              <div className="relative flex items-center py-1">
                <div className="grow border-t border-slate-200" />
                <span className="px-3 text-xs text-slate-400">or</span>
                <div className="grow border-t border-slate-200" />
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleLogin}
                className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continue with Authorized Google Account</span>
              </button>

              <div className="pt-4 border-t border-slate-100 flex items-start gap-2.5 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  Private portal. Public sign-up is disabled. Only the two configured
                  administrator email addresses are authorized in Firebase Security Rules.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
