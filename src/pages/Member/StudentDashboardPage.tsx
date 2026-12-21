import React, { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  Copy,
  Download,
  FileText,
  GraduationCap,
  IdCard,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { MediaImage } from '../../components/common/MediaImage';
import { DigitalIdCard } from '../../components/member/DigitalIdCard';
import {
  ProfileCompletionForm,
  type ProfileFormValues,
} from '../../components/member/ProfileCompletionForm';
import { cardFileBaseName, downloadCardImage, downloadCardPdf } from '../../services/cardExport';
import type { StudentGender } from '../../types';
import { formatDateTime, formatDisplayDate } from '../../utils/date';
import { STANDARD_ID_COURSE, STANDARD_ID_PHOTO } from '../../utils/memberCard';
import { formatEthiopianPhone } from '../../utils/validation';

type DashboardTab = 'overview' | 'card' | 'profile';

const TABS: Array<{ id: DashboardTab; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'card', label: 'My ID Card', icon: <IdCard className="h-4 w-4" /> },
  { id: 'profile', label: 'Profile', icon: <UserRound className="h-4 w-4" /> },
];

const DetailRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}> = ({ icon, label, value }) => (
  <div className="flex items-start gap-3 py-3">
    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF5FF] text-[#3B8BFF]">
      {icon}
    </span>
    <div className="min-w-0">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A8A9C]">{label}</p>
      <div className="mt-0.5 break-words text-sm font-semibold text-[#0B1F3B]">{value}</div>
    </div>
  </div>
);

const StatTile: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  hint?: string;
}> = ({ icon, label, value, hint }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_40px_-30px_rgba(11,31,59,0.55)] sm:p-5">
    <div className="flex items-center gap-2.5">
      <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#3B8BFF]">
        {icon}
      </span>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#7A8A9C]">{label}</p>
    </div>
    <div className="mt-3 text-lg font-extrabold leading-tight text-[#0B1F3B]">{value}</div>
    {hint && <p className="mt-1 text-[11px] font-medium text-[#7A8A9C]">{hint}</p>}
  </div>
);

