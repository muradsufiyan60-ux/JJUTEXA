import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Shield, UserPlus, X } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { MediaImage } from '../common/MediaImage';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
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
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="h-10 w-10 overflow-hidden rounded-full border border-[#F06427]/30 bg-white p-0.5 shadow-sm transition group-hover:scale-105">
            <MediaImage
              src={settings.logoUrl}
              alt={`${settings.abbreviation} Logo`}
              className="h-full w-full rounded-full object-contain"
            />
          </div>
          <div className="leading-tight">
            <span className="block font-display text-base font-extrabold tracking-tight text-[#111111]">
              {settings.abbreviation}
            </span>
            <span className="hidden text-[11px] font-medium text-[#6B7280] sm:block">
              Jigjiga University Tech Explorers
            </span>
          </div>
        </Link>

        {/* Desktop & Laptop Navigation */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-lg px-2 py-1.5 text-[13px] xl:px-2.5 xl:text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#FFF3ED] font-semibold text-[#F06427]'
                    : 'text-[#111111] hover:bg-[#F5F5F5] hover:text-[#F06427]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <Link
            to={adminSession?.isAuthenticated ? '/admin' : '/admin/login'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-semibold text-[#6B7280] transition hover:border-[#111111] hover:text-[#111111]"
            title="Admin Portal"
          >
            <Shield className="h-3.5 w-3.5" />
            {adminSession?.isAuthenticated ? 'Dashboard' : 'Admin'}
          </Link>
          <Link
            to="/membership"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F06427] px-3.5 py-2 text-xs xl:text-sm font-semibold text-white shadow-sm transition hover:bg-[#D9541C] whitespace-nowrap"
          >
            <UserPlus className="h-4 w-4" />
            Become a Member
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-neutral-200 p-2 text-[#111111] transition hover:bg-[#F5F5F5] lg:hidden"
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-neutral-200 bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#FFF3ED] font-semibold text-[#F06427]'
                      : 'text-[#111111] hover:bg-[#F5F5F5]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-neutral-200 pt-4">
            <Link
              to="/membership"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F06427] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D9541C]"
            >
              <UserPlus className="h-4 w-4" />
              Become a Member
            </Link>
            <Link
              to={adminSession?.isAuthenticated ? '/admin' : '/admin/login'}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-[#111111] transition hover:bg-[#F5F5F5]"
            >
              <Shield className="h-4 w-4" />
              {adminSession?.isAuthenticated ? 'Admin Dashboard' : 'Admin Login'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
