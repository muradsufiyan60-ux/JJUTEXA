import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  IdCard,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { MediaImage } from '../../components/common/MediaImage';
import { useAppData } from '../../contexts/AppDataContext';
import { DEMO_STUDENT_EMAIL, DEMO_STUDENT_PASSWORD } from '../../utils/demoAuth';
import { getPasswordValidationError } from '../../utils/validation';

type AuthMode = 'login' | 'activate';

const inputShellClass =
  'flex items-stretch overflow-hidden rounded-xl border border-white/10 bg-white/[0.045] transition focus-within:border-[#6FB0FF]/70 focus-within:bg-white/[0.065] focus-within:ring-4 focus-within:ring-[#3B8BFF]/10';

const inputClass =
  'w-full bg-transparent px-3.5 py-3 text-sm font-semibold text-white outline-none placeholder:font-medium placeholder:text-slate-500';

const iconPrefixClass =
  'flex items-center border-r border-white/10 bg-white/[0.035] px-3 text-[#8BC2FF]';

const labelClass = 'mb-1.5 block text-sm font-semibold text-slate-100';

export const LoginPage: React.FC = () => {
  const { settings, adminSession, studentSession, login, activateStudentAccount } = useAppData();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (adminSession?.isAuthenticated) {
    return (
      <Navigate
        to={adminSession.mustChangePassword ? '/admin/change-password' : '/admin'}
        replace
      />
    );
  }
  if (studentSession?.isAuthenticated) {
    return <Navigate to="/student/dashboard" replace />;
  }

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setNotice('');
    setShowPassword(false);
  };

  const useDemoAccount = () => {
    setMode('login');
    setIdentifier(DEMO_STUDENT_EMAIL);
    setPassword(DEMO_STUDENT_PASSWORD);
    setError('');
    setNotice('');
  };

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier) {
      setError('Enter your Student ID, university email, or administrator email.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }

    setSubmitting(true);
    const result = await login(cleanIdentifier, password);
    if (!result.ok) {
      setSubmitting(false);
      setError(result.error ?? 'Incorrect credentials. Please check your details and try again.');
      return;
    }

    const destination =
      result.redirectTo ?? (result.role === 'admin' ? '/admin' : '/student/dashboard');
    navigate(destination, { replace: true });
  };

  const handleActivateSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!studentId.trim()) {
      setError('Enter your Student ID (e.g., TEXA/0001/26).');
      return;
    }
    const phoneDigits = phone.replace(/\D/g, '').slice(-9);
    if (phoneDigits.length !== 9) {
      setError('Enter the 9-digit Ethiopian phone number registered with your membership.');
      return;
    }
    const passwordError = getPasswordValidationError(newPassword);
    if (passwordError) {
      setError(passwordError);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The two passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await activateStudentAccount({
      studentId: studentId.trim(),
      phone: `+251${phoneDigits}`,
      password: newPassword,
    });
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? 'We could not activate your account. Please try again.');
      return;
    }

    setIdentifier(result.studentId ?? result.email ?? '');
    setMode('login');
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setNotice('Account activated. Enter your password to sign in with your Student ID.');
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#04101F] text-white">
      {/* Ambient futuristic backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_78%_8%,rgba(59,139,255,0.30),transparent_62%),radial-gradient(ellipse_50%_46%_at_6%_86%,rgba(212,168,83,0.14),transparent_60%),linear-gradient(180deg,#04101F_0%,#07182F_52%,#04101F_100%)]"
      />
      <div aria-hidden className="bg-tech-grid pointer-events-none absolute inset-0 opacity-30" />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-28 top-12 h-96 w-96 rounded-full bg-[#3B8BFF]/20 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-[#D4A853]/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9CCBFF]/60 to-transparent"
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
        {/* Minimal top bar */}
        <header className="flex items-center justify-between gap-3">
          <Link
            to="/"
            className="group inline-flex min-w-0 items-center gap-2.5 sm:gap-3"
            aria-label={`${settings.abbreviation} home`}
          >
            <span className="relative shrink-0">
              <span
                aria-hidden
                className="absolute -inset-1 rounded-2xl bg-[#3B8BFF]/40 opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-100"
              />
              <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-[13px] bg-white p-1 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.9)] ring-1 ring-white/25 transition-transform duration-300 group-hover:scale-[1.04]">
                <MediaImage
                  src={settings.logoUrl}
                  alt={`${settings.abbreviation} Logo`}
                  className="h-full w-full rounded-[9px] object-contain"
                />
              </span>
            </span>
            <span className="min-w-0 leading-none">
              <span className="block truncate bg-gradient-to-r from-white via-white to-[#B9D6FF] bg-clip-text font-display text-[17px] font-extrabold tracking-[-0.02em] text-transparent sm:text-[19px]">
                {settings.abbreviation}
              </span>
              <span className="mt-1.5 hidden items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400 sm:flex">
                <span className="h-1 w-1 rounded-full bg-[#D4A853] shadow-[0_0_8px_rgba(212,168,83,0.9)]" />
                Technology Explorers
              </span>
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/get-your-id"
              className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 backdrop-blur-xl transition hover:border-[#8BC2FF]/35 hover:bg-white/[0.08] hover:text-white sm:inline-flex"
            >
              <IdCard className="h-3.5 w-3.5 text-[#8BC2FF]" />
              Get Your ID
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.08] hover:text-white sm:px-3.5"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="sm:hidden">Home</span>
              <span className="hidden sm:inline">Back to website</span>
            </Link>
          </div>
        </header>

        <main className="flex flex-1 items-center py-7 sm:py-10 lg:py-12">
          <div className="grid w-full gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-12 xl:gap-16">
            {/* Brand / role panel */}
            <div className="order-2 lg:order-1">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8BC2FF] backdrop-blur-sm sm:px-4 sm:py-2 sm:text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                Unified Secure Access
              </span>

              <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:mt-6 sm:text-5xl xl:text-[3.4rem]">
                One secure login.
                <span className="block bg-gradient-to-r from-[#8BC2FF] via-white to-[#D4A853] bg-clip-text text-transparent">
                  Every JJUTEXA role.
                </span>
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300 sm:mt-5 sm:text-base">
                Students sign in with their auto-generated Student ID (e.g., TEXA/0001/26) and
                password. Administrators keep their separate admin login. We verify your account,
                identify your role and open the right dashboard automatically.
              </p>

              <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2">
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-xl">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#3B8BFF]/25 bg-[#3B8BFF]/15 text-[#8BC2FF]">
                      <GraduationCap className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white">Students</p>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8BC2FF]">
                        Student ID + password
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-400">
                    Approved members open their personalized dashboard, profile and digital
                    membership ID.
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold text-slate-300">
                    <IdCard className="h-3 w-3 text-[#8BC2FF]" /> Student Dashboard
                  </span>
                </div>

                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-xl">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#D4A853]/25 bg-[#D4A853]/10 text-[#E7C97A]">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white">Administrators</p>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E7C97A]">
                        Admin username + password
                      </p>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-400">
                    Authorized administrators open the console to manage applications, approvals
                    and website content.
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-semibold text-slate-300">
                    <LayoutDashboard className="h-3 w-3 text-[#E7C97A]" /> Admin Console
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[11px] leading-relaxed text-slate-400 backdrop-blur-sm sm:mt-6 sm:text-xs">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5BE38B]" />
                <span>
                  Role-based access control · scrypt password hashing · expiring httpOnly session
                  cookies · automatic student/admin routing
                </span>
              </div>
            </div>

            {/* Unified auth card */}
            <div className="order-1 mx-auto w-full max-w-xl lg:order-2 lg:mx-0 lg:max-w-none">
              <div className="relative">
                <div
                  aria-hidden
                  className="absolute -inset-3 rounded-[2.1rem] bg-gradient-to-br from-[#3B8BFF]/30 via-transparent to-[#D4A853]/20 blur-2xl"
                />
                <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-white/[0.06] p-1.5 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)] backdrop-blur-2xl">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#9CCBFF]/80 to-transparent"
                  />
                  <div className="relative rounded-[1.35rem] border border-white/[0.07] bg-[#07182F]/80 p-5 sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#4F9BFF,#2F6BD8)] text-white shadow-[0_12px_28px_-12px_rgba(59,139,255,0.95),inset_0_1px_0_rgba(255,255,255,0.25)]">
                          {mode === 'login' ? (
                            <KeyRound className="h-5 w-5" />
                          ) : (
                            <UserRound className="h-5 w-5" />
                          )}
                        </span>
                        <div>
                          <h2 className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
                            {mode === 'login' ? 'Login' : 'Activate Student Account'}
                          </h2>
                          <p className="mt-0.5 text-xs font-medium text-slate-400">
                            {settings.abbreviation} · Students &amp; Administrators
                          </p>
                        </div>
                      </div>
                      <span className="hidden items-center gap-1.5 rounded-full border border-[#5BE38B]/25 bg-[#5BE38B]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#9BF0BE] sm:inline-flex">
                        <Lock className="h-3 w-3" /> Secure
                      </span>
                    </div>

                    {mode === 'login' ? (
                      <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4 sm:mt-7" noValidate>
                        {notice && (
                          <div
                            role="status"
                            className="flex items-start gap-2.5 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-3 text-xs font-semibold leading-relaxed text-emerald-200"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                            {notice}
                          </div>
                        )}

                        <div>
                          <label htmlFor="login-identifier" className={labelClass}>
                            Student ID or admin username
                          </label>
                          <div className={inputShellClass}>
                            <span className={iconPrefixClass}>
                              <UserRound className="h-4 w-4" />
                            </span>
                            <input
                              id="login-identifier"
                              name="identifier"
                              type="text"
                              value={identifier}
                              onChange={(e) => setIdentifier(e.target.value)}
                              className={inputClass}
                              placeholder="TEXA/0001/26 or admin username"
                              autoComplete="username"
                              autoCapitalize="characters"
                              spellCheck={false}
                            />
                          </div>
                          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
                            Students use their auto-generated Student ID (e.g., TEXA/0001/26) or
                            registered university email. Administrators use their admin username
                            or email.
                          </p>
                        </div>

                        <div>
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <label htmlFor="login-password" className={`${labelClass} mb-0`}>
                              Password
                            </label>
                            <span className="text-[11px] font-medium text-slate-400">
                              Forgot it? Contact the Executive Committee.
                            </span>
                          </div>
                          <div className={inputShellClass}>
                            <span className={iconPrefixClass}>
                              <Lock className="h-4 w-4" />
                            </span>
                            <input
                              id="login-password"
                              name="password"
                              type={showPassword ? 'text' : 'password'}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              className={inputClass}
                              placeholder="Enter your password"
                              autoComplete="current-password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              className="flex items-center px-3 text-slate-400 transition hover:text-white"
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              aria-pressed={showPassword}
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {error && (
                          <div
                            role="alert"
                            className="flex items-start gap-2.5 rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-3 text-xs font-semibold leading-relaxed text-red-200"
                          >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            {error}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={submitting}
                          className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[linear-gradient(135deg,#4F9BFF_0%,#3B8BFF_45%,#2F6BD8_100%)] px-5 py-3.5 text-sm font-bold text-white shadow-[0_18px_38px_-16px_rgba(59,139,255,0.95),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-inset ring-white/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_22px_44px_-16px_rgba(59,139,255,1)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                            </>
                          ) : (
                            <>
                              Login
                              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                            </>
                          )}
                        </button>

                        <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.035] px-3.5 py-3 text-[11px] leading-relaxed text-slate-400">
                          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC2FF]" />
                          <span>
                            Your role is detected automatically after authentication. Students go
                            to their personal dashboard; administrators go to the admin console.
                          </span>
                        </div>
                      </form>
                    ) : (
                      <form
                        onSubmit={handleActivateSubmit}
                        className="mt-6 space-y-4 sm:mt-7"
                        noValidate
                      >
                        <div className="flex items-start gap-2.5 rounded-xl border border-[#3B8BFF]/25 bg-[#3B8BFF]/10 px-3.5 py-3 text-xs leading-relaxed text-[#B9D6FF]">
                          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#8BC2FF]" />
                          <span>
                            Approved before password login was introduced? Verify your Student ID
                            (e.g., TEXA/0001/26) and registered phone number once to set your
                            account password.
                          </span>
                        </div>

                        <div>
                          <label htmlFor="student-id" className={labelClass}>
                            Student ID
                          </label>
                          <div className={inputShellClass}>
                            <span className={iconPrefixClass}>
                              <IdCard className="h-4 w-4" />
                            </span>
                            <input
                              id="student-id"
                              name="studentId"
                              type="text"
                              value={studentId}
                              onChange={(e) => setStudentId(e.target.value)}
                              className={`${inputClass} tracking-wide`}
                              placeholder="TEXA/0001/26"
                              autoComplete="username"
                              autoCapitalize="characters"
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="student-phone" className={labelClass}>
                            Registered phone number
                          </label>
                          <div className={inputShellClass}>
                            <span className="flex items-center gap-1.5 border-r border-white/10 bg-white/[0.035] px-3 text-sm font-bold text-slate-100">
                              <Phone className="h-3.5 w-3.5 text-[#8BC2FF]" />
                              +251
                            </span>
                            <input
                              id="student-phone"
                              name="phone"
                              type="tel"
                              inputMode="numeric"
                              value={phone}
                              onChange={(e) => {
                                let digits = e.target.value.replace(/\D/g, '');
                                if (digits.startsWith('251')) digits = digits.slice(3);
                                if (digits.startsWith('0')) digits = digits.slice(1);
                                setPhone(digits.slice(0, 9));
                              }}
                              className={`${inputClass} tracking-wide`}
                              placeholder="91 100 0001"
                              autoComplete="tel-national"
                            />
                          </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="student-new-password" className={labelClass}>
                              Create password
                            </label>
                            <div className={inputShellClass}>
                              <input
                                id="student-new-password"
                                name="newPassword"
                                type={showPassword ? 'text' : 'password'}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className={inputClass}
                                placeholder="At least 8 characters"
                                autoComplete="new-password"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="flex items-center px-3 text-slate-400 transition hover:text-white"
                                aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                              >
                                {showPassword ? (
                                  <EyeOff className="h-4 w-4" />
                                ) : (
                                  <Eye className="h-4 w-4" />
                                )}
                              </button>
                            </div>
                          </div>
                          <div>
                            <label htmlFor="student-confirm-password" className={labelClass}>
                              Confirm password
                            </label>
                            <div className={inputShellClass}>
                              <input
                                id="student-confirm-password"
                                name="confirmPassword"
                                type={showPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className={inputClass}
                                placeholder="Repeat password"
                                autoComplete="new-password"
                              />
                            </div>
                          </div>
                        </div>
                        <p className="text-[11px] leading-relaxed text-slate-400">
                          Use at least 8 characters with both letters and numbers. Your password
                          cannot be the same as your email address.
                        </p>

                        {error && (
                          <div
                            role="alert"
                            className="flex items-start gap-2.5 rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-3 text-xs font-semibold leading-relaxed text-red-200"
                          >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            {error}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={submitting}
                          className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.08] px-5 py-3.5 text-sm font-bold text-white backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8BC2FF]/40 hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" /> Activating account…
                            </>
                          ) : (
                            <>
                              <UserRound className="h-4 w-4" /> Activate account
                            </>
                          )}
                        </button>
                      </form>
                    )}

                    <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.035] px-3.5 py-3 text-center text-[11px] leading-relaxed text-slate-400">
                      {mode === 'login' ? (
                        <>
                          First time logging in on an older approved record?{' '}
                          <button
                            type="button"
                            onClick={() => switchMode('activate')}
                            className="font-bold text-[#8BC2FF] underline-offset-2 transition hover:text-white hover:underline"
                          >
                            Activate your account
                          </button>
                        </>
                      ) : (
                        <>
                          Already activated your account?{' '}
                          <button
                            type="button"
                            onClick={() => switchMode('login')}
                            className="font-bold text-[#8BC2FF] underline-offset-2 transition hover:text-white hover:underline"
                          >
                            Back to Login
                          </button>
                        </>
                      )}
                    </div>

                    {mode === 'login' && (
                      <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.035] p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                          Demo student account
                        </p>
                        <p className="mt-1.5 break-words text-xs leading-relaxed text-slate-400">
                          Email{' '}
                          <span className="font-mono font-semibold text-slate-100">
                            {DEMO_STUDENT_EMAIL}
                          </span>{' '}
                          · password{' '}
                          <span className="font-mono font-semibold text-slate-100">
                            {DEMO_STUDENT_PASSWORD}
                          </span>
                        </p>
                        <button
                          type="button"
                          onClick={useDemoAccount}
                          className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#8BC2FF] transition hover:text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Use demo credentials
                        </button>
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-slate-500">
                      <Lock className="h-3 w-3 shrink-0" /> Protected by encrypted password hashing
                      and expiring session cookies
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-xs text-slate-400">
                <Link
                  to="/membership"
                  className="font-semibold text-[#8BC2FF] underline-offset-2 transition hover:text-white hover:underline"
                >
                  Apply for membership
                </Link>
                <span className="hidden h-1 w-1 rounded-full bg-slate-600 sm:inline-block" />
                <Link
                  to="/get-your-id"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#8BC2FF] underline-offset-2 transition hover:text-white hover:underline"
                >
                  <QrCode className="h-3.5 w-3.5" /> Get Your ID
                </Link>
                <span className="hidden h-1 w-1 rounded-full bg-slate-600 sm:inline-block" />
                <Link
                  to="/contact"
                  className="font-semibold text-[#8BC2FF] underline-offset-2 transition hover:text-white hover:underline"
                >
                  Need help?
                </Link>
              </div>
            </div>
          </div>
        </main>

        <footer className="flex flex-col items-center justify-between gap-2 border-t border-white/[0.06] pt-4 text-center text-[10px] font-medium text-slate-500 sm:flex-row sm:text-left">
          <span>
            © {new Date().getFullYear()} {settings.abbreviation}. All rights reserved.
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck className="h-3.5 w-3.5 text-[#5BE38B]" />
            Jigjiga University · Institute of Technology
          </span>
        </footer>
      </div>
    </div>
  );
};
