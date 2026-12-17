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

  const memberHref = studentSession?.isAuthenticated ? '/member' : '/member/login';
  const memberLabel = studentSession?.isAuthenticated ? 'My Card' : 'Get Your ID';
  const memberTitle = studentSession?.isAuthenticated
    ? 'Open my digital ID card'
    : 'Get your digital ID';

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

      <div className="relative mx-auto max-w-7xl">
        {/* Main glass pill */}
        <div
          className={`relative overflow-hidden rounded-2xl border backdrop-blur-2xl transition-all duration-500 ${
            !hasDarkPageHeader && !scrolled
              ? 'border-white/[0.12] bg-[#07182F]/95 shadow-[0_24px_60px_-24px_rgba(2,10,24,0.75)] supports-[backdrop-filter]:bg-[#07182F]/90'
              : scrolled
                ? 'border-white/[0.13] bg-[#06152B]/90 shadow-[0_24px_60px_-24px_rgba(2,10,24,0.95)] supports-[backdrop-filter]:bg-[#06152B]/80'
                : 'border-white/[0.10] bg-[#07182F]/75 shadow-[0_18px_50px_-28px_rgba(2,10,24,0.85)] supports-[backdrop-filter]:bg-[#07182F]/60'
          }`}
        >
          {/* Ambient background layers */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(59,139,255,0.16)_0%,transparent_30%,transparent_70%,rgba(212,168,83,0.11)_100%)]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-20 -top-24 h-48 w-48 rounded-full bg-[#3B8BFF]/25 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 right-16 h-40 w-40 rounded-full bg-[#D4A853]/15 blur-3xl"
          />
          <div
            aria-hidden
            className="bg-tech-grid pointer-events-none absolute inset-0 opacity-[0.16]"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#6FB0FF]/80 to-transparent"
          />
          <div
            aria-hidden
            className={`pointer-events-none absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-[#3B8BFF]/80 to-transparent transition-opacity duration-500 ${
              scrolled ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <div
            className={`relative flex items-center justify-between gap-3 px-3.5 transition-[height] duration-300 sm:px-5 lg:px-6 ${
              scrolled ? 'h-[62px]' : 'h-[70px]'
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
                  className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-[#3B8BFF]/60 via-transparent to-[#D4A853]/50 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100"
                />
                <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-white/20 bg-white p-1 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.85)] ring-1 ring-inset ring-white/50 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-[1.03]">
                  <MediaImage
                    src={settings.logoUrl}
                    alt={`${settings.abbreviation} Logo`}
                    className="h-full w-full rounded-lg object-contain"
                  />
                </span>
              </span>
              <span className="leading-none">
                <span className="block bg-gradient-to-r from-white via-[#EAF3FF] to-[#A9D2FF] bg-clip-text font-display text-[18px] font-extrabold tracking-[-0.02em] text-transparent sm:text-[19px]">
                  {settings.abbreviation}
                </span>
                <span className="mt-1.5 hidden items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.2em] text-slate-400 sm:flex">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#D4A853]/70" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#D4A853]" />
                  </span>
                  Technology Explorers
                </span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav
              className="hidden items-center gap-0.5 rounded-full border border-white/10 bg-white/[0.045] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl xl:flex"
              aria-label="Main navigation"
            >
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `relative whitespace-nowrap rounded-full px-2.5 py-2 text-[12.5px] font-semibold tracking-[0.005em] transition-all duration-300 2xl:px-3.5 2xl:text-[13px] ${
                      isActive
                        ? 'bg-gradient-to-br from-[#3B8BFF] to-[#2F6BD8] text-white shadow-[0_10px_22px_-10px_rgba(59,139,255,0.95),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-inset ring-white/20'
                        : 'text-slate-300 hover:bg-white/[0.08] hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden shrink-0 items-center gap-2.5 xl:flex">
              {adminSession?.isAuthenticated && (
                <Link
                  to="/admin"
                  className="group inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 text-[12.5px] font-semibold text-slate-200 transition-all duration-300 hover:border-[#3B8BFF]/50 hover:bg-[#3B8BFF]/10 hover:text-white"
                  title="Open admin dashboard"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#8BC2FF] transition-transform duration-300 group-hover:scale-110" />
                  <span className="hidden 2xl:inline">Dashboard</span>
                  <span className="sr-only 2xl:hidden">Dashboard</span>
                </Link>
              )}

              <div className="flex flex-col items-stretch gap-1">
                <Link
                  to="/membership"
                  className="group relative inline-flex h-9 items-center justify-center gap-2 overflow-hidden rounded-full bg-[linear-gradient(135deg,#3B8BFF_0%,#2F74DB_55%,#255FC0_100%)] px-4 text-[12.5px] font-bold text-white shadow-[0_12px_28px_-12px_rgba(59,139,255,0.95),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-inset ring-white/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-12px_rgba(59,139,255,1)]"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                  <UserPlus className="relative h-4 w-4" />
                  <span className="relative">Become a Member</span>
                  <ArrowRight className="relative h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  to={memberHref}
                  className="group inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.1em] text-slate-300 transition-all duration-300 hover:text-white"
                  title={memberTitle}
                >
                  <IdCard className="h-3.5 w-3.5 text-[#8BC2FF] transition-transform duration-300 group-hover:scale-110" />
                  <span className="border-b border-transparent pb-px transition-colors duration-300 group-hover:border-[#8BC2FF]/60">
                    {memberLabel}
                  </span>
                  <ArrowRight className="h-3 w-3 text-[#8BC2FF] opacity-70 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100" />
                </Link>
              </div>
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border transition-all duration-300 active:scale-95 xl:hidden ${
                mobileOpen
                  ? 'border-[#3B8BFF]/50 bg-[linear-gradient(135deg,#3B8BFF,#2F6BD8)] text-white shadow-[0_10px_24px_-10px_rgba(59,139,255,0.95)]'
                  : 'border-white/10 bg-white/[0.05] text-white backdrop-blur-xl hover:border-white/25 hover:bg-white/[0.1]'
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
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-[#06152B]/95 shadow-[0_34px_90px_-24px_rgba(2,10,24,0.95)] backdrop-blur-2xl">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#6FB0FF]/80 to-transparent"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full bg-[#3B8BFF]/20 blur-3xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-24 -left-16 h-48 w-48 rounded-full bg-[#D4A853]/10 blur-3xl"
            />
            <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-[0.14]" />

            <div className="relative max-h-[calc(100dvh-7rem)] overflow-y-auto p-3">
              <nav className="grid gap-1" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-300 ${
                          isActive
                            ? 'bg-[linear-gradient(120deg,rgba(59,139,255,0.26)_0%,rgba(59,139,255,0.08)_100%)] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ring-1 ring-inset ring-[#3B8BFF]/40'
                            : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <span className="flex items-center gap-3">
                            <span
                              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-300 ${
                                isActive
                                  ? 'bg-gradient-to-br from-[#3B8BFF] to-[#2F6BD8] text-white shadow-[0_8px_18px_-8px_rgba(59,139,255,0.9)]'
                                  : 'bg-white/[0.05] text-[#8BC2FF] group-hover:bg-white/[0.1] group-hover:text-white'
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

              <div className="mt-3 grid gap-2 border-t border-white/10 p-1 pt-3">
                <Link
                  to="/membership"
                  onClick={() => setMobileOpen(false)}
                  className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[linear-gradient(135deg,#3B8BFF_0%,#2F74DB_55%,#255FC0_100%)] px-4 py-3 text-sm font-bold text-white shadow-[0_14px_30px_-12px_rgba(59,139,255,0.95),inset_0_1px_0_rgba(255,255,255,0.25)] ring-1 ring-inset ring-white/20 transition-all duration-300 active:scale-[0.99]"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                  />
                  <UserPlus className="relative h-4 w-4" />
                  <span className="relative">Become a Member</span>
                  <ArrowRight className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>

                <Link
                  to={memberHref}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-slate-100 backdrop-blur transition-all duration-300 hover:border-[#3B8BFF]/50 hover:bg-[#3B8BFF]/10 hover:text-white"
                >
                  <IdCard className="h-4 w-4 text-[#8BC2FF]" />
                  {studentSession?.isAuthenticated ? 'My Digital ID Card' : 'Get Your ID'}
                </Link>

                {adminSession?.isAuthenticated && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-slate-100 backdrop-blur transition-all duration-300 hover:border-[#3B8BFF]/50 hover:bg-[#3B8BFF]/10 hover:text-white"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#8BC2FF]" />
                    Admin Dashboard
                  </Link>
                )}
              </div>

              <div className="mt-3 flex items-center justify-center gap-2 px-1 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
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
