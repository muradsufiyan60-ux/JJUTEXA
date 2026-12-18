import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  IdCard,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { DEMO_STUDENT_EMAIL, DEMO_STUDENT_PASSWORD } from '../../utils/demoAuth';
import {
  getPasswordValidationError,
  isValidEmail,
} from '../../utils/validation';

type AuthMode = 'login' | 'activate';

const PERKS = [
  {
    icon: <IdCard className="h-4 w-4" />,
    title: 'Personal student dashboard',
    text: 'View your membership profile, status and digital ID in one place.',
  },
  {
    icon: <QrCode className="h-4 w-4" />,
    title: 'QR-verifiable membership ID',
    text: 'Download a print-ready PDF or high-resolution PNG at any time.',
  },
  {
    icon: <BadgeCheck className="h-4 w-4" />,
    title: 'Manage your profile',
    text: 'Keep your photo, department, phone and course details up to date.',
  },
];

const inputShellClass =
  'flex items-stretch overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition focus-within:border-[#3B8BFF] focus-within:ring-4 focus-within:ring-[#3B8BFF]/10';

export const StudentLoginPage: React.FC = () => {
  const { loginStudent, activateStudentAccount, studentSession, settings } = useAppData();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
    setEmail(DEMO_STUDENT_EMAIL);
    setPassword(DEMO_STUDENT_PASSWORD);
    setError('');
    setNotice('');
  };

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Enter your registered university email address.');
      return;
    }
    if (!isValidEmail(cleanEmail)) {
      setError('Enter a valid university email address, e.g. your.name@jju.edu.et.');
      return;
    }
    if (!password) {
      setError('Enter your account password.');
      return;
    }

    setSubmitting(true);
    const result = await loginStudent(cleanEmail, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? 'We could not log you in. Please check your details.');
      return;
    }
    navigate('/student/dashboard', { replace: true });
  };

  const handleActivateSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!studentId.trim()) {
      setError('Enter your student ID number.');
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

    setEmail(result.email ?? '');
    setMode('login');
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setNotice('Account activated. Log in with your university email and new password.');
  };

  return (
    <div className="relative overflow-hidden bg-[#08172C] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_78%_12%,rgba(59,139,255,0.28),transparent_62%),radial-gradient(ellipse_55%_45%_at_10%_88%,rgba(212,168,83,0.12),transparent_60%)]" />
      <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-30" />
      <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-[#3B8BFF]/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:py-24">
        {/* Brand / value panel */}
        <div className="order-2 lg:order-1">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-2 text-xs font-semibold text-[#8BC2FF] backdrop-blur-sm">
            <GraduationCap className="h-3.5 w-3.5" />
            Student Portal · Secure Login
          </span>

          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
            Your JJUTEXA
            <span className="block bg-gradient-to-r from-[#8BC2FF] via-white to-[#D4A853] bg-clip-text text-transparent">
              student dashboard
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300">
            Log in with the university email address registered on your membership application and
            your account password. Approved members can view and manage their profile, preview
            their JJUTEXA membership ID and download it as PDF or PNG.
          </p>

          <ul className="mt-9 space-y-4">
            {PERKS.map((perk) => (
              <li key={perk.title} className="flex items-start gap-3.5">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-[#8BC2FF] backdrop-blur-sm">
                  {perk.icon}
                </span>
                <div>
                  <p className="text-sm font-bold text-white">{perk.title}</p>
                  <p className="mt-0.5 text-sm text-slate-400">{perk.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-xs leading-relaxed text-slate-300 backdrop-blur-sm">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5BE38B]" />
            <span>
              Only students with an admin-approved membership can log in. Passwords are stored as
              salted scrypt hashes, and sessions are protected by httpOnly cookies that expire
              automatically.
            </span>
          </div>
        </div>

        {/* Auth card */}
        <div className="relative order-1 mx-auto w-full max-w-xl lg:order-2 lg:mx-0 lg:max-w-none">
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#3B8BFF]/25 via-transparent to-[#D4A853]/20 blur-2xl" />
          <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-white/[0.06] p-1.5 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
            <div className="rounded-[1.35rem] bg-white p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B1F3B] text-white shadow-lg shadow-[#0B1F3B]/25">
                    <KeyRound className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-[#0B1F3B]">
                      {mode === 'login' ? 'Student Login' : 'Activate Student Account'}
                    </h2>
                    <p className="text-xs font-medium text-[#51657B]">
                      {settings.abbreviation} · Jigjiga University
                    </p>
                  </div>
                </div>
                <span className="hidden items-center gap-1.5 rounded-full border border-[#3B8BFF]/20 bg-[#EEF5FF] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#2F74DB] sm:inline-flex">
                  <Lock className="h-3 w-3" /> Secure
                </span>
              </div>

              {mode === 'login' ? (
                <form onSubmit={handleLoginSubmit} className="mt-7 space-y-4" noValidate>
                  {notice && (
                    <div
                      role="status"
                      className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-semibold leading-relaxed text-emerald-800"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                      {notice}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="student-email"
                      className="mb-1.5 block text-sm font-bold text-[#0B1F3B]"
                    >
                      University email address
                    </label>
                    <div className={inputShellClass}>
                      <span className="flex items-center border-r border-slate-200 bg-[#F6F8FB] px-3 text-[#3B8BFF]">
                        <Mail className="h-4 w-4" />
                      </span>
                      <input
                        id="student-email"
                        name="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-3 text-sm font-semibold text-[#0B1F3B] outline-none placeholder:font-medium placeholder:text-slate-400"
                        placeholder="your.name@jju.edu.et"
                        autoComplete="email"
                        autoCapitalize="none"
                        spellCheck={false}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-[#7A8A9C]">
                      Use the email address registered on your membership application.
                    </p>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="student-password" className="block text-sm font-bold text-[#0B1F3B]">
                        Password
                      </label>
                      <span className="text-[11px] font-medium text-[#7A8A9C]">
                        Forgot it? Contact the Executive Committee.
                      </span>
                    </div>
                    <div className={inputShellClass}>
                      <span className="flex items-center border-r border-slate-200 bg-[#F6F8FB] px-3 text-[#3B8BFF]">
                        <Lock className="h-4 w-4" />
                      </span>
                      <input
                        id="student-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-3.5 py-3 text-sm font-semibold text-[#0B1F3B] outline-none placeholder:font-medium placeholder:text-slate-400"
                        placeholder="Enter your password"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="flex items-center px-3 text-[#51657B] transition hover:text-[#0B1F3B]"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-semibold leading-relaxed text-red-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B8BFF] px-5 py-3.5 text-sm font-bold text-white shadow-[0_18px_36px_-16px_rgba(59,139,255,0.95)] transition-all hover:-translate-y-0.5 hover:bg-[#2F74DB] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Logging in…
                      </>
                    ) : (
                      <>
                        Login to my dashboard{' '}
                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleActivateSubmit} className="mt-7 space-y-4" noValidate>
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#3B8BFF]/20 bg-[#EEF5FF] px-3.5 py-3 text-xs leading-relaxed text-[#274A7A]">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                    <span>
                      Approved before password login was introduced? Verify your student ID and
                      registered phone number once to set your account password.
                    </span>
                  </div>

                  <div>
                    <label
                      htmlFor="student-id"
                      className="mb-1.5 block text-sm font-bold text-[#0B1F3B]"
                    >
                      Student ID number
                    </label>
                    <div className={inputShellClass}>
                      <span className="flex items-center border-r border-slate-200 bg-[#F6F8FB] px-3 text-[#3B8BFF]">
                        <IdCard className="h-4 w-4" />
                      </span>
                      <input
                        id="student-id"
                        name="studentId"
                        type="text"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        className="w-full px-3.5 py-3 text-sm font-semibold tracking-wide text-[#0B1F3B] outline-none placeholder:font-medium placeholder:text-slate-400"
                        placeholder="JJU/0101/16"
                        autoComplete="username"
                        autoCapitalize="characters"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="student-phone"
                      className="mb-1.5 block text-sm font-bold text-[#0B1F3B]"
                    >
                      Registered phone number
                    </label>
                    <div className={inputShellClass}>
                      <span className="flex items-center gap-1.5 border-r border-slate-200 bg-[#F6F8FB] px-3 text-sm font-bold text-[#0B1F3B]">
                        <Phone className="h-3.5 w-3.5 text-[#3B8BFF]" />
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
                        className="w-full px-3.5 py-3 text-sm font-semibold tracking-wide text-[#0B1F3B] outline-none placeholder:font-medium placeholder:text-slate-400"
                        placeholder="91 100 0001"
                        autoComplete="tel-national"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="student-new-password"
                        className="mb-1.5 block text-sm font-bold text-[#0B1F3B]"
                      >
                        Create password
                      </label>
                      <div className={inputShellClass}>
                        <input
                          id="student-new-password"
                          name="newPassword"
                          type={showPassword ? 'text' : 'password'}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3.5 py-3 text-sm font-semibold text-[#0B1F3B] outline-none placeholder:font-medium placeholder:text-slate-400"
                          placeholder="At least 8 characters"
                          autoComplete="new-password"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="flex items-center px-3 text-[#51657B] transition hover:text-[#0B1F3B]"
                          aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label
                        htmlFor="student-confirm-password"
                        className="mb-1.5 block text-sm font-bold text-[#0B1F3B]"
                      >
                        Confirm password
                      </label>
                      <div className={inputShellClass}>
                        <input
                          id="student-confirm-password"
                          name="confirmPassword"
                          type={showPassword ? 'text' : 'password'}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full px-3.5 py-3 text-sm font-semibold text-[#0B1F3B] outline-none placeholder:font-medium placeholder:text-slate-400"
                          placeholder="Repeat password"
                          autoComplete="new-password"
                        />
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#7A8A9C]">
                    Use at least 8 characters with both letters and numbers. Your password cannot
                    be the same as your email address.
                  </p>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-xs font-semibold leading-relaxed text-red-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3B] px-5 py-3.5 text-sm font-bold text-white shadow-[0_18px_36px_-16px_rgba(11,31,59,0.95)] transition-all hover:-translate-y-0.5 hover:bg-[#132B4D] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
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

              <div className="mt-5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-3 text-center text-xs text-[#51657B]">
                {mode === 'login' ? (
                  <>
                    First time logging in on an older approved record?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('activate')}
                      className="font-bold text-[#3B8BFF] underline-offset-2 hover:underline"
                    >
                      Activate your account
                    </button>
                  </>
                ) : (
                  <>
                    Already set your password?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-bold text-[#3B8BFF] underline-offset-2 hover:underline"
                    >
                      Back to Student Login
                    </button>
                  </>
                )}
              </div>

              {mode === 'login' && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#51657B]">
                    Demo student account
                  </p>
                  <p className="mt-1.5 break-words text-xs leading-relaxed text-[#51657B]">
                    Email{' '}
                    <span className="font-mono font-semibold text-[#0B1F3B]">
                      {DEMO_STUDENT_EMAIL}
                    </span>{' '}
                    · password{' '}
                    <span className="font-mono font-semibold text-[#0B1F3B]">
                      {DEMO_STUDENT_PASSWORD}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={useDemoAccount}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#3B8BFF] hover:text-[#2F74DB]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Use demo credentials
                  </button>
                </div>
              )}

              <div className="mt-5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#7A8A9C]">
                <Lock className="h-3 w-3" /> Protected by encrypted password hashing and expiring
                session cookies
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-xs text-slate-400">
            <Link
              to="/membership"
              className="font-semibold text-[#8BC2FF] underline-offset-2 hover:underline"
            >
              Apply for membership
            </Link>
            <span className="hidden h-1 w-1 rounded-full bg-slate-600 sm:inline-block" />
            <Link
              to="/get-your-id"
              className="font-semibold text-[#8BC2FF] underline-offset-2 hover:underline"
            >
              Get Your ID
            </Link>
            <span className="hidden h-1 w-1 rounded-full bg-slate-600 sm:inline-block" />
            <Link
              to="/contact"
              className="font-semibold text-[#8BC2FF] underline-offset-2 hover:underline"
            >
              Need help?
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
