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
  KeyRound,
  LayoutDashboard,
  LogIn,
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

const DARK_HEADER_PATHS = new Set([
  '/',
  '/about',
  '/leadership',
  '/news',
  '/courses',
  '/events',
  '/projects',
  '/gallery',
  '/membership',
  '/get-your-id',
  '/student/login',
  '/student/dashboard',
  '/member/login',
  '/member',
  '/contact',
]);

export const Navbar: React.FC = () => {
  const { settings, adminSession, studentSession } = useAppData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const hasDarkPageHeader = DARK_HEADER_PATHS.has(location.pathname);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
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

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1280) setMobileOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const studentHref = studentSession?.isAuthenticated ? '/student/dashboard' : '/student/login';
  const studentLabel = studentSession?.isAuthenticated ? 'My Dashboard' : 'Student Login';

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 lg:px-6">
      {/* Seamless backdrop matching the dark page header at the top of the page */}
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-0 h-full bg-[#08172C] transition-opacity duration-500 ${
          !scrolled && hasDarkPageHeader ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {mobileOpen && (
        <div
          aria-hidden
          className="fixed inset-0 -z-10 bg-[#020913]/70 backdrop-blur-sm xl:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="relative mx-auto max-w-7xl 2xl:max-w-[1500px]">
        {/* Floating glass navigation bar */}
        <div
          className={`relative overflow-hidden rounded-[20px] border backdrop-blur-2xl transition-all duration-500 ${
            scrolled
              ? 'border-white/[0.12] bg-[#06152B]/90 shadow-[0_18px_50px_-26px_rgba(2,10,24,0.95)] supports-[backdrop-filter]:bg-[#06152B]/78'
              : hasDarkPageHeader
                ? 'border-white/[0.08] bg-[#07182F]/60 shadow-[0_18px_44px_-30px_rgba(2,10,24,0.8)] supports-[backdrop-filter]:bg-[#07182F]/45'
                : 'border-white/[0.1] bg-[#07182F]/85 shadow-[0_18px_44px_-30px_rgba(2,10,24,0.8)] supports-[backdrop-filter]:bg-[#07182F]/75'
          }`}
        >
          {/* Refined ambient layers */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.07)_0%,rgba(255,255,255,0)_45%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -right-20 top-1/2 h-36 w-72 -translate-y-1/2 rounded-full bg-[#3B8BFF]/15 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#9CCBFF]/70 to-transparent"
          />
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-[#3B8BFF]/60 to-transparent transition-opacity duration-500 ${
              scrolled ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <div
            className={`relative flex items-center justify-between gap-3 px-3 transition-[height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] sm:px-4 lg:px-5 ${
              scrolled ? 'h-[58px]' : 'h-[68px]'
            }`}
          >
            {/* Brand */}
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="group inline-flex shrink-0 items-center gap-2.5"
              aria-label={`${settings.abbreviation} home`}
            >
              <span className="relative">
                <span
                  aria-hidden
                  className="absolute -inset-1 rounded-2xl bg-[#3B8BFF]/45 opacity-0 blur-lg transition-opacity duration-300 group-hover:opacity-100"
                />
                <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-[13px] bg-white p-1 shadow-[0_8px_20px_-10px_rgba(0,0,0,0.9)] ring-1 ring-white/25 transition-transform duration-300 group-hover:scale-[1.04]">
                  <MediaImage
                    src={settings.logoUrl}
                    alt={`${settings.abbreviation} Logo`}
                    className="h-full w-full rounded-[9px] object-contain"
                  />
                </span>
              </span>
              <span className="leading-none">
                <span className="block bg-gradient-to-r from-white via-white to-[#B9D6FF] bg-clip-text font-display text-[18px] font-extrabold tracking-[-0.02em] text-transparent sm:text-[19px]">
                  {settings.abbreviation}
                </span>
                <span className="mt-1.5 hidden items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400 sm:flex">
                  <span className="h-1 w-1 rounded-full bg-[#D4A853] shadow-[0_0_8px_rgba(212,168,83,0.9)]" />
                  Technology Explorers
                </span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav
              className="hidden items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.035] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] backdrop-blur-xl xl:flex"
              aria-label="Main navigation"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `relative whitespace-nowrap rounded-full px-[7px] py-2 text-[12px] font-semibold tracking-[0.01em] transition-all duration-300 2xl:px-3.5 2xl:text-[13px] ${
                      isActive
                        ? 'bg-[linear-gradient(180deg,rgba(255,255,255,0.14),rgba(255,255,255,0.05))] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_10px_24px_-14px_rgba(59,139,255,0.85)] ring-1 ring-inset ring-white/[0.12]'
                        : 'text-slate-300/90 hover:bg-white/[0.055] hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden shrink-0 items-center gap-1 xl:flex 2xl:gap-2">
              {adminSession?.isAuthenticated && (
                <Link
                  to="/admin"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-300 transition-all duration-300 hover:bg-white/[0.06] hover:text-white"
                  title="Open admin dashboard"
                  aria-label="Open admin dashboard"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#8BC2FF] transition-transform duration-300 hover:scale-110" />
                </Link>
              )}

              <Link
                to={studentHref}
                className="group inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.12] bg-white/[0.06] px-3 text-[12.5px] font-semibold text-slate-100 backdrop-blur-xl transition-all duration-300 hover:border-[#8BC2FF]/45 hover:bg-white/[0.11] hover:text-white 2xl:gap-2 2xl:px-3.5"
                title={
                  studentSession?.isAuthenticated
                    ? 'Open my Student Dashboard'
                    : 'Student login with your university email and password'
                }
                aria-label={studentLabel}
              >
                {studentSession?.isAuthenticated ? (
                  <IdCard className="h-4 w-4 shrink-0 text-[#8BC2FF]" />
                ) : (
                  <KeyRound className="h-4 w-4 shrink-0 text-[#8BC2FF]" />
                )}
                <span className="2xl:hidden">
                  {studentSession?.isAuthenticated ? 'Dashboard' : 'Student'}
                </span>
                <span className="hidden 2xl:inline">{studentLabel}</span>
              </Link>

              <Link
                to="/admin/login"
                className="group inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-[12.5px] font-semibold text-slate-300 transition-all duration-300 hover:bg-white/[0.06] hover:text-white 2xl:px-2.5"
                title="Administrator login"
              >
                <LogIn className="h-4 w-4 text-[#8BC2FF]" />
                <span>{adminSession?.isAuthenticated ? 'Admin' : 'Login'}</span>
              </Link>

              <Link
                to="/membership"
                className="group relative inline-flex h-9 items-center justify-center gap-1.5 overflow-hidden rounded-full bg-[linear-gradient(135deg,#4F9BFF_0%,#3B8BFF_45%,#2F6BD8_100%)] px-4 text-[12.5px] font-bold text-white shadow-[0_10px_26px_-12px_rgba(59,139,255,0.95),inset_0_1px_0_rgba(255,255,255,0.28)] ring-1 ring-inset ring-white/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-12px_rgba(59,139,255,1)]"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
                <UserPlus className="relative h-3.5 w-3.5" />
                <span className="relative">Become a Member</span>
                <ArrowRight className="relative h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 active:scale-95 xl:hidden ${
                mobileOpen
                  ? 'border-[#3B8BFF]/50 bg-[#3B8BFF]/20 text-white shadow-[0_0_22px_-6px_rgba(59,139,255,0.9)]'
                  : 'border-white/[0.12] bg-white/[0.05] text-white backdrop-blur-xl hover:border-white/25 hover:bg-white/[0.1]'
              }`}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-controls="mobile-nav"
            >
              <span
                className={`relative h-5 w-5 transition-transform duration-300 ${
                  mobileOpen ? 'rotate-90' : 'rotate-0'
                }`}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Floating Menu */}
        <div
          id="mobile-nav"
          aria-hidden={!mobileOpen}
          className={`absolute inset-x-0 top-full z-50 mt-2 origin-top transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] xl:hidden ${
            mobileOpen
              ? 'visible pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'invisible pointer-events-none -translate-y-2 scale-[0.98] opacity-0'
          }`}
        >
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#07182F]/95 shadow-[0_32px_80px_-24px_rgba(2,10,24,0.95)] backdrop-blur-2xl">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#9CCBFF]/70 to-transparent"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[#3B8BFF]/18 blur-3xl"
            />

            <div className="relative max-h-[calc(100dvh-7rem)] overflow-y-auto p-2.5">
              <nav className="grid gap-0.5" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center justify-between rounded-2xl px-2.5 py-2 text-sm font-semibold transition-all duration-300 ${
                          isActive
                            ? 'bg-white/[0.07] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-inset ring-white/[0.08]'
                            : 'text-slate-300/90 hover:bg-white/[0.045] hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-3">
                            <span
                              className={`flex h-8 w-8 items-center justify-center rounded-[10px] transition-all duration-300 ${
                                isActive
                                  ? 'bg-[linear-gradient(135deg,#4F9BFF,#2F6BD8)] text-white shadow-[0_8px_18px_-8px_rgba(59,139,255,0.9)]'
                                  : 'bg-white/[0.045] text-[#8BC2FF] group-hover:bg-white/[0.09] group-hover:text-white'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            {item.label}
                          </span>
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full transition-all duration-300 ${
                              isActive
                                ? 'bg-white/10 text-[#8BC2FF]'
                                : '-translate-x-1 text-slate-500 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'
                            }`}
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </nav>

              <div className="mt-2 grid gap-2 border-t border-white/[0.08] p-1 pt-3">
                <Link
                  to={studentHref}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#8BC2FF]/25 bg-[#3B8BFF]/10 px-4 py-3 text-sm font-bold text-white backdrop-blur transition-all duration-300 hover:border-[#8BC2FF]/45 hover:bg-[#3B8BFF]/20"
                >
                  {studentSession?.isAuthenticated ? (
                    <IdCard className="h-4 w-4 text-[#8BC2FF]" />
                  ) : (
                    <KeyRound className="h-4 w-4 text-[#8BC2FF]" />
                  )}
                  {studentLabel}
                </Link>

                <Link
                  to="/admin/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.12] bg-white/[0.05] px-4 py-3 text-sm font-semibold text-slate-100 backdrop-blur transition-all duration-300 hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
                >
                  <LogIn className="h-4 w-4 text-[#8BC2FF]" />
                  Login
                </Link>

                <Link
                  to="/membership"
                  onClick={() => setMobileOpen(false)}
                  className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#4F9BFF_0%,#3B8BFF_45%,#2F6BD8_100%)] px-4 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-12px_rgba(59,139,255,0.95),inset_0_1px_0_rgba(255,255,255,0.28)] ring-1 ring-inset ring-white/20 transition-all duration-300 active:scale-[0.99]"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                  <UserPlus className="relative h-4 w-4" />
                  <span className="relative">Become a Member</span>
                  <ArrowRight className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>

                {adminSession?.isAuthenticated && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/[0.12] bg-white/[0.05] px-4 py-3 text-sm font-semibold text-slate-100 backdrop-blur transition-all duration-300 hover:border-white/25 hover:bg-white/[0.1] hover:text-white"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#8BC2FF]" />
                    Admin Dashboard
                  </Link>
                )}
              </div>

              <div className="mt-3 flex items-center justify-center gap-2 px-1 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                <span className="h-1 w-1 rounded-full bg-[#D4A853]" />
                Jigjiga University · Institute of Technology
                <span className="h-1 w-1 rounded-full bg-[#D4A853]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
