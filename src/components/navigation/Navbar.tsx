import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, LogIn, Menu, UserPlus, X } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { MediaImage } from '../common/MediaImage';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Leadership', to: '/leadership' },
  { label: 'News', to: '/news' },
  { label: 'Courses', to: '/courses' },
  { label: 'Events', to: '/events' },
  { label: 'Projects', to: '/projects' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
];

export const Navbar: React.FC = () => {
  const { settings, adminSession } = useAppData();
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

  const solid = scrolled || !isHome || mobileOpen;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`relative transition-all duration-300 ${
          solid
            ? 'border-b border-slate-200/80 bg-white/106 shadow-[0_10px_30px_-18px_rgba(11,31,59,0.35)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/[0.78]'
            : 'border-b border-white/10 bg-transparent'
        }`}
      >
        {/* subtle premium accent line */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#3B8BFF]/70 to-transparent transition-opacity duration-300 ${
            solid ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="group inline-flex items-center gap-3 shrink-0" aria-label={`${settings.abbreviation} home`}>
            <div
              className={`relative h-11 w-11 overflow-hidden rounded-2xl p-0.5 ring-1 transition-all duration-300 group-hover:scale-[1.03] ${
                solid
                  ? 'bg-white ring-slate-200 shadow-sm'
                  : 'bg-white/95 ring-white/25 shadow-[0_8px_20px_-10px_rgba(0,0,0,0.45)]'
              }`}
            >
              <MediaImage
                src={settings.logoUrl}
                alt={`${settings.abbreviation} Logo`}
                className="h-full w-full rounded-[14px] object-contain"
              />
            </div>
            <div className="leading-none">
              <span
                className={`block font-display text-[18px] font-extrabold tracking-tight transition-colors duration-300 ${
                  solid ? 'text-[#0B1F3B]' : 'text-white'
                }`}
              >
                {settings.abbreviation}
              </span>
              <span
                className={`mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.22em] sm:block transition-colors duration-300 ${
                  solid ? 'text-[#5B6B7F]' : 'text-white/72'
                }`}
              >
                Technology Explorers
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group relative rounded-xl px-3 py-2 text-[13px] font-semibold tracking-[0.01em] transition-all duration-200 whitespace-nowrap xl:px-3.5 xl:text-sm ${
                    isActive
                      ? solid
                        ? 'text-[#0B1F3B]'
                        : 'text-white'
                      : solid
                        ? 'text-[#4D6076] hover:bg-[#F6F8FB] hover:text-[#0B1F3B]'
                        : 'text-white/78 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className="relative z-10">{item.label}</span>
                    <span
                      className={`absolute inset-x-2 -bottom-[1px] h-[2px] rounded-full bg-gradient-to-r from-[#3B8BFF] to-[#6FB0FF] transition-all duration-300 ${
                        isActive ? 'opacity-100 scale-x-100' : 'opacity-0 scale-x-0'
                      }`}
                    />
                    {isActive && solid && (
                      <span className="absolute inset-0 -z-0 rounded-xl bg-[#F3F7FF] ring-1 ring-[#3B8BFF]/10" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex shrink-0">
            <Link
              to={adminSession?.isAuthenticated ? '/admin' : '/admin/login'}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                solid
                  ? 'text-[#51657B] hover:bg-[#F6F8FB] hover:text-[#0B1F3B]'
                  : 'text-white/82 hover:bg-white/10 hover:text-white'
              }`}
              title={adminSession?.isAuthenticated ? 'Open dashboard' : 'Login'}
            >
              <LogIn className="h-4 w-4" />
              {adminSession?.isAuthenticated ? 'Dashboard' : 'Login'}
            </Link>

            <span className={`hidden h-6 w-px xl:block ${solid ? 'bg-slate-200' : 'bg-white/[0.15]'}`} aria-hidden="true" />

            <Link
              to="/membership"
              className="group inline-flex items-center gap-2 rounded-xl bg-[#3B8BFF] px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(59,139,255,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#2F74DB] hover:shadow-[0_14px_28px_-10px_rgba(59,139,255,0.9)]"
            >
              <UserPlus className="h-4 w-4" />
              <span>Become a Member</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-200 lg:hidden ${
              solid
                ? 'border-slate-200 bg-white text-[#0B1F3B] hover:bg-[#F6F8FB]'
                : 'border-white/20 bg-white/10 text-white hover:bg-white/[0.15] backdrop-blur-sm'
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
          className={`lg:hidden overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            mobileOpen ? 'max-h-[calc(100dvh-76px)] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'
          }`}
        >
          <div className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-slate-200/80 bg-white/[0.96] backdrop-blur-xl">
            <div className="mx-auto max-w-7xl px-4 pb-6 pt-4 sm:px-6">
              <nav className="flex flex-col gap-1.5" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item, idx) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    style={{ transitionDelay: mobileOpen ? `${idx * 18}ms` : '0ms' }}
                    className={({ isActive }) =>
                      `group flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm font-semibold transition-all duration-200 ${
                        isActive
                          ? 'bg-[#EEF5FF] text-[#0B1F3B] ring-1 ring-[#3B8BFF]/12'
                          : 'text-[#4D6076] hover:bg-[#F6F8FB] hover:text-[#0B1F3B]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span className="flex items-center gap-3">
                          <span className={`h-1.5 w-1.5 rounded-full transition-all ${isActive ? 'bg-[#3B8BFF] scale-100' : 'bg-slate-300 scale-75 group-hover:bg-[#8BC2FF]'}`} />
                          {item.label}
                        </span>
                        <ArrowRight className={`h-4 w-4 transition-all ${isActive ? 'text-[#3B8BFF] translate-x-0 opacity-100' : 'text-slate-400 -translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'}`} />
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-5 grid gap-3 border-t border-slate-200 pt-5">
                <Link
                  to="/membership"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#3B8BFF] px-4 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(59,139,255,0.7)] transition hover:bg-[#2F74DB]"
                >
                  <UserPlus className="h-4 w-4" />
                  Become a Member
                </Link>
                <Link
                  to={adminSession?.isAuthenticated ? '/admin' : '/admin/login'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-sm font-semibold text-[#0B1F3B] transition hover:bg-white hover:border-slate-300"
                >
                  <LogIn className="h-4 w-4 text-[#5B6B7F]" />
                  {adminSession?.isAuthenticated ? 'Open Dashboard' : 'Login'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
