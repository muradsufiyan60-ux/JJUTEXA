import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Database,
  FolderGit2,
  GraduationCap,
  HardDrive,
  Image as ImageIcon,
  Inbox,
  Mail,
  Newspaper,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { AdminCharts } from '../../components/charts/AdminCharts';
import { PrototypeNoticeBanner } from '../../components/common/PrototypeNoticeBanner';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import { formatDateTime } from '../../utils/date';

const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';

const AVATAR_TONES = [
  'from-[#3B8BFF] to-[#2F6BD8]',
  'from-violet-500 to-indigo-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
];

export const AdminOverviewPage: React.FC = () => {
  const {
    adminSession,
    applications,
    courses,
    enrollments,
    events,
    eventRegistrations,
    leadership,
    news,
    projects,
    gallery,
    contactMessages,
  } = useAppData();

  const totalApplications = applications.length;
  const approvedMembers = applications.filter((a) => a.status === 'Approved').length;
  const pendingApplications = applications.filter((a) => a.status === 'Pending').length;
  const rejectedApplications = applications.filter((a) => a.status === 'Rejected').length;

  const totalCourses = courses.length;
  const activeCourses = courses.filter(
    (c) => c.status === 'Ongoing' || c.status === 'Registration Open'
  ).length;
  const upcomingCourses = courses.filter(
    (c) => c.status === 'Upcoming' || c.status === 'Coming Soon'
  ).length;
  const courseEnrollments = enrollments.filter((e) => e.status !== 'Cancelled').length;
  const upcomingEvents = events.filter(
    (e) => e.eventStatus === 'Published' && e.timelineStatus !== 'Completed'
  ).length;
  const publishedNews = news.filter((n) => n.status === 'Published').length;
  const publishedLeaders = leadership.filter((l) => l.isPublished !== false).length;
  const hiddenLeaders = leadership.length - publishedLeaders;
  const unreadMessages = contactMessages.filter((m) => m.status === 'Unread').length;

  const recentApplications = useMemo(
    () => [...applications].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).slice(0, 5),
    [applications]
  );
  const recentMessages = useMemo(
    () =>
      [...contactMessages]
        .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
        .slice(0, 4),
    [contactMessages]
  );

  const newThisMonth = useMemo(() => {
    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
    return applications.filter((app) => {
      const time = new Date(app.submittedAt).getTime();
      return !Number.isNaN(time) && time >= cutoff;
    }).length;
  }, [applications]);

  const approvalRate =
    totalApplications > 0 ? Math.round((approvedMembers / totalApplications) * 100) : 0;

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const adminFirstName = (adminSession?.displayName || 'Administrator').split(/\s+/)[0];

  const primaryStats = [
    {
      label: 'Total Applications',
      value: totalApplications,
      icon: Users,
      hint: `${newThisMonth} new in last 30 days`,
      trend: newThisMonth > 0 ? `+${newThisMonth}` : '0',
      trendLabel: '30d',
      iconWrap: 'bg-[#EEF5FF] text-[#3B8BFF]',
      accent: 'from-[#3B8BFF] to-[#2F6BD8]',
      to: '/admin/applications',
    },
    {
      label: 'Approved Members',
      value: approvedMembers,
      icon: UserCheck,
      hint: `${approvalRate}% approval rate`,
      trend: `${approvalRate}%`,
      trendLabel: 'rate',
      iconWrap: 'bg-emerald-50 text-emerald-600',
      accent: 'from-emerald-500 to-teal-600',
      to: '/admin/members',
    },
    {
      label: 'Pending Review',
      value: pendingApplications,
      icon: Clock,
      hint: pendingApplications > 0 ? 'Awaiting admin decision' : 'Queue is clear',
      trend: pendingApplications > 0 ? 'Action' : 'Clear',
      trendLabel: pendingApplications > 0 ? 'needed' : '',
      iconWrap: 'bg-amber-50 text-amber-600',
      accent: 'from-amber-400 to-orange-500',
      to: '/admin/applications',
    },
    {
      label: 'Course Enrollments',
      value: courseEnrollments,
      icon: GraduationCap,
      hint: `${activeCourses} of ${totalCourses} courses active`,
      trend: `${totalCourses}`,
      trendLabel: 'courses',
      iconWrap: 'bg-indigo-50 text-indigo-600',
      accent: 'from-indigo-500 to-violet-600',
      to: '/admin/enrollments',
    },
  ];

  const secondaryStats = [
    { label: 'Total Courses', value: totalCourses, icon: BookOpen, tone: 'text-[#3B8BFF] bg-[#EEF5FF]', to: '/admin/courses' },
    { label: 'Active Courses', value: activeCourses, icon: Activity, tone: 'text-emerald-600 bg-emerald-50', to: '/admin/courses' },
    { label: 'Upcoming Courses', value: upcomingCourses, icon: CalendarClock, tone: 'text-amber-600 bg-amber-50', to: '/admin/courses' },
    { label: 'Upcoming Events', value: upcomingEvents, icon: Calendar, tone: 'text-violet-600 bg-violet-50', to: '/admin/events' },
    { label: 'Published News', value: publishedNews, icon: Newspaper, tone: 'text-sky-600 bg-sky-50', to: '/admin/news' },
    { label: 'Rejected', value: rejectedApplications, icon: XCircle, tone: 'text-rose-600 bg-rose-50', to: '/admin/applications' },
  ];

  const attentionItems = [
    {
      label: 'Pending applications',
      count: pendingApplications,
      description: 'Need review or a final decision',
      to: '/admin/applications',
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
      cta: 'Review queue',
    },
    {
      label: 'Unread messages',
      count: unreadMessages,
      description: 'New enquiries from the contact form',
      to: '/admin/messages',
      icon: Inbox,
      tone: 'bg-violet-50 text-violet-600',
      cta: 'Open inbox',
    },
  ];

  const inventory = [
    { label: 'Leaders', value: `${publishedLeaders} live`, sub: `${hiddenLeaders} hidden`, icon: Award },
    { label: 'Event registrations', value: String(eventRegistrations.length), icon: Calendar },
    { label: 'Projects', value: String(projects.length), icon: FolderGit2 },
    { label: 'Gallery items', value: String(gallery.length), icon: ImageIcon },
    { label: 'Messages', value: `${contactMessages.length} total`, sub: `${unreadMessages} unread`, icon: Mail },
  ];

  return (
    <div className="space-y-6">
      {/* Hero header */}
      <section className="relative overflow-hidden rounded-3xl border border-white/60 bg-[linear-gradient(120deg,#071629_0%,#0B1F3B_52%,#123A6B_100%)] p-6 text-white shadow-[0_30px_70px_-38px_rgba(11,31,59,0.75)] sm:p-7">
        <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#3B8BFF]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-[#D4A853]/15 blur-3xl" />
        <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-[0.35]" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8BC2FF] backdrop-blur">
              <Sparkles className="h-3 w-3" />
              Admin Workspace
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome back, {adminFirstName}.
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              Here is what is happening across memberships, programs and content today.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-slate-400">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {todayLabel}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/admin/members"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-bold text-white backdrop-blur transition hover:border-white/30 hover:bg-white/[0.12]"
            >
              <UserCheck className="h-4 w-4 text-[#8BC2FF]" />
              Approved Members
            </Link>
            <Link
              to="/admin/applications"
              className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3B8BFF] to-[#2F74DB] px-4 py-2.5 text-xs font-bold text-white shadow-[0_14px_30px_-14px_rgba(59,139,255,0.95)] transition hover:from-[#4C97FF] hover:to-[#3B8BFF]"
            >
              Review Pending ({pendingApplications})
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Needs attention strip */}
        <div className="relative mt-6 grid gap-3 sm:grid-cols-2">
          {attentionItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className="group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 backdrop-blur transition hover:border-white/25 hover:bg-white/[0.1]"
              >
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.tone}`}>
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-sm font-bold text-white">{item.label}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.count > 0
                          ? 'bg-white/15 text-white'
                          : 'bg-emerald-400/15 text-emerald-300'
                      }`}
                    >
                      {item.count > 0 ? item.count : '0 · clear'}
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-[11px] text-slate-400">
                    {item.description}
                  </span>
                </span>
                <span className="hidden shrink-0 items-center gap-1 text-[11px] font-bold text-[#8BC2FF] sm:inline-flex">
                  {item.cta}
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <PrototypeNoticeBanner compact />

      {/* Primary KPI cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="admin-stat-card admin-card group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_8px_28px_-18px_rgba(11,31,59,0.25)]"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <span
                className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${stat.accent} opacity-80`}
              />
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
                  {stat.label}
                </span>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconWrap}`}>
                  <Icon className="h-[18px] w-[18px]" />
                </span>
              </div>
              <div className="mt-3 flex items-end justify-between gap-3">
                <p className="font-display text-3xl font-extrabold leading-none tracking-tight text-[#0B1F3B]">
                  {stat.value}
                </p>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F7FB] px-2.5 py-1 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200/70">
                  {stat.trend}
                  {stat.trendLabel && (
                    <span className="font-medium text-slate-400">{stat.trendLabel}</span>
                  )}
                </span>
              </div>
              <p className="mt-3 text-[11px] font-medium text-slate-500">{stat.hint}</p>
              <span className="pointer-events-none absolute -bottom-8 -right-8 h-24 w-24 rounded-full bg-[#3B8BFF]/[0.05] transition-transform duration-500 group-hover:scale-150" />
            </Link>
          );
        })}
      </section>

      {/* Secondary stats strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {secondaryStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              to={stat.to}
              className="admin-card flex flex-col gap-2 rounded-2xl border border-slate-200/70 bg-white px-4 py-3.5 shadow-[0_6px_20px_-16px_rgba(11,31,59,0.3)]"
            >
              <span className="flex items-center justify-between gap-2">
                <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${stat.tone}`}>
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="font-display text-xl font-extrabold leading-none text-[#0B1F3B]">
                  {stat.value}
                </span>
              </span>
              <span className="truncate text-[11px] font-semibold text-slate-500">{stat.label}</span>
            </Link>
          );
        })}
      </section>

      {/* Analytics charts */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-lg font-extrabold text-[#0B1F3B]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EEF5FF] text-[#3B8BFF]">
                <Activity className="h-4 w-4" />
              </span>
              Membership Analytics
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Live distribution across departments, years and growth over time.
            </p>
          </div>
        </div>
        <AdminCharts applications={applications} />
      </section>

      {/* Recent activity */}
      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="admin-card overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_28px_-18px_rgba(11,31,59,0.25)]">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#0B1F3B]">
                Recent Membership Applications
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Latest submissions from students
              </p>
            </div>
            <Link
              to="/admin/applications"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F6F9FF] hover:text-[#3B8BFF]"
            >
              View all
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recentApplications.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-slate-500">
                No membership applications yet.
              </p>
            ) : (
              recentApplications.map((app, index) => (
                <Link
                  key={app.id}
                  to="/admin/applications"
                  className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-[#F8FBFF]"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${
                      AVATAR_TONES[index % AVATAR_TONES.length]
                    } text-[11px] font-extrabold text-white shadow-sm`}
                  >
                    {initialsOf(app.fullName)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-[#0B1F3B]">
                      {app.fullName}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                      {app.studentId} • {app.department} • {app.academicYear}
                    </span>
                  </span>
                  <StatusBadge status={app.status} />
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="admin-card overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_28px_-18px_rgba(11,31,59,0.25)]">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-display text-base font-extrabold text-[#0B1F3B]">
                Recent Contact Messages
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {unreadMessages > 0 ? `${unreadMessages} unread` : 'All caught up'}
              </p>
            </div>
            <Link
              to="/admin/messages"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F6F9FF] hover:text-[#3B8BFF]"
            >
              Open inbox
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {recentMessages.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-10 text-center">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#3B8BFF]">
                  <Inbox className="h-5 w-5" />
                </span>
                <p className="mt-3 text-sm font-bold text-[#0B1F3B]">No messages yet</p>
                <p className="mt-1 text-xs text-slate-500">
                  Enquiries sent from the public website will show up here.
                </p>
              </div>
            ) : (
              recentMessages.map((msg) => (
                <Link
                  key={msg.id}
                  to="/admin/messages"
                  className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-[#F8FBFF]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <Mail className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-[#0B1F3B]">
                      {msg.subject}
                    </span>
                    <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                      {msg.name} • {formatDateTime(msg.submittedAt)}
                    </span>
                  </span>
                  <StatusBadge status={msg.status} />
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      {/* System & storage panel */}
      <section className="relative overflow-hidden rounded-3xl border border-[#122A4D] bg-[linear-gradient(135deg,#071629_0%,#0B1F3B_60%,#0E2A52_100%)] p-6 text-white shadow-[0_30px_70px_-40px_rgba(11,31,59,0.9)] sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#3B8BFF]/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8BC2FF]">
              <Database className="h-3.5 w-3.5" />
              Admin System &amp; Storage Details
            </span>
            <h2 className="mt-1.5 font-display text-lg font-extrabold">
              Frontend Architecture &amp; Persistence Overview
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Private to the dashboard — public visitors never see these notices.
            </p>
          </div>
          <Link
            to="/admin/settings"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-xs font-bold text-white backdrop-blur transition hover:border-[#3B8BFF]/60 hover:bg-white/[0.12]"
          >
            <Settings className="h-3.5 w-3.5 text-[#8BC2FF]" />
            Manage Settings &amp; Reset
          </Link>
        </div>

        <div className="relative mt-5 grid gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs leading-relaxed text-slate-300">
            <p className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#3B8BFF]/20 text-[#8BC2FF]">
                <HardDrive className="h-4 w-4" />
              </span>
              Browser Storage Engine
            </p>
            <p>
              Structured records persist in <code className="rounded bg-white/10 px-1 py-0.5 text-[#8BC2FF]">localStorage</code>{' '}
              (<code className="text-slate-200">jjutexa_v2_*</code>) while uploaded photos and
              videos persist in <code className="rounded bg-white/10 px-1 py-0.5 text-[#8BC2FF]">IndexedDB</code>{' '}
              (<code className="text-slate-200">jjutexa_media_db</code>).
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs leading-relaxed text-slate-300">
            <p className="mb-2 flex items-center gap-2 text-sm font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
              </span>
              Sync &amp; Security Scope
            </p>
            <p>
              Records stay on this browser and device and do not sync automatically across
              devices. Export CSV backups from Membership, Enrollments and Event Registrations
              before connecting a backend API in <code className="text-slate-200">src/services/</code>.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
            <p className="mb-3 flex items-center gap-2 text-sm font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#D4A853]/15 text-[#E7C07A]">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              Full Content Inventory
            </p>
            <ul className="space-y-2">
              {inventory.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.label}
                    className="flex items-center justify-between gap-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-[11px] text-slate-300"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[#8BC2FF]" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="shrink-0 font-bold text-white">
                      {item.value}
                      {item.sub && (
                        <span className="ml-1 font-medium text-slate-400">({item.sub})</span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};