export const StudentDashboardPage: React.FC = () => {
  const {
    studentSession,
    memberCard,
    memberApplication,
    memberLoading,
    courses,
    settings,
    issueStudentCard,
    logoutStudent,
    notify,
  } = useAppData();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const card = memberCard;
  const application = memberApplication;

  const courseOptions = useMemo(
    () => Array.from(new Set(courses.map((course) => course.title))),
    [courses]
  );

  const displayStudentId = card?.studentId ?? application?.studentId ?? studentSession?.studentIdKey ?? '';

  const initialValues: ProfileFormValues = card
    ? {
        fullName: card.fullName,
        gender: card.gender,
        department: card.department,
        phone: card.phone,
        course: card.course,
        photoUrl: card.photoUrl,
      }
    : {
        fullName: application?.fullName ?? '',
        gender:
          application?.gender === 'Male' ||
          application?.gender === 'Female' ||
          application?.gender === 'Prefer not to say'
            ? (application.gender as StudentGender)
            : '',
        department: application?.department ?? '',
        phone: application?.phone ?? '',
        course: '',
        photoUrl: '',
      };

  if (memberLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F6F8FB] px-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-5 text-sm font-semibold text-[#51657B] shadow-sm">
          <Loader2 className="h-4 w-4 animate-spin text-[#3B8BFF]" />
          Loading your student dashboard…
        </div>
      </div>
    );
  }

  if (!studentSession?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleSave = async (values: ProfileFormValues) => {
    setSubmitting(true);
    setFormError('');
    try {
      await issueStudentCard({
        studentId: displayStudentId,
        fullName: values.fullName,
        gender: values.gender as StudentGender,
        department: values.department,
        course: values.course,
        phone: values.phone,
        photoUrl: values.photoUrl,
        college: application?.college,
      });
      setJustSaved(true);
      if (!card) setActiveTab('card');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'We could not save your profile. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = async (format: 'png' | 'pdf') => {
    const node = cardRef.current?.querySelector<HTMLElement>('[data-id-card="true"]');
    if (!node || !card) {
      notify({ type: 'error', title: 'Card not ready', message: 'Generate your card first.' });
      return;
    }
    const fileName = cardFileBaseName(card.membershipId ?? card.studentId);
    setExporting(format);
    try {
      if (format === 'png') {
        await downloadCardImage(node, fileName);
      } else {
        await downloadCardPdf(node, fileName);
      }
      notify({
        type: 'success',
        title: format === 'png' ? 'PNG downloaded' : 'PDF downloaded',
        message: `Your membership card was exported as ${format.toUpperCase()}.`,
      });
    } catch {
      notify({
        type: 'error',
        title: 'Export failed',
        message: 'The card could not be exported. Please try again.',
      });
    } finally {
      setExporting(null);
    }
  };

  const handleCopy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify({ type: 'success', title: `${label} copied` });
    } catch {
      notify({ type: 'info', title: 'Copy unavailable', message: value });
    }
  };

  const handleLogout = async () => {
    await logoutStudent();
    navigate('/login', { replace: true });
  };

  const firstName = (card?.fullName ?? application?.fullName ?? 'Member').split(' ')[0];
  const fullName = card?.fullName ?? application?.fullName ?? 'Member';
  const initials = fullName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
  const profilePhoto = card?.photoUrl ?? '';
  const studentIdDisplay =
    card?.membershipId ??
    application?.membershipId ??
    studentSession?.studentId ??
    application?.studentId ??
    'your Student ID';
  const isStandardCard =
    !card || card.photoUrl === STANDARD_ID_PHOTO || card.course === STANDARD_ID_COURSE;
  const approvedDate = card?.issuedAt ?? application?.reviewedAt ?? application?.submittedAt;

  const renderCardPreview = (withRef = false) => {
    if (!card) return null;
    return (
      <div ref={withRef ? cardRef : undefined}>
        <DigitalIdCard card={card} logoUrl={settings.logoUrl} />
      </div>
    );
  };

  return (
    <div className="bg-[#F6F8FB]">
      {/* Dashboard hero */}
      <section className="relative overflow-hidden bg-[#08172C] pb-28 pt-12 text-white sm:pb-32 sm:pt-16">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_82%_0%,rgba(59,139,255,0.28),transparent_60%)]" />
        <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-25" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-[#D4A853]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex items-start gap-4">
              <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white/[0.08] font-display text-lg font-extrabold text-white shadow-[0_18px_40px_-20px_rgba(59,139,255,0.9)] backdrop-blur-sm sm:h-16 sm:w-16">
                {profilePhoto ? (
                  <MediaImage
                    src={profilePhoto}
                    alt={fullName}
                    className="h-full w-full object-cover object-[center_18%]"
                  />
                ) : (
                  initials || 'JJ'
                )}
              </span>
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#5BE38B]/30 bg-[#5BE38B]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#9BF0BE]">
                  <BadgeCheck className="h-3.5 w-3.5" /> Student Dashboard · Approved Member
                </span>
                <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
                  Welcome back, {firstName}
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                  Signed in with Student ID{' '}
                  <span className="font-mono font-semibold text-white">{studentIdDisplay}</span>.
                  View your registered profile, preview your JJUTEXA membership ID and download it
                  any time.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white/90 backdrop-blur-sm transition hover:border-white/30 hover:bg-white/[0.12]"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {/* Stat tiles */}
        <div className="-mt-18 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatTile
            icon={<ShieldCheck className="h-4 w-4" />}
            label="Membership status"
            value={
              <span className="inline-flex items-center gap-2 text-[#0F6B3B]">
                <span className="h-2 w-2 rounded-full bg-[#1F9D55] shadow-[0_0_0_3px_rgba(31,157,85,0.15)]" />
                {application?.status ?? 'Approved'}
              </span>
            }
            hint={application?.referenceNumber ? `Ref ${application.referenceNumber}` : undefined}
          />
          <StatTile
            icon={<Sparkles className="h-4 w-4" />}
            label="Membership tier"
            value={application?.membershipTier ?? 'Member'}
            hint="JJUTEXA student membership"
          />
          <StatTile
            icon={<IdCard className="h-4 w-4" />}
            label="Digital ID"
            value={card ? card.status : 'Pending'}
            hint={card ? (card.membershipId ?? card.cardNumber) : 'Issued automatically on approval'}
          />
          <StatTile
            icon={<CalendarDays className="h-4 w-4" />}
            label="Member since"
            value={formatDisplayDate(approvedDate ?? '')}
            hint="Approval / issuance date"
          />
        </div>

        {/* Section tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Student dashboard sections"
            className="inline-flex max-w-full flex-wrap gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-all ${
                    active
                      ? 'bg-[#0B1F3B] text-white shadow-[0_12px_26px_-14px_rgba(11,31,59,0.9)]'
                      : 'text-[#51657B] hover:bg-[#F2F7FF] hover:text-[#0B1F3B]'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B8BFF] transition hover:text-[#2F74DB]"
          >
            Explore all courses <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Fallback onboarding if a card somehow isn't present */}
        {!card && (
          <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.35)] sm:p-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#0B1F3B]">
                Complete your member profile
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#51657B]">
                Welcome, {application?.fullName ?? 'Member'}. Add your photo and course details so
                we can generate your JJUTEXA digital ID card.
              </p>
            </div>
            <div className="mx-auto mt-6 max-w-2xl">
              <ProfileCompletionForm
                membershipId={application?.membershipId ?? ''}
                initialValues={initialValues}
                courseOptions={courseOptions}
                submitting={submitting}
                error={formError}
                onSubmit={handleSave}
              />
            </div>
          </div>
        )}

        {/* OVERVIEW TAB */}
        {card && activeTab === 'overview' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              {isStandardCard && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#3B8BFF]/25 bg-[#EEF5FF] px-4 py-3.5 text-xs leading-relaxed text-[#274A7A]">
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                    <span>
                      Your standard ID was issued automatically when your membership was approved.
                      Personalize it with your photo and course in the Profile tab.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#0B1F3B] shadow-sm transition hover:bg-[#F8FAFC]"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit profile
                  </button>
                </div>
              )}

              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.35)] sm:p-7">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#3B8BFF]">
                      Membership credential
                    </p>
                    <h2 className="mt-1 font-display text-xl font-extrabold text-[#0B1F3B]">
                      JJUTEXA Membership ID
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('card')}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F2F7FF]"
                  >
                    Open full card <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                {renderCardPreview()}
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('card')}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0B1F3B] px-4 py-3 text-sm font-bold text-white shadow-[0_16px_30px_-16px_rgba(11,31,59,0.9)] transition hover:-translate-y-0.5 hover:bg-[#132B4D]"
                  >
                    <Download className="h-4 w-4" /> Download PDF / PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-[#0B1F3B] transition hover:-translate-y-0.5 hover:border-[#3B8BFF]/40 hover:bg-[#F2F7FF]"
                  >
                    <Pencil className="h-4 w-4" /> Edit profile
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.35)] sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-extrabold text-[#0B1F3B]">
                    Profile overview
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F2F7FF]"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                  <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white bg-white font-display text-base font-extrabold text-[#0B1F3B] shadow-sm">
                    {profilePhoto ? (
                      <MediaImage
                        src={profilePhoto}
                        alt={fullName}
                        className="h-full w-full object-cover object-[center_18%]"
                      />
                    ) : (
                      initials || 'JJ'
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-[#0B1F3B]">{fullName}</p>
                    <p className="mt-0.5 truncate text-xs font-medium text-[#51657B]">
                      {application?.status ?? 'Approved'} ·{' '}
                      {application?.membershipTier ?? 'Member'}
                    </p>
                    <p className="mt-1 font-mono text-[11px] font-semibold text-[#3B8BFF]">
                      {card.membershipId ?? card.cardNumber}
                    </p>
                  </div>
                </div>

                <div className="mt-2 divide-y divide-slate-100">
                  <DetailRow
                    icon={<UserRound className="h-4 w-4" />}
                    label="Full name"
                    value={card.fullName}
                  />
                  <DetailRow
                    icon={<IdCard className="h-4 w-4" />}
                    label="Student ID"
                    value={
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(card.membershipId ?? card.cardNumber, 'Student ID')
                        }
                        className="group inline-flex items-center gap-1.5 font-mono"
                        title="Copy Student ID"
                      >
                        {card.membershipId ?? card.cardNumber}
                        <Copy className="h-3 w-3 text-slate-400 transition group-hover:text-[#3B8BFF]" />
                      </button>
                    }
                  />
                  <DetailRow
                    icon={<UserRound className="h-4 w-4" />}
                    label="Gender"
                    value={card.gender}
                  />
                  <DetailRow
                    icon={<GraduationCap className="h-4 w-4" />}
                    label="Department"
                    value={card.department}
                  />
                  <DetailRow
                    icon={<Sparkles className="h-4 w-4" />}
                    label="Course"
                    value={card.course}
                  />
                  <DetailRow
                    icon={<Phone className="h-4 w-4" />}
                    label="Phone"
                    value={formatEthiopianPhone(card.phone)}
                  />
                  <DetailRow
                    icon={<Mail className="h-4 w-4" />}
                    label="University email"
                    value={application?.universityEmail ?? '—'}
                  />
                  <DetailRow
                    icon={<GraduationCap className="h-4 w-4" />}
                    label="College / Institute"
                    value={application?.college ?? '—'}
                  />
                  <DetailRow
                    icon={<CalendarDays className="h-4 w-4" />}
                    label="Academic year"
                    value={application?.academicYear ?? '—'}
                  />
                  <DetailRow
                    icon={<BadgeCheck className="h-4 w-4" />}
                    label="Membership details"
                    value={`${application?.status ?? 'Approved'} · ${application?.membershipTier ?? 'Member'}${
                      application?.referenceNumber
                        ? ` · Ref ${application.referenceNumber}`
                        : ''
                    }`}
                  />
                  <DetailRow
                    icon={<CalendarDays className="h-4 w-4" />}
                    label="Approved / card issued"
                    value={formatDateTime(approvedDate ?? '')}
                  />
                </div>

                <div className="mt-5 rounded-2xl border border-[#3B8BFF]/15 bg-[#F2F7FF] px-3.5 py-3 text-[11px] leading-relaxed text-[#51657B]">
                  <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-[#3B8BFF]" />
                  Your Student ID is permanent and unique to your account. Updating your profile
                  updates the same card and never creates a duplicate.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MY ID CARD TAB */}
        {card && activeTab === 'card' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              {justSaved && (
                <div className="flex items-start gap-3 rounded-2xl border border-[#5BE38B]/40 bg-[#ECFDF3] px-4 py-3.5 text-sm font-semibold text-[#0F6B3B]">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  Your profile is saved and your digital ID card has been updated.
                </div>
              )}

              {isStandardCard && (
                <div className="flex items-start gap-3 rounded-2xl border border-[#3B8BFF]/25 bg-[#EEF5FF] px-4 py-3.5 text-xs leading-relaxed text-[#274A7A]">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                  <span>
                    Your <strong className="font-bold text-[#0B1F3B]">standard ID</strong> was issued
                    automatically when your membership was approved. Use{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className="font-bold text-[#0B1F3B] underline underline-offset-2"
                    >
                      Edit profile
                    </button>{' '}
                    to add your photo and course — the same card updates instantly.
                  </span>
                </div>
              )}

              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.4)] sm:p-7">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#3B8BFF]">
                      Membership credential
                    </p>
                    <h2 className="mt-1 font-display text-xl font-extrabold text-[#0B1F3B]">
                      JJUTEXA Membership ID
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5BE38B]/40 bg-[#ECFDF3] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F6B3B]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1F9D55]" /> {card.status}
                  </span>
                </div>

                {renderCardPreview(true)}

                <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => void handleDownload('pdf')}
                    disabled={exporting !== null}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3B] px-4 py-3 text-sm font-bold text-white shadow-[0_16px_30px_-16px_rgba(11,31,59,0.9)] transition hover:-translate-y-0.5 hover:bg-[#132B4D] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {exporting === 'pdf' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                    Download PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDownload('png')}
                    disabled={exporting !== null}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-[#0B1F3B] transition hover:-translate-y-0.5 hover:border-[#3B8BFF]/40 hover:bg-[#F2F7FF] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {exporting === 'png' ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ImageIcon className="h-4 w-4" />
                    )}
                    Download PNG
                  </button>
                </div>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-[#7A8A9C]">
                  <Download className="h-3 w-3 shrink-0" /> High-resolution export — print at actual
                  ID-card size (85.6 × 54 mm).
                </p>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.35)] sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-extrabold text-[#0B1F3B]">
                    Credential details
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F2F7FF]"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit profile
                  </button>
                </div>

                <div className="mt-2 divide-y divide-slate-100">
                  <DetailRow
                    icon={<BadgeCheck className="h-4 w-4" />}
                    label="Student ID"
                    value={
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopy(card.membershipId ?? card.cardNumber, 'Student ID')
                        }
                        className="group inline-flex items-center gap-1.5 font-mono text-[13px]"
                        title="Copy Student ID"
                      >
                        {card.membershipId ?? card.cardNumber}
                        <Copy className="h-3 w-3 text-slate-400 transition group-hover:text-[#3B8BFF]" />
                      </button>
                    }
                  />
                  <DetailRow
                    icon={<CalendarDays className="h-4 w-4" />}
                    label="Card issued"
                    value={formatDateTime(card.issuedAt)}
                  />
                  <DetailRow
                    icon={<KeyRound className="h-4 w-4" />}
                    label="Last updated"
                    value={formatDateTime(card.updatedAt)}
                  />
                  <DetailRow
                    icon={<ShieldCheck className="h-4 w-4" />}
                    label="Status"
                    value={card.status}
                  />
                </div>

                <div className="mt-4 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                  <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#51657B]">
                    <QrCode className="h-3.5 w-3.5 text-[#3B8BFF]" /> QR payload
                  </p>
                  <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-[#3B4A5C]">
                    {card.qrPayload}
                  </pre>
                  <p className="mt-2 text-[11px] text-[#7A8A9C]">
                    Encodes your membership identity, gender and course for instant verification.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center">
                <p className="text-xs text-[#51657B]">
                  Membership questions?{' '}
                  <Link
                    to="/contact"
                    className="font-semibold text-[#3B8BFF] underline-offset-2 hover:underline"
                  >
                    Contact the Executive Committee
                  </Link>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* PROFILE TAB */}
        {card && activeTab === 'profile' && (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {justSaved && (
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#5BE38B]/40 bg-[#ECFDF3] px-4 py-3.5 text-sm font-semibold text-[#0F6B3B]">
                  <span className="flex items-start gap-2.5">
                    <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
                    Profile saved — your digital ID card is updated.
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('card')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#0B1F3B] shadow-sm transition hover:bg-[#F8FAFC]"
                  >
                    View my ID card <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.35)] sm:p-8">
                <div className="mb-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#3B8BFF]">
                    Manage profile
                  </p>
                  <h2 className="mt-1 font-display text-xl font-extrabold text-[#0B1F3B]">
                    Profile &amp; ID card details
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#51657B]">
                    Update your photo, full name, gender, department, phone number and course. Saved
                    changes appear on your digital ID immediately.
                  </p>
                </div>
                <ProfileCompletionForm
                  membershipId={card.membershipId ?? application?.membershipId ?? ''}
                  initialValues={initialValues}
                  courseOptions={courseOptions}
                  submitting={submitting}
                  error={formError}
                  mode="edit"
                  onSubmit={handleSave}
                />
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.35)] sm:p-7">
                <h2 className="font-display text-lg font-extrabold text-[#0B1F3B]">
                  Account details
                </h2>
                <div className="mt-2 divide-y divide-slate-100">
                  <DetailRow
                    icon={<Mail className="h-4 w-4" />}
                    label="University email"
                    value={application?.universityEmail ?? '—'}
                  />
                  <DetailRow
                    icon={<BadgeCheck className="h-4 w-4" />}
                    label="Student ID"
                    value={
                      <span className="font-mono">
                        {card.membershipId ?? application?.membershipId ?? '—'}
                      </span>
                    }
                  />
                  <DetailRow
                    icon={<ShieldCheck className="h-4 w-4" />}
                    label="Application reference"
                    value={<span className="font-mono">{application?.referenceNumber ?? '—'}</span>}
                  />
                  <DetailRow
                    icon={<GraduationCap className="h-4 w-4" />}
                    label="College / Institute"
                    value={application?.college ?? '—'}
                  />
                  <DetailRow
                    icon={<CalendarDays className="h-4 w-4" />}
                    label="Academic year"
                    value={application?.academicYear ?? '—'}
                  />
                  <DetailRow
                    icon={<BadgeCheck className="h-4 w-4" />}
                    label="Membership"
                    value={`${application?.status ?? 'Approved'} · ${application?.membershipTier ?? 'Member'}`}
                  />
                </div>

                <div className="mt-4 rounded-2xl border border-[#3B8BFF]/15 bg-[#F2F7FF] px-3.5 py-3 text-[11px] leading-relaxed text-[#51657B]">
                  <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-[#3B8BFF]" />
                  Your Student ID and password are your login credentials. To update your
                  university email, contact the Executive Committee so your membership record stays
                  verified.
                </div>

                <Link
                  to="/contact"
                  className="mt-4 inline-flex w-full items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F2F7FF]"
                >
                  Contact the Executive Committee
                  <ArrowUpRight className="h-4 w-4 text-[#3B8BFF]" />
                </Link>
              </div>

              {(application?.technicalSkills?.length ?? 0) > 0 && (
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.35)] sm:p-7">
                  <h2 className="font-display text-lg font-extrabold text-[#0B1F3B]">
                    Skills &amp; interests
                  </h2>
                  <p className="mt-1 text-xs font-medium text-[#7A8A9C]">
                    From your membership application.
                  </p>
                  <div className="mt-4 space-y-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#51657B]">
                        Technical skills
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {application?.technicalSkills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#3B8BFF]/20 bg-[#EEF5FF] px-2.5 py-1 text-[11px] font-semibold text-[#1E5AA8]"
                          >
                            <Check className="h-3 w-3" /> {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                    {(application?.technologyInterests?.length ?? 0) > 0 && (
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#51657B]">
                          Technology interests
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {application?.technologyInterests.map((interest) => (
                            <span
                              key={interest}
                              className="inline-flex items-center rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-semibold text-[#3B4A5C]"
                            >
                              {interest}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
