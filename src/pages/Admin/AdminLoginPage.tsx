import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, LogIn, ShieldCheck, Sparkles, User } from 'lucide-react';
import { MediaImage } from '../../components/common/MediaImage';
import { useAppData } from '../../contexts/AppDataContext';

export const AdminLoginPage: React.FC = () => {
  const { settings, adminSession, loginAdmin } = useAppData();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (adminSession?.isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password) {
      setError('Please enter your username/email and password.');
      return;
    }

    setIsSubmitting(true);
    // Preserve existing synchronous auth logic
    const ok = loginAdmin(identifier, password);
    if (!ok) {
      setError('Invalid credentials. Please check your username/email and password.');
      setIsSubmitting(false);
      return;
    }
    navigate('/admin');
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#08172C] px-4 py-12 sm:px-6 lg:px-8">
      {/* Background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_20%,rgba(59,139,255,0.28),transparent_60%),radial-gradient(ellipse_40%_40%_at_10%_80%,rgba(212,168,83,0.10),transparent_60%)]" />
      <div className="bg-tech-grid absolute inset-0 opacity-30" />
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#3B8BFF]/15 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#D4A853]/10 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-2 lg:items-center">
        {/* Brand side */}
        <div className="hidden lg:block">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to website
          </Link>

          <div className="mt-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-1.5 text-xs font-semibold text-[#8BC2FF]">
              <Sparkles className="h-3.5 w-3.5" />
              Secure JJUTEXA Access
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight tracking-tight text-white xl:text-5xl">
              Welcome back to{' '}
              <span className="bg-gradient-to-r from-[#6FB0FF] to-[#D4A853] bg-clip-text text-transparent">
                {settings.abbreviation}
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300">
              Sign in to manage JJUTEXA content, members, events, and updates. This area is reserved for authorized administrators.
            </p>

            <div className="mt-10 space-y-4">
              {[
                'Manage website content and announcements',
                'Review memberships, enrollments, and registrations',
                'Keep community information accurate and up to date',
              ].map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#3B8BFF]/15 text-[#6FB0FF] ring-1 ring-[#3B8BFF]/20">
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-sm leading-relaxed text-slate-300">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Login card */}
        <div className="mx-auto w-full max-w-md">
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300 transition hover:text-white lg:hidden"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to website
          </Link>

          <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/95 p-7 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-9">
            <div className="flex flex-col items-center text-center">
              <div className="h-16 w-16 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1 shadow-sm ring-4 ring-[#EEF5FF]">
                <MediaImage
                  src={settings.logoUrl}
                  alt={settings.abbreviation}
                  className="h-full w-full rounded-xl object-contain"
                />
              </div>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#3B8BFF]">
                {settings.abbreviation} Portal
              </p>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0B1F3B] sm:text-3xl">
                Sign in
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5B6B7F]">
                Use your authorized administrator account to continue.
              </p>
            </div>

            {error && (
              <div
                className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                role="alert"
                aria-live="polite"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="login-identifier" className="block text-sm font-semibold text-[#0B1F3B]">
                  Email or Username
                </label>
                <div className="relative mt-2">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8A9C]" />
                  <input
                    id="login-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter your email or username"
                    autoComplete="username"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-[#0B1F3B] placeholder:text-slate-400 transition focus:border-[#3B8BFF] focus:outline-none focus:ring-4 focus:ring-[#3B8BFF]/10"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="login-password" className="block text-sm font-semibold text-[#0B1F3B]">
                    Password
                  </label>
                  <span className="text-xs text-[#7A8A9C]">Authorized access only</span>
                </div>
                <div className="relative mt-2">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8A9C]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-12 text-sm text-[#0B1F3B] placeholder:text-slate-400 transition focus:border-[#3B8BFF] focus:outline-none focus:ring-4 focus:ring-[#3B8BFF]/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#7A8A9C] transition hover:bg-[#F6F8FB] hover:text-[#0B1F3B]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B8BFF] px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(59,139,255,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2F74DB] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                <LogIn className="h-4 w-4" />
                {isSubmitting ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F6F8FB] p-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF5FF] text-[#3B8BFF]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <p className="text-xs leading-relaxed text-[#5B6B7F]">
                  This login is for authorized JJUTEXA administrators. If you need access or forgot your credentials, please contact the association leadership.
                </p>
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-[#7A8A9C]">
              © {new Date().getFullYear()} {settings.abbreviation}. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
