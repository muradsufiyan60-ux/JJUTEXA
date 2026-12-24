import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Mail,
  KeyRound,
  Menu,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { MediaImage } from '../components/common/MediaImage';
import { useAppData } from '../contexts/AppDataContext';

type IconComponent = React.ComponentType<{ className?: string }>;

interface NavItem {
  label: string;
  to: string;
  icon: IconComponent;
  end?: boolean;
  badge?: 'pending' | 'messages';
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
      { label: 'Membership Applications', to: '/admin/applications', icon: Users, badge: 'pending' },
      { label: 'Approved Members', to: '/admin/members', icon: UserCheck },
    ],
  },
  {
    label: 'Programs',
    items: [
      { label: 'Courses', to: '/admin/courses', icon: BookOpen },
      { label: 'Course Enrollments', to: '/admin/enrollments', icon: GraduationCap },
      { label: 'Events', to: '/admin/events', icon: Calendar },
      { label: 'Event Registrations', to: '/admin/event-registrations', icon: Ticket },
    ],
  },
  {
    label: 'Content',
    items: [
      { label: 'News Management', to: '/admin/news', icon: Newspaper },
      { label: 'Leadership', to: '/admin/leadership', icon: Award },
      { label: 'Projects', to: '/admin/projects', icon: FolderGit2 },
      { label: 'Gallery', to: '/admin/gallery', icon: ImageIcon },
    ],
  },
  {
    label: 'System',
    items: [
      { label: 'Contact Messages', to: '/admin/messages', icon: Mail, badge: 'messages' },
      { label: 'Website Settings', to: '/admin/settings', icon: Settings },
    ],
  },
];

const ROUTE_TITLES: Record<string, string> = {
  '/admin': 'Overview',
  '/admin/applications': 'Membership Applications',
  '/admin/members': 'Approved Members',
  '/admin/courses': 'Courses',
  '/admin/enrollments': 'Course Enrollments',
  '/admin/events': 'Events',
  '/admin/event-registrations': 'Event Registrations',
  '/admin/news': 'News Management',
  '/admin/leadership': 'Leadership',
  '/admin/projects': 'Projects',
  '/admin/gallery': 'Gallery',
  '/admin/messages': 'Contact Messages',
  '/admin/settings': 'Website Settings',
};

const SIDEBAR_STORAGE_KEY = 'jjutexa_admin_sidebar_collapsed';

const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'AD';

interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  to: string;
  kind: string;
  icon: IconComponent;
  tone: string;
}

const QUICK_LINKS: Array<{ label: string; description: string; to: string; icon: IconComponent; tone: string }> = [
  {
    label: 'Applications',
    description: 'Review and approve membership applications',
    to: '/admin/applications',
    icon: ClipboardList,
    tone: 'bg-[#EEF5FF] text-[#3B8BFF]',
  },
  {
    label: 'Messages',
    description: 'Read contact messages from the website',
    to: '/admin/messages',
    icon: Mail,
    tone: 'bg-violet-50 text-violet-600',
  },
  {
    label: 'Courses & Events',
    description: 'Manage programs, schedules and registrations',
    to: '/admin/courses',
    icon: BookOpen,
    tone: 'bg-emerald-50 text-emerald-600',
  },
  {
    label: 'Website Settings',
    description: 'Branding, contact information and social links',
    to: '/admin/settings',
    icon: Settings,
    tone: 'bg-slate-100 text-slate-600',
  },
];

