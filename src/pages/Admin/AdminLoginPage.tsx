import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import { MediaImage } from '../../components/common/MediaImage';
import { useAppData } from '../../contexts/AppDataContext';

export const AdminLoginPage: React.FC = () => {
  const { settings, adminSession, loginAdmin } = useAppData();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  if (adminSession?.isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password) {
      setError('Please enter your admin username or email and password.');
      return;
    }

    const ok = loginAdmin(identifier, password);
    if (!ok) {
      setError('Invalid email/username or password. Please use an authorized admin account.');
      return;
    }
    navigate('/admin');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#111111] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-300 transition hover:text-[#F06427]"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to Public Website
        </Link>

        <div className="overflow-hidden rounded-3xl border border-neutral-800 bg-white p-7 shadow-2xl sm:p-9">
          <div className="flex flex-col items-center text-center">
            <div className="h-16 w-16 overflow-hidden rounded-full border-2 border-[#F06427] bg-white p-0.5 shadow-sm">
              <MediaImage
                src={settings.logoUrl}
                alt={settings.abbreviation}
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <h1 className="mt-4 font-display text-2xl font-extrabold text-[#111111]">
              {settings.abbreviation} Admin Login
            </h1>
            <p className="mt-1 text-xs text-[#6B7280]">
              {settings.associationName} Management Console
            </p>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-[#F5F5F5] p-3.5 text-xs text-[#111111]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F06427]" />
            <p className="leading-relaxed text-[#6B7280]">
              Authorized JJUTEXA executive administrator sign-in. Public account registration is
              disabled.
            </p>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#111111]">
                Email or Username
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter admin email"
                  autoComplete="username"
                  className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-[#F06427] focus:outline-none focus:ring-2 focus:ring-[#F06427]/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#111111]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-10 text-sm focus:border-[#F06427] focus:outline-none focus:ring-2 focus:ring-[#F06427]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] hover:text-[#111111]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#F06427] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#D9541C]"
            >
              Sign In to Admin Dashboard
            </button>
          </form>

          <p className="mt-6 rounded-2xl border border-neutral-200 bg-[#F5F5F5] p-4 text-center text-xs leading-relaxed text-[#6B7280]">
            Restricted to authorized JJUTEXA executive administrators. Contact association leadership
            if you need access updates.
          </p>
        </div>
      </div>
    </div>
  );
};
