import React, { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Calendar,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Settings,
  Ticket,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { MediaImage } from '../components/common/MediaImage';
import { useAppData } from '../contexts/AppDataContext';

const ADMIN_NAV = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Membership Applications', to: '/admin/applications', icon: Users },
  { label: 'Approved Members', to: '/admin/members', icon: UserCheck },
  { label: 'Leadership', to: '/admin/leadership', icon: Award },
  { label: 'News Management', to: '/admin/news', icon: Newspaper },
  { label: 'Courses', to: '/admin/courses', icon: BookOpen },
  { label: 'Course Enrollments', to: '/admin/enrollments', icon: GraduationCap },
  { label: 'Events', to: '/admin/events', icon: Calendar },
  { label: 'Event Registrations', to: '/admin/event-registrations', icon: Ticket },
  { label: 'Projects', to: '/admin/projects', icon: FolderGit2 },
  { label: 'Gallery', to: '/admin/gallery', icon: ImageIcon },
  { label: 'Contact Messages', to: '/admin/messages', icon: Mail },
  { label: 'Website Settings', to: '/admin/settings', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const { adminSession, logoutAdmin, settings, applications, contactMessages } = useAppData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  if (!adminSession?.isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const pendingCount = applications.filter((a) => a.status === 'Pending').length;
  const unreadMessages = contactMessages.filter((m) => m.status === 'Unread').length;

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#111111] text-white">
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-9 w-9 overflow-hidden rounded-full bg-white p-0.5">
            <MediaImage
              src={settings.logoUrl}
              alt={settings.abbreviation}
              className="h-full w-full rounded-full object-contain"
            />
          </div>
          <div>
            <p className="font-display text-sm font-extrabold tracking-tight text-white">
              {settings.abbreviation} Admin
            </p>
            <p className="text-[11px] text-neutral-400">Admin Console</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-neutral-400 hover:bg-neutral-800 hover:text-white lg:hidden"
          aria-label="Close admin sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin sidebar">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          const badge =
            item.to === '/admin/applications' && pendingCount > 0
              ? pendingCount
              : item.to === '/admin/messages' && unreadMessages > 0
                ? unreadMessages
                : null;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#F06427] text-white shadow-sm'
                    : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {badge !== null && (
                <span className="ml-2 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold">
                  {badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-neutral-800 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-300 transition hover:bg-red-600/20 hover:text-red-300"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F5F5F5] text-[#111111]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Navigation"
        >
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-neutral-200 p-2 text-[#111111] hover:bg-[#F5F5F5] lg:hidden"
              aria-label="Open admin sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-sm font-bold text-[#111111]">JJUTEXA Administration</p>
              <p className="text-xs text-[#6B7280]">
                Signed in as {adminSession.displayName} • {adminSession.role}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] transition hover:bg-[#F5F5F5]"
            >
              <ExternalLink className="h-3.5 w-3.5 text-[#F06427]" />
              Public Website
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
