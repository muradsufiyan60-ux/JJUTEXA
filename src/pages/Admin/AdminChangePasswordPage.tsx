import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { getPasswordValidationError } from '../../utils/validation';

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#0B1F3B] outline-none transition placeholder:font-medium placeholder:text-slate-400 focus:border-[#3B8BFF] focus:ring-4 focus:ring-[#3B8BFF]/10';

export const AdminChangePasswordPage: React.FC = () => {
  const { adminSession, changeAdminPassword, logoutAdmin, settings } = useAppData();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!adminSession?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const mustChange = Boolean(adminSession.mustChangePassword);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSuccess(false);

    if (!currentPassword) {
      setError('Enter your current password.');
      return;
    }
    const policyError = getPasswordValidationError(newPassword, adminSession.username);
    if (policyError) {
      setError(policyError);
      return;
    }
    if (new TextEncoder().encode(newPassword.normalize('NFKC')).length > 72) {
      setError('Administrator passwords must be 72 bytes or fewer.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The two new passwords do not match.');
      return;
    }
    if (newPassword === currentPassword) {
      setError('Choose a new password that differs from the current one.');
      return;
    }

    setSubmitting(true);
    const result = await changeAdminPassword(currentPassword, newPassword);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSuccess(true);
    navigate('/admin', { replace: true });
  };

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-[#0B1F3B]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-[#0B1F3B] p-1.5 text-white">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-base font-extrabold tracking-tight text-[#0B1F3B]">
                {settings.abbreviation}
              </span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[#3B8BFF]">
                Admin Security
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-lg">
          {!mustChange && (
            <Link
              to="/admin"
              className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-slate-500 transition hover:text-[#0B1F3B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Admin Dashboard
            </Link>
          )}

          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_30px_70px_-35px_rgba(11,31,59,0.4)]">
            <div className="bg-[linear-gradient(135deg,#071629_0%,#0B1F3B_58%,#123A6B_100%)] px-6 py-7 text-white sm:px-8">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 text-[#8BC2FF] ring-1 ring-white/15">
                <KeyRound className="h-6 w-6" />
              </span>
              <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight">
                {mustChange ? 'Change your initial password' : 'Change administrator password'}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {mustChange
                  ? 'For security, you must replace the initial password before accessing the Admin Console.'
                  : 'Choose a strong password for your JJUTEXA administrator account.'}
              </p>
              <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-slate-200">
                <ShieldCheck className="h-3.5 w-3.5 text-[#8BC2FF]" />
                {adminSession.displayName} · {adminSession.username}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 px-6 py-7 sm:px-8">
              {mustChange && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold leading-relaxed text-amber-800">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  Administrative features stay locked until you set a new password.
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  Password updated. Opening the Admin Console…
                </div>
              )}

              <div>
                <label htmlFor="current-password" className="mb-1.5 block text-sm font-bold text-[#0B1F3B]">
                  Current password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    id="current-password"
                    type={showCurrent ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    autoComplete="current-password"
                    placeholder="Enter your current password"
                    className={`${inputClass} pl-10 pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((visible) => !visible)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  >
                    {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="new-password" className="mb-1.5 block text-sm font-bold text-[#0B1F3B]">
                  New password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <KeyRound className="h-4 w-4" />
                  </span>
                  <input
                    id="new-password"
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="At least 8 characters, including a letter and a number"
                    className={`${inputClass} pl-10 pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((visible) => !visible)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                    aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                  Use 8–72 characters with at least one letter and one number. It cannot match your email.
                </p>
              </div>

              <div>
                <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-bold text-[#0B1F3B]">
                  Confirm new password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                    <Lock className="h-4 w-4" />
                  </span>
                  <input
                    id="confirm-password"
                    type={showNew ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    autoComplete="new-password"
                    placeholder="Re-enter your new password"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0B1F3B] to-[#2F6BD8] px-5 py-3.5 text-sm font-bold text-white shadow-[0_16px_32px_-18px_rgba(47,107,216,0.95)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Updating password…
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    Save new password
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
