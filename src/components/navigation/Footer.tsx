import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Clock,
  Compass,
  Facebook,
  FolderKanban,
  Github,
  Headset,
  Home,
  IdCard,
  Images,
  Info,
  KeyRound,
  Layers,
  Linkedin,
  Mail,
  MapPin,
  Music2,
  Newspaper,
  Phone,
  Send,
  Sparkles,
  UserPlus,
  Users,
  Youtube,
  type LucideIcon,
} from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { MediaImage } from '../common/MediaImage';

interface FooterLink {
  label: string;
  to: string;
  icon: LucideIcon;
}

const QUICK_LINKS: FooterLink[] = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'About JJUTEXA', to: '/about', icon: Info },
  { label: 'Leadership', to: '/leadership', icon: Users },
  { label: 'News & Updates', to: '/news', icon: Newspaper },
  { label: 'Gallery', to: '/gallery', icon: Images },
  { label: 'Contact Us', to: '/contact', icon: Mail },
];

const SERVICE_LINKS: FooterLink[] = [
  { label: 'Courses & Training', to: '/courses', icon: BookOpen },
  { label: 'Events & Hackathons', to: '/events', icon: CalendarDays },
  { label: 'Student Projects', to: '/projects', icon: FolderKanban },
  { label: 'Membership', to: '/membership', icon: UserPlus },
  { label: 'Get Your ID', to: '/get-your-id', icon: IdCard },
  { label: 'Login', to: '/login', icon: KeyRound },
];

