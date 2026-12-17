import React, { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  Copy,
  Download,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  IdCard,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  Phone,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { DigitalIdCard } from '../../components/member/DigitalIdCard';
import {
  ProfileCompletionForm,
  type ProfileFormValues,
} from '../../components/member/ProfileCompletionForm';
import { cardFileBaseName, downloadCardImage, downloadCardPdf } from '../../services/cardExport';
import type { StudentGender } from '../../types';
import { formatDateTime } from '../../utils/date';
import { STANDARD_ID_COURSE, STANDARD_ID_PHOTO } from '../../utils/memberCard';
import { formatEthiopianPhone } from '../../utils/validation';

const STEP_LABELS = ['Verified member', 'Complete profile', 'Digital ID card'];

const OnboardingIntro: React.FC<{ name: string }> = ({ name }) => (
  <div>
    <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#EEF5FF] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#2F74DB]">
      <Sparkles className="h-3.5 w-3.5" /> Final step
    </span>
    <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#0B1F3B] sm:text-3xl">
      Complete your member profile
    </h2>
    <p className="mt-2.5 text-sm leading-relaxed text-[#51657B]">
      Welcome, <span className="font-semibold text-[#0B1F3B]">{name}</span>. Your membership is
      approved. Add your photo and course details so we can generate your one-of-a-kind JJUTEXA
      digital ID card.
    </p>

    <ul className="mt-6 space-y-3">
      {[
        'Profile photo — used on your card and verification record',
        'Full name, gender and department — pre-filled from your application',
        'Ethiopian phone number and the course you are taking',
        'Your unique QR code is generated automatically',
      ].map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-sm text-[#3B4A5C]">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1F9D55]">
            <Check className="h-3 w-3" />
          </span>
          {item}
        </li>
      ))}
    </ul>

    <div className="mt-7 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
      <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#51657B]">
        <ShieldCheck className="h-3.5 w-3.5 text-[#1F9D55]" /> One card per student
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-[#51657B]">
        Your credential number is permanently linked to your student ID. Updating your details never
        creates a duplicate card.
      </p>
    </div>
  </div>
);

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

export const MemberPortalPage: React.FC = () => {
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

  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [exporting, setExporting] = useState<'png' | 'pdf' | null>(null);
  const [justIssued, setJustIssued] = useState(false);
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
          Loading your member workspace…
        </div>
      </div>
    );
  }

  if (!studentSession?.isAuthenticated) {
    return <Navigate to="/member/login" replace />;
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
      setEditing(false);
      setJustIssued(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'We could not generate your card. Please try again.'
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
    const fileName = cardFileBaseName(card.studentId);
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

  const handleSignOut = async () => {
    await logoutStudent();
    navigate('/member/login', { replace: true });
  };

  const stepIndex = !card ? 1 : 2;
  const firstName = (card?.fullName ?? application?.fullName ?? 'Member').split(' ')[0];

  return (
    <div className="bg-[#F6F8FB]">
      {/* Portal header */}
      <section className="relative overflow-hidden bg-[#08172C] pb-20 pt-12 text-white sm:pb-24 sm:pt-16">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_80%_0%,rgba(59,139,255,0.28),transparent_60%)]" />
        <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-25" />
        <div className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-[#D4A853]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#5BE38B]/30 bg-[#5BE38B]/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#9BF0BE]">
                <BadgeCheck className="h-3.5 w-3.5" /> Approved member
              </span>
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-[-0.03em] sm:text-4xl">
                {card ? `Welcome back, ${firstName}` : `Welcome, ${firstName}`}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                {card
                  ? 'Your digital ID is active. Preview your card, personalize your photo and course, or download a print-ready copy.'
                  : 'Your membership is confirmed. Complete your profile to activate your digital ID card.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white/90 backdrop-blur-sm transition hover:border-white/30 hover:bg-white/[0.12]"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>

          {/* Stepper */}
          <ol className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-semibold">
            {STEP_LABELS.map((label, index) => {
              const done = index < stepIndex;
              const current = index === stepIndex;
              return (
                <li key={label} className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                      done
                        ? 'bg-[#5BE38B] text-[#07301A]'
                        : current
                          ? 'bg-[#3B8BFF] text-white'
                          : 'border border-white/20 bg-white/[0.05] text-white/50'
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : index + 1}
                  </span>
                  <span className={done || current ? 'text-white' : 'text-white/45'}>{label}</span>
                  {index < STEP_LABELS.length - 1 && (
                    <span className="hidden h-px w-8 bg-white/15 sm:inline-block" aria-hidden />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {/* Onboarding */}
        {!card && (
          <div className="-mt-14 grid gap-8 lg:grid-cols-12">
            <div className="order-2 lg:order-1 lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.35)] sm:p-8">
                <OnboardingIntro name={application?.fullName ?? 'Member'} />
              </div>
            </div>
            <div className="order-1 lg:order-2 lg:col-span-7">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.35)] sm:p-8">
                <ProfileCompletionForm
                  studentId={displayStudentId}
                  initialValues={initialValues}
                  courseOptions={courseOptions}
                  submitting={submitting}
                  error={formError}
                  onSubmit={handleSave}
                />
              </div>
            </div>
          </div>
        )}

        {/* Card dashboard */}
        {card && (
          <div className="-mt-14 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {justIssued && (
                <div className="mb-4 flex items-start gap-3 rounded-2xl border border-[#5BE38B]/40 bg-[#ECFDF3] px-4 py-3.5 text-sm font-semibold text-[#0F6B3B]">
                  <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" />
                  Your digital ID card is active. Download it as a PDF or PNG below.
                </div>
              )}

              {(card.photoUrl === STANDARD_ID_PHOTO || card.course === STANDARD_ID_COURSE) && (
                <div className="mb-4 flex items-start gap-3 rounded-2xl border border-[#3B8BFF]/25 bg-[#EEF5FF] px-4 py-3.5 text-xs font-medium leading-relaxed text-[#274A7A]">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                  <span>
                    Your <strong className="font-bold text-[#0B1F3B]">standard ID</strong> was issued
                    automatically when your membership was approved. Use{' '}
                    <strong className="font-bold text-[#0B1F3B]">Edit</strong> to add your profile
                    photo and course — the same card updates instantly.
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
                      JJUTEXA Student ID
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5BE38B]/40 bg-[#ECFDF3] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0F6B3B]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#1F9D55]" /> Active
                  </span>
                </div>

                <div ref={cardRef}>
                  <DigitalIdCard card={card} logoUrl={settings.logoUrl} />
                </div>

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
                <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#7A8A9C]">
                  <Download className="h-3 w-3" /> High-resolution export — print at actual ID-card size
                  (85.6 × 54 mm).
                </p>
              </div>
            </div>

            {/* Details / edit */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_24px_60px_-32px_rgba(11,31,59,0.35)] sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-extrabold text-[#0B1F3B]">
                    {editing ? 'Update your details' : 'Membership overview'}
                  </h2>
                  {!editing ? (
                    <button
                      type="button"
                      onClick={() => setEditing(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F2F7FF]"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false);
                        setFormError('');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#51657B] transition hover:border-slate-300 hover:text-[#0B1F3B]"
                    >
                      <X className="h-3.5 w-3.5" /> Cancel
                    </button>
                  )}
                </div>

                {editing ? (
                  <div className="mt-4">
                    <ProfileCompletionForm
                      studentId={displayStudentId}
                      initialValues={initialValues}
                      courseOptions={courseOptions}
                      submitting={submitting}
                      error={formError}
                      mode="edit"
                      compact
                      onSubmit={handleSave}
                    />
                  </div>
                ) : (
                  <>
                    <div className="mt-2 divide-y divide-slate-100">
                      <DetailRow
                        icon={<IdCard className="h-4 w-4" />}
                        label="Student ID"
                        value={
                          <button
                            type="button"
                            onClick={() => void handleCopy(card.studentId, 'Student ID')}
                            className="group inline-flex items-center gap-1.5 font-mono"
                            title="Copy student ID"
                          >
                            {card.studentId}
                            <Copy className="h-3 w-3 text-slate-400 transition group-hover:text-[#3B8BFF]" />
                          </button>
                        }
                      />
                      <DetailRow
                        icon={<UserRound className="h-4 w-4" />}
                        label="Full name"
                        value={card.fullName}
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
                        label="Membership tier"
                        value={application?.membershipTier ?? 'Active Member'}
                      />
                      <DetailRow
                        icon={<CalendarDays className="h-4 w-4" />}
                        label="Card issued"
                        value={formatDateTime(card.issuedAt)}
                      />
                    </div>

                    <div className="mt-5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4">
                      <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#51657B]">
                        <QrCode className="h-3.5 w-3.5 text-[#3B8BFF]" /> QR payload
                      </p>
                      <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-[#3B4A5C]">{card.qrPayload}</pre>
                      <p className="mt-2 text-[11px] text-[#7A8A9C]">
                        Encodes your membership identity, gender and course for instant verification.
                      </p>
                    </div>

                    <div className="mt-5 flex flex-col gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => void handleCopy(card.cardNumber, 'Card number')}
                        className="inline-flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 font-semibold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F2F7FF]"
                      >
                        <span className="font-mono text-[13px]">{card.cardNumber}</span>
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#3B8BFF]">
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </span>
                      </button>
                      <Link
                        to="/courses"
                        className="inline-flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 font-semibold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F2F7FF]"
                      >
                        Explore all courses
                        <ArrowUpRight className="h-4 w-4 text-[#3B8BFF]" />
                      </Link>
                    </div>

                    <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#3B8BFF]/15 bg-[#F2F7FF] px-3.5 py-3 text-[11px] leading-relaxed text-[#51657B]">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                      This credential is unique to your student ID. Changing your details updates the
                      same card — it never creates a second one.
                    </div>
                  </>
                )}
              </div>

              {!editing && (
                <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4 text-center">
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
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
