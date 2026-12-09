import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  FolderGit2,
  GraduationCap,
  HardDrive,
  Image as ImageIcon,
  Mail,
  Newspaper,
  Settings,
  Users,
  XCircle,
} from 'lucide-react';
import { AdminCharts } from '../../components/charts/AdminCharts';
import { PrototypeNoticeBanner } from '../../components/common/PrototypeNoticeBanner';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import { formatDateTime } from '../../utils/date';

export const AdminOverviewPage: React.FC = () => {
  const {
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

  const stats = [
    { label: 'Total Applications', value: totalApplications, icon: Users, accent: 'bg-[#111111] text-white' },
    { label: 'Approved Members', value: approvedMembers, icon: CheckCircle2, accent: 'bg-emerald-50 text-emerald-700' },
    { label: 'Pending Applications', value: pendingApplications, icon: Clock, accent: 'bg-[#FFF3ED] text-[#F06427]' },
    { label: 'Rejected Applications', value: rejectedApplications, icon: XCircle, accent: 'bg-red-50 text-red-700' },
    { label: 'Total Courses', value: totalCourses, icon: BookOpen, accent: 'bg-neutral-100 text-[#111111]' },
    { label: 'Active Courses', value: activeCourses, icon: BookOpen, accent: 'bg-[#FFF3ED] text-[#F06427]' },
    { label: 'Upcoming Courses', value: upcomingCourses, icon: Calendar, accent: 'bg-neutral-100 text-[#111111]' },
    { label: 'Course Enrollments', value: courseEnrollments, icon: GraduationCap, accent: 'bg-[#111111] text-[#F06427]' },
    { label: 'Upcoming Events', value: upcomingEvents, icon: Calendar, accent: 'bg-[#FFF3ED] text-[#F06427]' },
    { label: 'Published News', value: publishedNews, icon: Newspaper, accent: 'bg-neutral-100 text-[#111111]' },
  ];

  const recentApplications = [...applications]
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))
    .slice(0, 5);

  const recentMessages = contactMessages.slice(0, 4);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111111]">
            Dashboard Overview
          </h1>
          <p className="text-sm text-[#6B7280]">
            Real-time metrics computed directly from your browser&apos;s localStorage records.
          </p>
        </div>
        <Link
          to="/admin/applications"
          className="inline-flex items-center gap-2 rounded-xl bg-[#F06427] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#D9541C]"
        >
          Review Pending Applications ({pendingApplications})
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <PrototypeNoticeBanner compact />

      {/* 10 Dynamic Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B7280]">{stat.label}</span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.accent}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 font-display text-2xl font-extrabold text-[#111111]">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* 4 Analytics Charts */}
      <AdminCharts applications={applications} />

      {/* Internal Admin System & Architecture Details */}
      <div className="rounded-2xl border border-neutral-200 bg-[#111111] p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-800 pb-4 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F06427]">
              <Database className="h-3.5 w-3.5" />
              Admin System &amp; Storage Details (Private to Dashboard)
            </span>
            <h2 className="mt-1 text-lg font-bold">
              Frontend Architecture &amp; Local Persistence Overview
            </h2>
          </div>
          <Link
            to="/admin/settings"
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#F06427] hover:text-[#F06427]"
          >
            <Settings className="h-3.5 w-3.5" />
            Manage Settings &amp; Reset
          </Link>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-neutral-800 bg-white/5 p-4 text-xs leading-relaxed text-neutral-300">
            <p className="mb-1.5 flex items-center gap-1.5 font-bold text-white">
              <HardDrive className="h-4 w-4 text-[#F06427]" />
              Browser Storage Engine
            </p>
            <p>
              All structured records persist locally in <code className="text-[#F06427]">localStorage</code>{' '}
              (<code className="text-neutral-200">jjutexa_v2_*</code>) and uploaded photos/videos
              persist in <code className="text-[#F06427]">IndexedDB</code> (
              <code className="text-neutral-200">jjutexa_media_db</code>). Public visitors do not
              see these internal system notices.
            </p>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-white/5 p-4 text-xs leading-relaxed text-neutral-300">
            <p className="mb-1.5 font-bold text-white">Sync &amp; Security Scope</p>
            <p>
              Because this runs frontend-only without a backend server, records stay on this
              browser/device and do not sync automatically across devices. Export CSV backups
              regularly from Membership, Enrollments, and Event Registrations before connecting a
              backend API in <code className="text-[#F06427]">src/services/</code>.
            </p>
          </div>

          <div className="rounded-xl border border-neutral-800 bg-white/5 p-4 text-xs text-neutral-300">
            <p className="mb-2 font-bold text-white">Full Content Inventory</p>
            <ul className="grid grid-cols-2 gap-y-1.5">
              <li className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-[#F06427]" />
                Leaders: <strong className="text-white">{publishedLeaders}</strong> live /{' '}
                {hiddenLeaders} hidden
              </li>
              <li className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#F06427]" />
                Event Regs: <strong className="text-white">{eventRegistrations.length}</strong>
              </li>
              <li className="flex items-center gap-1.5">
                <FolderGit2 className="h-3.5 w-3.5 text-[#F06427]" />
                Projects: <strong className="text-white">{projects.length}</strong>
              </li>
              <li className="flex items-center gap-1.5">
                <ImageIcon className="h-3.5 w-3.5 text-[#F06427]" />
                Gallery: <strong className="text-white">{gallery.length}</strong>
              </li>
              <li className="flex items-center gap-1.5 col-span-2">
                <Mail className="h-3.5 w-3.5 text-[#F06427]" />
                Messages: <strong className="text-white">{contactMessages.length}</strong> total (
                {contactMessages.filter((m) => m.status === 'Unread').length} unread)
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111111]">Recent Membership Applications</h2>
            <Link
              to="/admin/applications"
              className="text-xs font-semibold text-[#F06427] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentApplications.map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-[#F5F5F5]/60 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#111111]">{app.fullName}</p>
                  <p className="truncate text-xs text-[#6B7280]">
                    {app.studentId} • {app.department} ({app.academicYear})
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111111]">Recent Contact Messages</h2>
            <Link
              to="/admin/messages"
              className="text-xs font-semibold text-[#F06427] hover:underline"
            >
              Open Inbox
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {recentMessages.length === 0 ? (
              <p className="text-sm text-[#6B7280]">No contact messages yet.</p>
            ) : (
              recentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-[#F5F5F5]/60 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#111111]">{msg.subject}</p>
                    <p className="truncate text-xs text-[#6B7280]">
                      {msg.name} • {formatDateTime(msg.submittedAt)}
                    </p>
                  </div>
                  <StatusBadge status={msg.status} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