export const Footer: React.FC = () => {
  const { settings } = useAppData();
  const year = new Date().getFullYear();

  const activeSocials = [
    { label: 'Telegram', url: settings.socialLinks.telegram, icon: Send },
    { label: 'YouTube', url: settings.socialLinks.youtube, icon: Youtube },
    { label: 'TikTok', url: settings.socialLinks.tiktok, icon: Music2 },
    { label: 'LinkedIn', url: settings.socialLinks.linkedin, icon: Linkedin },
    { label: 'Facebook', url: settings.socialLinks.facebook, icon: Facebook },
    { label: 'GitHub', url: settings.socialLinks.github, icon: Github },
  ].filter((item) => Boolean(item.url && item.url.trim().length > 0));

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden bg-[#08172C] text-white">
      {/* Ambient background layers matching the navbar and page headers */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_82%_0%,rgba(59,139,255,0.20),transparent_62%),radial-gradient(ellipse_45%_45%_at_4%_95%,rgba(212,168,83,0.10),transparent_60%),linear-gradient(180deg,#07182F_0%,#08172C_45%,#04101F_100%)]"
      />
      <div aria-hidden className="bg-tech-grid pointer-events-none absolute inset-0 opacity-25" />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#3B8BFF]/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 bottom-24 h-80 w-80 rounded-full bg-[#D4A853]/[0.07] blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9CCBFF]/70 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-10 top-0 h-24 bg-gradient-to-b from-[#3B8BFF]/[0.08] to-transparent"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-16 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 sm:gap-y-12 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.8fr)_minmax(0,0.95fr)_minmax(0,1.1fr)] xl:gap-x-10">
          {/* About JJUTEXA */}
          <div className="sm:col-span-2 xl:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#3B8BFF]/25 bg-[#3B8BFF]/10 text-[#8BC2FF]">
                <Sparkles className="h-3 w-3" />
              </span>
              <h3 className="font-display text-sm font-bold tracking-tight text-white">
                About JJUTEXA
              </h3>
            </div>
            <span
              aria-hidden
              className="mt-4 block h-px w-10 bg-gradient-to-r from-[#3B8BFF]/70 to-transparent"
            />

            <Link
              to="/"
              className="group mt-5 inline-flex items-center gap-3 focus-visible:outline-offset-4"
              aria-label={`${settings.abbreviation} home`}
            >
              <span className="relative shrink-0">
                <span
                  aria-hidden
                  className="absolute -inset-1 rounded-2xl bg-[#3B8BFF]/45 opacity-0 blur-lg transition-opacity duration-500 group-hover:opacity-100"
                />
                <span className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-[15px] bg-white p-1 shadow-[0_12px_28px_-12px_rgba(0,0,0,0.9)] ring-1 ring-white/25 transition-transform duration-300 group-hover:scale-[1.04]">
                  <MediaImage
                    src={settings.logoUrl}
                    alt={`${settings.abbreviation} Logo`}
                    className="h-full w-full rounded-[11px] object-contain"
                  />
                </span>
              </span>
              <span className="min-w-0 leading-none">
                <span className="block bg-gradient-to-r from-white via-white to-[#B9D6FF] bg-clip-text font-display text-[21px] font-extrabold tracking-[-0.02em] text-transparent">
                  {settings.abbreviation}
                </span>
                <span className="mt-1.5 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  <span className="h-1 w-1 rounded-full bg-[#D4A853] shadow-[0_0_8px_rgba(212,168,83,0.9)]" />
                  Technology Explorers
                </span>
              </span>
            </Link>

            <p className="mt-4 text-xs font-semibold tracking-wide text-slate-400">
              {settings.associationName}
            </p>

            <p className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-[#D4A853]/25 bg-[#D4A853]/10 px-3 py-1.5 text-[11px] font-semibold leading-snug text-[#E7C97A]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A853] shadow-[0_0_8px_rgba(212,168,83,0.75)]" />
              <span className="min-w-0">{settings.slogan}</span>
            </p>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              {settings.footerDescription}
            </p>

            {activeSocials.length > 0 && (
              <div className="mt-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
                  Connect with us
                </p>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {activeSocials.map((social) => {
                    const Icon = social.icon;
                    return (
                      <a
                        key={social.label}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${settings.abbreviation} on ${social.label}`}
                        title={social.label}
                        className="group/social relative inline-flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-white/[0.09] bg-white/[0.045] text-slate-300 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#8BC2FF]/45 hover:bg-[#3B8BFF]/15 hover:text-[#B9D6FF] hover:shadow-[0_12px_26px_-14px_rgba(59,139,255,0.95)] active:translate-y-0"
                      >
                        <span
                          aria-hidden
                          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 transition-opacity duration-300 group-hover/social:opacity-100"
                        />
                        <Icon className="relative h-[17px] w-[17px] transition-transform duration-300 group-hover/social:scale-110" />
                      </a>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#3B8BFF]/25 bg-[#3B8BFF]/10 text-[#8BC2FF]">
                <Compass className="h-3 w-3" />
              </span>
              <h3 className="font-display text-sm font-bold tracking-tight text-white">
                Quick Links
              </h3>
            </div>
            <span
              aria-hidden
              className="mt-4 block h-px w-10 bg-gradient-to-r from-[#3B8BFF]/70 to-transparent"
            />
            <ul className="mt-5 space-y-1.5">
              {QUICK_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="group/link inline-flex items-center gap-2.5 rounded-lg py-1.5 text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-all duration-300 group-hover/link:scale-110 group-hover/link:text-[#8BC2FF]" />
                      <span className="relative">
                        {link.label}
                        <span
                          aria-hidden
                          className="absolute -bottom-0.5 left-0 h-px w-0 bg-gradient-to-r from-[#8BC2FF] to-[#3B8BFF] transition-all duration-300 group-hover/link:w-full"
                        />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Our Services */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#D4A853]/25 bg-[#D4A853]/10 text-[#E7C97A]">
                <Layers className="h-3 w-3" />
              </span>
              <h3 className="font-display text-sm font-bold tracking-tight text-white">
                Our Services
              </h3>
            </div>
            <span
              aria-hidden
              className="mt-4 block h-px w-10 bg-gradient-to-r from-[#D4A853]/70 to-transparent"
            />
            <ul className="mt-5 space-y-1.5">
              {SERVICE_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="group/link inline-flex items-center gap-2.5 rounded-lg py-1.5 text-sm text-slate-400 transition-colors duration-200 hover:text-white"
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-all duration-300 group-hover/link:scale-110 group-hover/link:text-[#E7C97A]" />
                      <span className="relative">
                        {link.label}
                        <span
                          aria-hidden
                          className="absolute -bottom-0.5 left-0 h-px w-0 bg-gradient-to-r from-[#E7C97A] to-[#D4A853] transition-all duration-300 group-hover/link:w-full"
                        />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="min-w-0 sm:col-span-2 xl:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg border border-[#3B8BFF]/25 bg-[#3B8BFF]/10 text-[#8BC2FF]">
                <Headset className="h-3 w-3" />
              </span>
              <h3 className="font-display text-sm font-bold tracking-tight text-white">
                Contact Information
              </h3>
            </div>
            <span
              aria-hidden
              className="mt-4 block h-px w-10 bg-gradient-to-r from-[#3B8BFF]/70 to-transparent"
            />
            <ul className="mt-5 grid gap-4 text-sm sm:grid-cols-2 xl:grid-cols-1">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-[#8BC2FF]">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="min-w-0 pt-1 text-[13px] leading-6 text-slate-400">
                  {settings.location}
                </span>
              </li>
              {settings.phone && (
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-[#8BC2FF]">
                    <Phone className="h-4 w-4" />
                  </span>
                  <a
                    href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                    className="min-w-0 pt-1 text-[13px] font-medium leading-6 text-slate-400 transition-colors duration-200 hover:text-white"
                  >
                    {settings.phone}
                  </a>
                </li>
              )}
              {(settings.contactEmail || 'jjutexa@gmail.com') && (
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-[#8BC2FF]">
                    <Mail className="h-4 w-4" />
                  </span>
                  <a
                    href={`mailto:${settings.contactEmail || 'jjutexa@gmail.com'}`}
                    className="min-w-0 break-all pt-1 text-[13px] font-medium leading-6 text-slate-400 transition-colors duration-200 hover:text-white"
                  >
                    {settings.contactEmail || 'jjutexa@gmail.com'}
                  </a>
                </li>
              )}
              {settings.officeHours && (
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-[#8BC2FF]">
                    <Clock className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 pt-1 text-[13px] leading-6 text-slate-400">
                    {settings.officeHours}
                  </span>
                </li>
              )}
            </ul>

            <Link
              to="/contact"
              className="group/cta mt-6 inline-flex items-center gap-2 rounded-xl border border-[#8BC2FF]/25 bg-[#3B8BFF]/10 px-4 py-2.5 text-xs font-bold text-[#B9D6FF] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-[#8BC2FF]/50 hover:bg-[#3B8BFF]/20 hover:text-white"
            >
              Send us a message
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* Closing section */}
        <div className="relative mt-14 sm:mt-16">
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
          />
          <div className="flex flex-col items-center gap-5 pt-7 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
            <div className="flex flex-col items-center gap-2 sm:items-start">
              <p className="text-xs leading-relaxed text-slate-500">
                © {year} {settings.copyrightText}
              </p>
              <p className="flex items-center gap-2 text-[11px] font-semibold text-slate-400">
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-[#3B8BFF]/10 text-[#8BC2FF]">
                  <Sparkles className="h-3 w-3" />
                </span>
                Built by students, for the future.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden items-center gap-2 whitespace-nowrap rounded-full border border-white/[0.07] bg-white/[0.03] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 lg:inline-flex">
                <span className="h-1 w-1 rounded-full bg-[#D4A853]" />
                Jigjiga University · Institute of Technology
              </span>
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                title="Back to top"
                className="group inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.045] text-slate-300 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#8BC2FF]/45 hover:bg-[#3B8BFF]/15 hover:text-white hover:shadow-[0_12px_26px_-14px_rgba(59,139,255,0.95)] active:translate-y-0"
              >
                <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
