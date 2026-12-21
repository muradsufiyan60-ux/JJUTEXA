import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  ClipboardCheck,
  Download,
  IdCard,
  KeyRound,
  Loader2,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import type { MembershipApplication } from '../../types';

const STEPS = [
  {
    icon: <ClipboardCheck className="h-5 w-5" />,
    title: '1 · Apply for membership',
    text: 'Submit your Student Membership Application with your university email and a password.',
  },
  {
    icon: <UserCheck className="h-5 w-5" />,
    title: '2 · Admin approval',
    text: 'Once the Executive Committee approves your application, your standard JJUTEXA digital ID is issued automatically.',
  },
  {
    icon: <KeyRound className="h-5 w-5" />,
    title: '3 · Secure Login',
    text: 'Sign in on the Login page with your Student ID (e.g., TEXA/0001/26) and password to open your Student Dashboard.',
  },
  {
    icon: <Download className="h-5 w-5" />,
    title: '4 · Preview & download',
    text: 'View your card, personalize your profile and download a print-ready PDF or PNG.',
  },
];

export const GetYourIdPage: React.FC = () => {
  const { lookupApplication, studentSession } = useAppData();
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MembershipApplication | null>(null);

  const isAuthenticated = Boolean(studentSession?.isAuthenticated);

  const handleCheck = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      setResult(await lookupApplication(query.trim()));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative overflow-hidden bg-[#08172C] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_82%_12%,rgba(59,139,255,0.28),transparent_62%),radial-gradient(ellipse_50%_50%_at_8%_88%,rgba(212,168,83,0.13),transparent_60%)]" />
      <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-30" />
      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#D4A853]/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Intro */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-2 text-xs font-semibold text-[#8BC2FF] backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Get Your ID · Digital Membership Credential
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
              Your JJUTEXA
              <span className="block bg-gradient-to-r from-[#8BC2FF] via-white to-[#D4A853] bg-clip-text text-transparent">
                digital ID card
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-300">
              Get Your ID is the credential journey for approved members. Check your application
              status here, then use the separate Login page with your Student ID to open your
              personalized dashboard and download your card.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={isAuthenticated ? '/student/dashboard' : '/login'}
                className="group inline-flex items-center gap-2 rounded-xl bg-[#3B8BFF] px-5 py-3 text-sm font-bold text-white shadow-[0_18px_36px_-16px_rgba(59,139,255,0.95)] transition-all hover:-translate-y-0.5 hover:bg-[#2F74DB]"
              >
                <KeyRound className="h-4 w-4" />
                {isAuthenticated ? 'Open my dashboard' : 'Login'}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                to="/membership"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/30 hover:bg-white/[0.12]"
              >
                <ClipboardCheck className="h-4 w-4 text-[#8BC2FF]" />
                Apply for membership
              </Link>
            </div>

            <div className="mt-9 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-xs leading-relaxed text-slate-300 backdrop-blur-sm">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#5BE38B]" />
              <span>
                Only approved members are issued a digital ID. Pending and rejected applications
                cannot access a card, and approval is checked again on every protected request.
              </span>
            </div>
          </div>

          {/* Status check + steps */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-white/10 bg-white/[0.055] p-1.5 shadow-[0_36px_80px_-40px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
              <div className="rounded-[1.35rem] bg-white p-6 text-[#0B1F3B] sm:p-7">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0B1F3B] text-white shadow-lg shadow-[#0B1F3B]/25">
                    <IdCard className="h-5 w-5" />
                  </span>
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-[#0B1F3B]">
                      Get Your ID — check eligibility
                    </h2>
                    <p className="mt-0.5 text-xs font-medium text-[#51657B]">
                      Enter your Membership ID or application reference number to see if your ID is
                      ready.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleCheck} className="mt-6 space-y-3" noValidate>
                  <label htmlFor="get-id-query" className="block text-sm font-bold text-[#0B1F3B]">
                    Membership ID or reference number
                  </label>
                  <div className="flex flex-col gap-2.5 sm:flex-row">
                    <div className="flex flex-1 items-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition focus-within:border-[#3B8BFF] focus-within:ring-4 focus-within:ring-[#3B8BFF]/10">
                      <span className="flex items-center border-r border-slate-200 bg-[#F6F8FB] px-3 text-[#3B8BFF]">
                        <Search className="h-4 w-4" />
                      </span>
                      <input
                        id="get-id-query"
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="w-full px-3.5 py-3 text-sm font-semibold text-[#0B1F3B] outline-none placeholder:font-medium placeholder:text-slate-400"
                        placeholder="e.g. TEXA/0001/26 or JJUTEXA-2026-1001"
                        autoCapitalize="characters"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading || !query.trim()}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0B1F3B] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#132B4D] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Search className="h-4 w-4" />
                      )}
                      Check status
                    </button>
                  </div>
                </form>

                {searched && !loading && (
                  <div className="mt-5" aria-live="polite">
                    {!result ? (
                      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs font-semibold leading-relaxed text-amber-900">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        No membership application matched that Membership ID or reference number.
                        Check the spelling or apply for membership.
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A8A9C]">
                              Application found
                            </p>
                            <h3 className="mt-1 text-lg font-extrabold text-[#0B1F3B]">
                              {result.fullName}
                            </h3>
                            <p className="text-sm text-[#5B6B7F]">
                              {result.membershipId ?? result.referenceNumber} · {result.department}
                            </p>
                          </div>
                          <StatusBadge status={result.status} />
                        </div>

                        {result.status === 'Approved' && (
                          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#3B8BFF]/25 bg-[#EEF5FF] p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-2.5">
                              <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3B8BFF]" />
                              <div>
                                <p className="text-sm font-bold text-[#0B1F3B]">
                                  Your digital ID has been issued
                                </p>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#51657B]">
                                  {result.membershipId ? (
                                    <>
                                      Your membership ID is{' '}
                                      <span className="font-mono font-bold text-[#0B1F3B]">
                                        {result.membershipId}
                                      </span>
                                      .{' '}
                                    </>
                                  ) : null}
                                  Your standard ID was issued automatically on approval. Use the
                                  separate Login page to open your dashboard and download it.
                                </p>
                              </div>
                            </div>
                            <Link
                              to={isAuthenticated ? '/student/dashboard' : '/login'}
                              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0B1F3B] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[#132B4D]"
                            >
                              <KeyRound className="h-3.5 w-3.5" />
                              {isAuthenticated ? 'Open Dashboard' : 'Login'}
                              <ArrowRight className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        )}

                        {result.status === 'Pending' && (
                          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium leading-relaxed text-amber-900">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            Your application is still waiting for admin approval. Get Your ID
                            becomes available automatically as soon as your registration is
                            approved — your standard digital ID is issued at that moment.
                          </div>
                        )}

                        {result.status === 'Rejected' && (
                          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium leading-relaxed text-red-800">
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                            This application was not approved, so a digital ID cannot be issued.
                            Please contact the Executive Committee if you believe this is a
                            mistake.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {STEPS.map((step) => (
                <div
                  key={step.title}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-sm"
                >
                  <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-[#8BC2FF]">
                    {step.icon}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-white">{step.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <QrCode className="h-3.5 w-3.5 text-[#8BC2FF]" /> QR-verifiable credential
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#5BE38B]" /> Approval-gated access
              </span>
              <Link
                to="/contact"
                className="font-semibold text-[#8BC2FF] underline-offset-2 hover:underline"
              >
                Need help? Contact us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
