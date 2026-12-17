import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Fingerprint,
  IdCard,
  Loader2,
  Lock,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';

const PERKS = [
  {
    icon: <IdCard className="h-4 w-4" />,
    title: 'One premium digital ID',
    text: 'A permanent, uniquely numbered membership credential.',
  },
  {
    icon: <QrCode className="h-4 w-4" />,
    title: 'QR-verifiable',
    text: 'Every card carries a unique code for instant verification.',
  },
  {
    icon: <BadgeCheck className="h-4 w-4" />,
    title: 'Download ready',
    text: 'Export a print-ready PDF or a high-resolution PNG.',
  },
];

export const MemberLoginPage: React.FC = () => {
  const { loginStudent, studentSession, settings } = useAppData();
  const navigate = useNavigate();
  const [studentId, setStudentId] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (studentSession?.isAuthenticated) {
    return <Navigate to="/member" replace />;
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (!studentId.trim()) {
      setError('Enter your student ID to continue.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 9) {
      setError('Enter the phone number registered with your membership.');
      return;
    }
    setSubmitting(true);
    void (async () => {
      const result = await loginStudent(studentId, `+251${phone.replace(/\D/g, '').slice(-9)}`);
      setSubmitting(false);
      if (!result.ok) {
        setError(result.error ?? 'We could not verify those details.');
        return;
      }
      navigate('/member', { replace: true });
    })();
  };

  const useDemoAccount = () => {
    setStudentId('JJU/0101/16');
    setPhone('911000001');
    setError('');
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
            <Sparkles className="h-3.5 w-3.5" />
            Get Your ID · Digital Membership
          </span>

          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
            Your JJUTEXA
            <span className="block bg-gradient-to-r from-[#8BC2FF] via-white to-[#D4A853] bg-clip-text text-transparent">
              digital ID card
            </span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300">
            Only students whose membership application has been approved can sign in. Once approved,
            your standard JJUTEXA digital ID is issued automatically — verify your student ID and
            registered phone to open and download it as PDF or PNG.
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

          <div className="mt-9 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-slate-300 backdrop-blur-sm">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#5BE38B]" />
            Only students with an admin-approved membership can get their standard ID. Sessions
            are token-protected and expire automatically.
          </div>
        </div>

        {/* Sign-in card */}
        <div className="relative order-1 mx-auto w-full max-w-xl lg:order-2 lg:mx-0 lg:max-w-none">
          <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#3B8BFF]/25 via-transparent to-[#D4A853]/20 blur-2xl" />
          <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-white/[0.06] p-1.5 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
            <div className="rounded-[1.35rem] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#0B1F3B] text-white shadow-lg shadow-[#0B1F3B]/25">
                  <Fingerprint className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[#0B1F3B]">Get Your ID</h2>
                  <p className="text-xs font-medium text-[#51657B]">
                    {settings.abbreviation} · Jigjiga University
                  </p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
                <div>
                  <label htmlFor="member-student-id" className="mb-1.5 block text-sm font-bold text-[#0B1F3B]">
                    Student ID number
                  </label>
                  <div className="flex items-stretch overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition focus-within:border-[#3B8BFF] focus-within:ring-4 focus-within:ring-[#3B8BFF]/10">
                    <span className="flex items-center border-r border-slate-200 bg-[#F6F8FB] px-3 text-[#3B8BFF]">
                      <IdCard className="h-4 w-4" />
                    </span>
                    <input
                      id="member-student-id"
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
                  <label htmlFor="member-phone" className="mb-1.5 block text-sm font-bold text-[#0B1F3B]">
                    Registered phone number
                  </label>
                  <div className="flex items-stretch overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition focus-within:border-[#3B8BFF] focus-within:ring-4 focus-within:ring-[#3B8BFF]/10">
                    <span className="flex items-center gap-1.5 border-r border-slate-200 bg-[#F6F8FB] px-3 text-sm font-bold text-[#0B1F3B]">
                      <Phone className="h-3.5 w-3.5 text-[#3B8BFF]" />
                      +251
                    </span>
                    <input
                      id="member-phone"
                      type="tel"
                      inputMode="numeric"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                      className="w-full px-3.5 py-3 text-sm font-semibold tracking-wide text-[#0B1F3B] outline-none placeholder:font-medium placeholder:text-slate-400"
                      placeholder="91 100 0001"
                      autoComplete="tel-national"
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-[#7A8A9C]">
                    Used to confirm it is really you. It was captured on your membership application.
                  </p>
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
                      <Loader2 className="h-4 w-4 animate-spin" /> Verifying…
                    </>
                  ) : (
                    <>
                      Get my ID <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#7A8A9C]">
                <Lock className="h-3 w-3" /> Protected by token-based, expiring sessions
              </div>

              <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#51657B]">
                  Prototype demo access
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#51657B]">
                  Try an approved member: <span className="font-mono font-semibold text-[#0B1F3B]">JJU/0101/16</span>{' '}
                  · phone <span className="font-mono font-semibold text-[#0B1F3B]">911000001</span>
                </p>
                <button
                  type="button"
                  onClick={useDemoAccount}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#3B8BFF] hover:text-[#2F74DB]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" /> Use demo credentials
                </button>
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-slate-400">
            Not a member yet?{' '}
            <Link to="/membership" className="font-semibold text-[#8BC2FF] underline-offset-2 hover:underline">
              Apply for membership
            </Link>{' '}
            ·{' '}
            <Link to="/membership" className="font-semibold text-[#8BC2FF] underline-offset-2 hover:underline">
              Check application status
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