export const AdminLayout: React.FC = () => {
  const {
    adminSession,
    logoutAdmin,
    settings,
    applications,
    contactMessages,
    leadership,
    news,
    courses,
    enrollments,
    events,
    eventRegistrations,
    projects,
    gallery,
  } = useAppData();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, collapsed ? '1' : '0');
    } catch {
      /* ignore storage errors */
    }
  }, [collapsed]);

  useEffect(() => {
    setSidebarOpen(false);
    setNotificationsOpen(false);
    setProfileOpen(false);
    setSearchOpen(false);
    setSearchQuery('');
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen || searchOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [sidebarOpen, searchOpen]);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
      if (event.key === 'Escape') {
        setSidebarOpen(false);
        setSearchOpen(false);
        setNotificationsOpen(false);
        setProfileOpen(false);
      }
    };
    const handlePointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notificationsRef.current && !notificationsRef.current.contains(target)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handlePointer);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handlePointer);
    };
  }, []);

  const pendingApplications = useMemo(
    () =>
      [...applications]
        .filter((app) => app.status === 'Pending')
        .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    [applications]
  );
  const unreadMessages = useMemo(
    () =>
      [...contactMessages]
        .filter((message) => message.status === 'Unread')
        .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    [contactMessages]
  );
  const pendingCount = pendingApplications.length;
  const unreadCount = unreadMessages.length;
  const notificationCount = pendingCount + unreadCount;

  const searchIndex = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = [];
    applications.forEach((app) =>
      entries.push({
        id: `app-${app.id}`,
        title: app.fullName,
        subtitle: `${app.membershipId ?? app.referenceNumber} • ${app.department} • ${app.status}`,
        to: '/admin/applications',
        kind: 'Application',
        icon: ClipboardList,
        tone: 'bg-[#EEF5FF] text-[#3B8BFF]',
      })
    );
    contactMessages.forEach((message) =>
      entries.push({
        id: `msg-${message.id}`,
        title: message.subject,
        subtitle: `${message.name} • ${message.email}`,
        to: '/admin/messages',
        kind: 'Message',
        icon: Mail,
        tone: 'bg-violet-50 text-violet-600',
      })
    );
    courses.forEach((course) =>
      entries.push({
        id: `course-${course.id}`,
        title: course.title,
        subtitle: `${course.category} • ${course.status}`,
        to: '/admin/courses',
        kind: 'Course',
        icon: BookOpen,
        tone: 'bg-emerald-50 text-emerald-600',
      })
    );
    events.forEach((event) =>
      entries.push({
        id: `event-${event.id}`,
        title: event.title,
        subtitle: `${event.category} • ${event.date}`,
        to: '/admin/events',
        kind: 'Event',
        icon: Calendar,
        tone: 'bg-amber-50 text-amber-600',
      })
    );
    news.forEach((article) =>
      entries.push({
        id: `news-${article.id}`,
        title: article.title,
        subtitle: `${article.category} • ${article.status}`,
        to: '/admin/news',
        kind: 'News',
        icon: Newspaper,
        tone: 'bg-sky-50 text-sky-600',
      })
    );
    leadership.forEach((leader) =>
      entries.push({
        id: `leader-${leader.id}`,
        title: leader.fullName,
        subtitle: `${leader.position} • ${leader.group}`,
        to: '/admin/leadership',
        kind: 'Leader',
        icon: Award,
        tone: 'bg-[#F8F1E2] text-[#A47B28]',
      })
    );
    projects.forEach((project) =>
      entries.push({
        id: `project-${project.id}`,
        title: project.title,
        subtitle: `${project.category} • ${project.status}`,
        to: '/admin/projects',
        kind: 'Project',
        icon: FolderGit2,
        tone: 'bg-indigo-50 text-indigo-600',
      })
    );
    gallery.forEach((item) =>
      entries.push({
        id: `gallery-${item.id}`,
        title: item.title,
        subtitle: `${item.category} • ${item.mediaType}`,
        to: '/admin/gallery',
        kind: 'Gallery',
        icon: ImageIcon,
        tone: 'bg-rose-50 text-rose-600',
      })
    );
    enrollments.forEach((enrollment) =>
      entries.push({
        id: `enrollment-${enrollment.id}`,
        title: enrollment.studentName,
        subtitle: `${enrollment.courseTitle} • ${enrollment.status}`,
        to: '/admin/enrollments',
        kind: 'Enrollment',
        icon: GraduationCap,
        tone: 'bg-emerald-50 text-emerald-600',
      })
    );
    eventRegistrations.forEach((registration) =>
      entries.push({
        id: `reg-${registration.id}`,
        title: registration.studentName,
        subtitle: `${registration.eventTitle} • ${registration.status}`,
        to: '/admin/event-registrations',
        kind: 'Event reg.',
        icon: Ticket,
        tone: 'bg-amber-50 text-amber-600',
      })
    );
    return entries;
  }, [
    applications,
    contactMessages,
    courses,
    events,
    news,
    leadership,
    projects,
    gallery,
    enrollments,
    eventRegistrations,
  ]);

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];
    return searchIndex
      .filter((entry) =>
        `${entry.title} ${entry.subtitle} ${entry.kind}`.toLowerCase().includes(query)
      )
      .slice(0, 14);
  }, [searchIndex, searchQuery]);

  if (!adminSession?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  if (adminSession.mustChangePassword) {
    return <Navigate to="/admin/change-password" replace />;
  }

  const adminName = adminSession.displayName || 'Administrator';
  const adminInitials = initialsOf(adminName);
  const currentTitle = ROUTE_TITLES[location.pathname] ?? 'Overview';

  const handleLogout = async () => {
    await logoutAdmin();
    navigate('/login');
  };

  const getBadge = (item: NavItem): number | null => {
    if (item.badge === 'pending') return pendingCount || null;
    if (item.badge === 'messages') return unreadCount || null;
    return null;
  };

  const renderSidebar = (isCollapsed: boolean, onNavigate?: () => void) => (
    <div className="relative flex h-full flex-col overflow-hidden bg-[linear-gradient(180deg,#071629_0%,#0B1F3B_58%,#0A1B33_100%)] text-white">
      <div className="pointer-events-none absolute -right-16 top-20 h-48 w-48 rounded-full bg-[#3B8BFF]/20 blur-3xl" />
      <div className="pointer-events-none absolute -left-16 bottom-10 h-48 w-48 rounded-full bg-[#D4A853]/10 blur-3xl" />

      <div
        className={`relative flex items-center border-b border-white/10 ${
          isCollapsed ? 'flex-col gap-2.5 px-3 py-4' : 'justify-between gap-2 px-5 py-4'
        }`}
      >
        <Link
          to="/admin"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-3"
          title="JJUTEXA Admin"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.7)] ring-1 ring-white/20">
            <MediaImage
              src={settings.logoUrl}
              alt={settings.abbreviation}
              className="h-full w-full rounded-lg object-contain"
            />
          </span>
          {!isCollapsed && (
            <span className="min-w-0 leading-none">
              <span className="block truncate font-display text-base font-extrabold tracking-tight text-white">
                {settings.abbreviation}
              </span>
              <span className="mt-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8BC2FF]">
                <span className="h-1 w-1 rounded-full bg-[#5BE38B]" />
                Admin Console
              </span>
            </span>
          )}
        </Link>
        {isCollapsed ? (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="hidden h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/10 hover:text-white lg:inline-flex"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/10 hover:text-white lg:inline-flex"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
            {onNavigate && (
              <button
                type="button"
                onClick={onNavigate}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white transition hover:bg-white/20 lg:hidden"
                aria-label="Close admin sidebar"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </>
        )}
      </div>

      <nav
        className="admin-sidebar-scroll relative flex-1 space-y-4 overflow-y-auto px-3 py-4"
        aria-label="Admin sidebar"
      >
        {ADMIN_NAV_GROUPS.map((group, groupIndex) => (
          <div key={group.label}>
            {!isCollapsed ? (
              <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                {group.label}
              </p>
            ) : (
              groupIndex > 0 && <div className="mx-3 mb-3 h-px bg-white/10" />
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const badge = getBadge(item);
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    title={isCollapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `group relative flex items-center rounded-xl text-sm font-semibold transition-all duration-200 ${
                        isCollapsed ? 'justify-center px-2 py-2.5' : 'justify-between gap-2 px-2.5 py-2.5'
                      } ${
                        isActive
                          ? 'bg-gradient-to-r from-[#3B8BFF] to-[#2F74DB] text-white shadow-[0_12px_26px_-14px_rgba(59,139,255,0.95)]'
                          : 'text-slate-300/85 hover:bg-white/[0.06] hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                              isActive
                                ? 'bg-white/15 text-white'
                                : 'bg-white/[0.04] text-slate-400 group-hover:bg-white/10 group-hover:text-[#8BC2FF]'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          {!isCollapsed && (
                            <span className="truncate text-[13px] leading-tight">{item.label}</span>
                          )}
                        </span>
                        {badge !== null && !isCollapsed && (
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-[#3B8BFF]/15 text-[#8BC2FF] ring-1 ring-[#3B8BFF]/25'
                            }`}
                          >
                            {badge > 99 ? '99+' : badge}
                          </span>
                        )}
                        {badge !== null && isCollapsed && (
                          <span
                            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#5BE78B] ring-2 ring-[#0B1F3B]"
                            aria-hidden
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="relative border-t border-white/10 p-3">
        {!isCollapsed ? (
          <>
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.04] p-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B8BFF] to-[#7C5CFF] text-xs font-extrabold text-white shadow-inner">
                {adminInitials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-bold text-white">{adminName}</span>
                <span className="mt-0.5 block truncate text-[10px] font-medium text-slate-400">
                  {adminSession.role}
                </span>
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link
                to="/"
                onClick={onNavigate}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-[11px] font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Website
              </Link>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-2 text-[11px] font-semibold text-slate-300 transition hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B8BFF] to-[#7C5CFF] text-xs font-extrabold text-white"
              title={`${adminName} • ${adminSession.role}`}
            >
              {adminInitials}
            </span>
            <Link
              to="/admin/settings"
              onClick={onNavigate}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
              title="Website settings"
            >
              <Settings className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-500/15 hover:text-red-300"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="admin-shell flex min-h-screen bg-[#F4F7FB] text-[#0B1F3B]">
      {/* Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] lg:block ${
          collapsed ? 'w-[84px]' : 'w-[288px]'
        }`}
      >
        {renderSidebar(collapsed)}
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <div
            className="absolute inset-0 bg-[#04101F]/65 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-[288px] max-w-[88vw] animate-[admin-drawer-in_0.3s_cubic-bezier(0.16,1,0.3,1)] shadow-2xl">
            {renderSidebar(false, () => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl supports-[backdrop-filter]:bg-white/75">
          <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B1F3B] shadow-sm transition hover:border-[#3B8BFF]/40 hover:bg-[#F6F9FF] lg:hidden"
                aria-label="Open admin sidebar"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                  <span className="hidden sm:inline">JJUTEXA Admin</span>
                  <ChevronRight className="hidden h-3 w-3 sm:block" />
                  <span className="truncate text-slate-500">{currentTitle}</span>
                </p>
                <p className="truncate font-display text-base font-extrabold tracking-tight text-[#0B1F3B] sm:text-lg">
                  {currentTitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="hidden h-10 items-center gap-2.5 rounded-xl border border-slate-200 bg-[#F8FAFD] px-3.5 text-left text-sm text-slate-400 transition hover:border-[#3B8BFF]/30 hover:bg-white hover:text-slate-500 md:flex md:w-56 xl:w-72"
                aria-label="Search admin content"
              >
                <Search className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="flex-1 truncate">Search anything…</span>
                <kbd className="hidden shrink-0 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[10px] font-bold text-slate-400 xl:inline">
                  ⌘K
                </kbd>
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F6F9FF] md:hidden"
                aria-label="Search admin content"
              >
                <Search className="h-4 w-4" />
              </button>

              {/* Notifications */}
              <div className="relative" ref={notificationsRef}>
                <button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen((open) => !open);
                    setProfileOpen(false);
                  }}
                  className={`relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                    notificationsOpen
                      ? 'border-[#3B8BFF]/40 bg-[#EEF5FF] text-[#3B8BFF]'
                      : 'border-slate-200 bg-white text-[#0B1F3B] hover:border-[#3B8BFF]/40 hover:bg-[#F6F9FF]'
                  }`}
                  aria-label={`Notifications${notificationCount ? ` (${notificationCount} pending)` : ''}`}
                  aria-expanded={notificationsOpen}
                >
                  <Bell className="h-4 w-4" />
                  {notificationCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gradient-to-br from-[#FF6B6B] to-[#E04141] px-1 text-[10px] font-bold leading-none text-white shadow-[0_4px_10px_-3px_rgba(224,65,65,0.9)]">
                      {notificationCount > 9 ? '9+' : notificationCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div className="fixed left-1/2 top-[4.25rem] z-50 w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_30px_70px_-30px_rgba(11,31,59,0.45)] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[22rem] sm:translate-x-0">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
                      <div>
                        <p className="text-sm font-bold text-[#0B1F3B]">Notifications</p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {notificationCount > 0
                            ? `${notificationCount} item${notificationCount === 1 ? '' : 's'} need attention`
                            : 'You are all caught up'}
                        </p>
                      </div>
                      <span className="rounded-full bg-[#EEF5FF] px-2.5 py-1 text-[10px] font-bold text-[#3B8BFF]">
                        Live
                      </span>
                    </div>

                    <div className="max-h-[60vh] overflow-y-auto p-2">
                      {pendingCount > 0 && (
                        <div>
                          <div className="flex items-center justify-between px-2 pb-1.5 pt-1">
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                              Pending applications
                            </p>
                            <span className="text-[10px] font-bold text-[#3B8BFF]">{pendingCount}</span>
                          </div>
                          {pendingApplications.slice(0, 3).map((app) => (
                            <Link
                              key={app.id}
                              to="/admin/applications"
                              className="flex items-start gap-2.5 rounded-xl px-2 py-2.5 transition hover:bg-[#F6F9FF]"
                            >
                              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF5FF] text-[#3B8BFF]">
                                <ClipboardList className="h-4 w-4" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-bold text-[#0B1F3B]">
                                  {app.fullName}
                                </span>
                                <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                                  {app.membershipId ?? app.referenceNumber} • {app.department}
                                </span>
                              </span>
                              <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-300" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {unreadCount > 0 && (
                        <div className={pendingCount > 0 ? 'mt-1 border-t border-slate-100 pt-1' : ''}>
                          <div className="flex items-center justify-between px-2 pb-1.5 pt-1">
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                              Unread messages
                            </p>
                            <span className="text-[10px] font-bold text-[#3B8BFF]">{unreadCount}</span>
                          </div>
                          {unreadMessages.slice(0, 3).map((message) => (
                            <Link
                              key={message.id}
                              to="/admin/messages"
                              className="flex items-start gap-2.5 rounded-xl px-2 py-2.5 transition hover:bg-[#F6F9FF]"
                            >
                              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                                <Mail className="h-4 w-4" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-bold text-[#0B1F3B]">
                                  {message.subject}
                                </span>
                                <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                                  {message.name} • {message.email}
                                </span>
                              </span>
                              <ChevronRight className="mt-1 h-3.5 w-3.5 shrink-0 text-slate-300" />
                            </Link>
                          ))}
                        </div>
                      )}

                      {notificationCount === 0 && (
                        <div className="flex flex-col items-center px-4 py-8 text-center">
                          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                            <ShieldCheck className="h-5 w-5" />
                          </span>
                          <p className="mt-3 text-sm font-bold text-[#0B1F3B]">Everything is clear</p>
                          <p className="mt-1 text-xs text-slate-500">
                            New applications and unread messages will appear here.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2 border-t border-slate-100 bg-[#FAFCFE] p-3">
                      <Link
                        to="/admin/applications"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F6F9FF]"
                      >
                        Applications
                      </Link>
                      <Link
                        to="/admin/messages"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-bold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F6F9FF]"
                      >
                        Inbox
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <Link
                to="/"
                className="hidden h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-[#0B1F3B] transition hover:border-[#3B8BFF]/40 hover:bg-[#F6F9FF] xl:inline-flex"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#3B8BFF]" />
                Public Website
              </Link>

              {/* Admin Profile */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((open) => !open);
                    setNotificationsOpen(false);
                  }}
                  className="flex h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 pr-2 transition hover:border-[#3B8BFF]/40 hover:bg-[#F6F9FF]"
                  aria-label="Admin profile menu"
                  aria-expanded={profileOpen}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#0B1F3B] to-[#2F6BD8] text-[11px] font-extrabold text-white">
                    {adminInitials}
                  </span>
                  <ChevronDown
                    className={`hidden h-3.5 w-3.5 text-slate-400 transition-transform sm:block ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_30px_70px_-30px_rgba(11,31,59,0.45)]">
                    <div className="border-b border-slate-100 bg-[#F8FAFD] px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1F3B] to-[#2F6BD8] text-xs font-extrabold text-white">
                          {adminInitials}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-[#0B1F3B]">
                            {adminName}
                          </span>
                          <span className="mt-0.5 block truncate text-[11px] font-medium text-slate-500">
                            {adminSession.role}
                          </span>
                        </span>
                      </div>
                      <p className="mt-2.5 truncate rounded-lg bg-white px-2.5 py-1.5 text-[11px] text-slate-500 ring-1 ring-slate-200/70">
                        {adminSession.username}
                      </p>
                    </div>
                    <div className="space-y-0.5 p-1.5">
                      <Link
                        to="/admin/settings"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-[#F6F9FF] hover:text-[#0B1F3B]"
                      >
                        <Settings className="h-4 w-4 text-slate-400" />
                        Website settings
                      </Link>
                      <Link
                        to="/admin/change-password"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-[#F6F9FF] hover:text-[#0B1F3B]"
                      >
                        <KeyRound className="h-4 w-4 text-slate-400" />
                        Change password
                      </Link>
                      <Link
                        to="/"
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-[#F6F9FF] hover:text-[#0B1F3B]"
                      >
                        <ExternalLink className="h-4 w-4 text-slate-400" />
                        View public website
                      </Link>
                    </div>
                    <div className="border-t border-slate-100 p-1.5">
                      <button
                        type="button"
                        onClick={() => void handleLogout()}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="admin-main relative flex-1 px-4 pb-14 pt-6 sm:px-6 lg:px-8 lg:pt-8">
          <div
            key={location.pathname}
            className="admin-page-enter relative mx-auto w-full max-w-[1540px]"
          >
            <Outlet />
          </div>
        </main>
      </div>

      {/* Global Search Palette */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center bg-[#061021]/55 px-3 pt-[10vh] backdrop-blur-sm sm:px-4 sm:pt-[12vh]"
          role="dialog"
          aria-modal="true"
          aria-label="Search admin content"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/60 bg-white shadow-[0_40px_100px_-30px_rgba(4,16,31,0.65)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FF] text-[#3B8BFF]">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search applications, members, messages, courses…"
                className="min-w-0 flex-1 border-0 bg-transparent text-sm font-medium text-[#0B1F3B] outline-none placeholder:text-slate-400 focus:ring-0"
                aria-label="Search query"
              />
              <kbd className="hidden shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-bold text-slate-400 sm:inline">
                ESC
              </kbd>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {searchQuery.trim() === '' ? (
                <>
                  <p className="px-3 pb-1.5 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Quick navigation
                  </p>
                  {QUICK_LINKS.map((link) => {
                    const Icon = link.icon;
                    return (
                      <button
                        key={link.to}
                        type="button"
                        onClick={() => {
                          navigate(link.to);
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#F6F9FF]"
                      >
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${link.tone}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-[#0B1F3B]">{link.label}</span>
                          <span className="mt-0.5 block truncate text-xs text-slate-500">
                            {link.description}
                          </span>
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
                      </button>
                    );
                  })}
                </>
              ) : searchResults.length === 0 ? (
                <div className="flex flex-col items-center px-4 py-10 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Search className="h-5 w-5" />
                  </span>
                  <p className="mt-3 text-sm font-bold text-[#0B1F3B]">No matches found</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try a student name, student ID, phone, course or message subject.
                  </p>
                </div>
              ) : (
                <>
                  <p className="px-3 pb-1.5 pt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    {searchResults.length} result{searchResults.length === 1 ? '' : 's'}
                  </p>
                  {searchResults.map((entry) => {
                    const Icon = entry.icon;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          navigate(entry.to);
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[#F6F9FF]"
                      >
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${entry.tone}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-[#0B1F3B]">
                            {entry.title}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-slate-500">
                            {entry.subtitle}
                          </span>
                        </span>
                        <span className="hidden shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500 sm:inline">
                          {entry.kind}
                        </span>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300" />
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-[#FAFCFE] px-4 py-2.5 text-[11px] text-slate-400 sm:px-5">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#3B8BFF]" />
                Search across every JJUTEXA admin record
              </span>
              <span className="hidden items-center gap-1 sm:inline-flex">
                <kbd className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                  Esc
                </kbd>
                to close
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
