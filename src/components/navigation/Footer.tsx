import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, Mail, MapPin, Phone, Send, Video, Share2 } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { MediaImage } from '../common/MediaImage';

export const Footer: React.FC = () => {
  const { settings } = useAppData();

  const activeSocials = [
    { label: 'Telegram', url: settings.socialLinks.telegram, icon: <Send className="h-4 w-4" /> },
    { label: 'YouTube', url: settings.socialLinks.youtube, icon: <Video className="h-4 w-4" /> },
    { label: 'TikTok', url: settings.socialLinks.tiktok, icon: <Share2 className="h-4 w-4" /> },
    { label: 'LinkedIn', url: settings.socialLinks.linkedin, icon: <ExternalLink className="h-4 w-4" /> },
    { label: 'Facebook', url: settings.socialLinks.facebook, icon: <ExternalLink className="h-4 w-4" /> },
    { label: 'GitHub', url: settings.socialLinks.github, icon: <ExternalLink className="h-4 w-4" /> },
  ].filter((item) => Boolean(item.url && item.url.trim()));

  const navLinks = [
    { label: 'About JJUTEXA', to: '/about' },
    { label: 'Leadership', to: '/leadership' },
    { label: 'News & Updates', to: '/news' },
    { label: 'Projects', to: '/projects' },
    { label: 'Gallery', to: '/gallery' },
  ];

  const programLinks = [
    { label: 'Courses & Training', to: '/courses' },
    { label: 'Events & Hackathons', to: '/events' },
    { label: 'Membership', to: '/membership' },
    { label: 'Contact Us', to: '/contact' },
    { label: 'Get Your ID', to: '/get-your-id' },
  { label: 'Student Login', to: '/student/login' },
    { label: 'Admin Access', to: '/admin/login' },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#08172C] text-white">
      {/* Decorative top glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#3B8BFF]/60 to-transparent" />
      <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#3B8BFF]/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-[#D4A853]/5 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3 group">
              <div className="h-14 w-14 overflow-hidden rounded-2xl bg-white p-1 shadow-lg shadow-black/20 ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-105">
                <MediaImage
                  src={settings.logoUrl}
                  alt={settings.abbreviation}
                  className="h-full w-full rounded-xl object-contain"
                />
              </div>
              <div>
                <p className="font-display text-xl font-extrabold tracking-tight text-white">
                  {settings.abbreviation}
                </p>
                <p className="text-xs font-medium tracking-wide text-slate-400">
                  Jigjiga University • Institute of Technology
                </p>
              </div>
            </Link>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#D4A853]/30 bg-[#D4A853]/10 px-3 py-1 text-xs font-semibold text-[#E7C97A]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D4A853]" />
              {settings.slogan}
            </p>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-slate-400">
              {settings.footerDescription}
            </p>

            {activeSocials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2.5">
                {activeSocials.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3B8BFF]/50 hover:bg-[#3B8BFF]/10 hover:text-[#6FB0FF]"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/90">
                Association
              </h3>
              <ul className="mt-5 space-y-3">
                {navLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="group inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-white"
                    >
                      <span className="h-px w-0 bg-[#3B8BFF] transition-all duration-200 group-hover:w-3" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/90">
                Programs
              </h3>
              <ul className="mt-5 space-y-3">
                {programLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="group inline-flex items-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-white"
                    >
                      <span className="h-px w-0 bg-[#3B8BFF] transition-all duration-200 group-hover:w-3" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/90">
                Contact
              </h3>
              <ul className="mt-5 space-y-4 text-sm text-slate-400">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B8BFF]/10 text-[#6FB0FF]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <span className="leading-relaxed">{settings.location}</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B8BFF]/10 text-[#6FB0FF]">
                    <Phone className="h-4 w-4" />
                  </span>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="transition hover:text-white"
                  >
                    {settings.phone}
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#3B8BFF]/10 text-[#6FB0FF]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <a
                    href={`mailto:${settings.contactEmail || 'jjutexa@gmail.com'}`}
                    className="break-all transition hover:text-white"
                  >
                    {settings.contactEmail || 'jjutexa@gmail.com'}
                  </a>
                </li>
              </ul>
              <Link
                to="/contact"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#6FB0FF] transition hover:text-white"
              >
                Send us a message
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} {settings.copyrightText}</p>
          <p className="flex items-center gap-2 text-slate-400">
            <span className="h-1 w-1 rounded-full bg-[#3B8BFF]" />
            Built by students, for the future.
          </p>
        </div>
      </div>
    </footer>
  );
};
