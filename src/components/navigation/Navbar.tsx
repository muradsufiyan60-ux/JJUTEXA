import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  FolderKanban,
  Home as HomeIcon,
  IdCard,
  Images,
  Info,
  LayoutDashboard,
  Mail,
  Menu,
  Newspaper,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { MediaImage } from '../common/MediaImage';

const NAV_ITEMS = [
  { label: 'Home', to: '/', icon: HomeIcon },
  { label: 'About', to: '/about', icon: Info },
  { label: 'Leadership', to: '/leadership', icon: Users },
  { label: 'News', to: '/news', icon: Newspaper },
  { label: 'Courses', to: '/courses', icon: BookOpen },
  { label: 'Events', to: '/events', icon: CalendarDays },
  { label: 'Projects', to: '/projects', icon: FolderKanban },
  { label: 'Gallery', to: '/gallery', icon: Images },
  { label: 'Contact', to: '/contact', icon: Mail },
];

export const Navbar: React.FC = () => {
  const { settings, adminSession, studentSession } = useAppData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === '/';

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const solid = scrolled || !isHome || mobileOpen;

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 lg:px-6">
      <div
        className={`relative mx-auto max-w-7xl overflow-hidden rounded-2xl border border-slate-200/70 bg-white/85 backdrop-blur-2xl transition-all duration-300 supports-[backdrop-filter]:bg-white/75 ${
          solid
            ? 'shadow-[0_18px_50px_-24px_rgba(11,31,59,0.35)]'
            : 'shadow-[0_12px_40px_-26px_rgba(11,31,59,0.22)]'
        }`}
      >
        {/* Premium accent line */}
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#3B8BFF]/70 to-transparent transition-opacity duration-300 ${
            solid ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div className="relative flex h-[68px] items-center justify-between gap-3 px-4 sm:px-5 lg:px-6">
          <Link
            to="/"
            className="group inline-flex shrink-0 items-center gap-2.5"
            aria-label={`${settings.abbreviation} home`}
          >
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-white p-1 shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md">
              <MediaImage
                src={settings.logoUrl}
                alt={`${settings.abbreviation} Logo`}
                className="h-full w-full rounded-lg object-contain"
              />
            </span>
            <span className="leading-none">
              <span className="block font-display text-[18px] font-extrabold tracking-tight text-[#0B1F3B]">
                {settings.abbreviation}
              </span>
              <span className="mt-1 hidden items-center gap-1.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#5B6B7F] sm:flex">
                <span className="h-1 w-1 rounded-full bg-[#D4A853]" />
                Technology Explorers
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden items-center gap-0.5 rounded-full border border-slate-200/70 bg-[#F6F8FB]/90 p-1 xl:flex"
            aria-label="Main navigation"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative rounded-full px-2.5 py-2 text-[13px] font-semibold tracking-[0.01em] whitespace-nowrap transition-all duration-200 2xl:px-3 ${
                    isActive
                      ? 'bg-[#0B1F3B] text-white shadow-[0_6px_16px_-6px_rgba(11,31,59,0.6)]'
                      : 'text-[#4D6076] hover:bg-white hover:text-[#0B1F3B] hover:shadow-sm'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden shrink-0 items-center gap-1.5 xl:flex">
            {adminSession?.isAuthenticated && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-sm font-semibold text-[#51657B] transition-all duration-200 hover:bg-[#F6F8FB] hover:text-[#0B1F3B]"
                title="Open admin dashboard"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
            )}

            <Link
              to={studentSession?.isAuthenticated ? '/member' : '/member/login'}
              className="inline-flex items-center gap-2 rounded-full px-3 py-2.5 text-sm font-semibold text-[#51657B] transition-all duration-200 hover:bg-[#F6F8FB] hover:text-[#0B1F3B]"
              title={studentSession?.isAuthenticated ? 'Open my digital ID card' : 'Get your digital ID'}
            >
              <IdCard className="h-4 w-4" />
              {studentSession?.isAuthenticated ? 'My Card' : 'Get Your ID'}
            </Link>

            <Link
              to="/membership"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#3B8BFF] px-4 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(59,139,255,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2F74DB] hover:shadow-[0_14px_28px_-10px_rgba(59,139,255,0.9)]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
              />
              <UserPlus className="relative h-4 w-4" />
              <span className="relative">Become a Member</span>
              <ArrowRight className="relative h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-[0_8px_20px_-8px_rgba(11,31,59,0.55)] transition-all duration-200 active:scale-95 xl:hidden ${
              mobileOpen ? 'bg-[#3B8BFF] hover:bg-[#2F74DB]' : 'bg-[#0B1F3B] hover:bg-[#132B4D]'
            }`}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            aria-controls="mobile-nav"
          >
            <span className={`relative h-5 w-5 transition-transform duration-300 ${mobileOpen ? 'rotate-90' : 'rotate-0'}`}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </span>
          </button>
        </div>

        {/* Mobile Drawer */}
        <div
          id="mobile-nav"
          className={`overflow-hidden border-t border-slate-200/70 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] xl:hidden ${
            mobileOpen ? 'max-h-[calc(100dvh-6rem)] opacity-100' : 'pointer-events-none max-h-0 opacity-0'
          }`}
        >
          <div className="max-h-[calc(100dvh-6rem)] overflow-y-auto bg-white/95 p-3 backdrop-blur-2xl">
            <nav className="grid gap-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    style={{ transitionDelay: mobileOpen ? `${idx * 18}ms` : '0ms' }}
                    className={({ isActive }) =>
                      `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-[#EEF5FF] text-[#0B1F3B] ring-1 ring-[#3B8BFF]/10'
                          : 'text-[#4D6076] hover:bg-[#F6F8FB] hover:text-[#0B1F3B]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3">
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                              isActive
                                ? 'bg-[#3B8BFF] text-white shadow-sm'
                                : 'bg-[#F1F5F9] text-[#5B6B7F] group-hover:bg-[#EEF5FF] group-hover:text-[#3B8BFF]'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          {item.label}
                        </span>
                        <ArrowRight
                          className={`h-4 w-4 transition-all ${
                            isActive
                              ? 'translate-x-0 text-[#3B8BFF] opacity-100'
                              : '-translate-x-1 text-slate-400 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                          }`}
                        />
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-3 grid gap-2 border-t border-slate-200/70 p-1 pt-3">
              <Link
                to="/membership"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B8BFF] px-4 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(59,139,255,0.7)] transition hover:bg-[#2F74DB]"
              >
                <UserPlus className="h-4 w-4" />
                Become a Member
              </Link>
              <Link
                to={studentSession?.isAuthenticated ? '/member' : '/member/login'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-[#0B1F3B] transition hover:border-slate-300 hover:bg-white"
              >
                <IdCard className="h-4 w-4 text-[#5B6B7F]" />
                {studentSession?.isAuthenticated ? 'My Digital ID Card' : 'Get Your ID'}
              </Link>
              {adminSession?.isAuthenticated && (
                <Link
                  to="/admin"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-sm font-semibold text-[#0B1F3B] transition hover:border-slate-300 hover:bg-white"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#5B6B7F]" />
                  Admin Dashboard
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
