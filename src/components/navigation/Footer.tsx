import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Mail, MapPin, Phone, Send, Video, Share2 } from 'lucide-react';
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

  return (
    <footer className="bg-[#111111] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-3">
              <div className="h-12 w-12 overflow-hidden rounded-full bg-white p-0.5">
                <MediaImage
                  src={settings.logoUrl}
                  alt={settings.abbreviation}
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
              <div>
                <p className="font-display text-lg font-extrabold text-white">
                  {settings.abbreviation}
                </p>
                <p className="text-xs text-neutral-400">Jigjiga University</p>
              </div>
            </Link>
            <p className="mt-4 text-sm font-medium text-[#F06427]">"{settings.slogan}"</p>
            <p className="mt-3 text-sm leading-relaxed text-neutral-400">
              {settings.footerDescription}
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Association</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link to="/about" className="transition hover:text-[#F06427]">
                  About JJUTEXA & Governance
                </Link>
              </li>
              <li>
                <Link to="/leadership" className="transition hover:text-[#F06427]">
                  Leadership Directory
                </Link>
              </li>
              <li>
                <Link to="/news" className="transition hover:text-[#F06427]">
                  News & Achievements
                </Link>
              </li>
              <li>
                <Link to="/projects" className="transition hover:text-[#F06427]">
                  Student Projects
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="transition hover:text-[#F06427]">
                  Photo & Video Gallery
                </Link>
              </li>
            </ul>
          </div>

          {/* Programs */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Programs</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-neutral-400">
              <li>
                <Link to="/courses" className="transition hover:text-[#F06427]">
                  Courses & Training
                </Link>
              </li>
              <li>
                <Link to="/events" className="transition hover:text-[#F06427]">
                  Events & Hackathons
                </Link>
              </li>
              <li>
                <Link to="/membership" className="transition hover:text-[#F06427]">
                  Membership Registration
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition hover:text-[#F06427]">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="transition hover:text-[#F06427]">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Socials */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Connect</h3>
            <ul className="mt-4 space-y-3 text-sm text-neutral-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F06427]" />
                <span>{settings.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F06427]" />
                <a
                  href={`tel:${settings.phone.replace(/\s+/g, '')}`}
                  className="transition hover:text-white"
                >
                  {settings.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#F06427]" />
                <span>
                  <a
                    href={`mailto:${settings.contactEmail || 'jjutexa@gmail.com'}`}
                    className="transition hover:text-white"
                  >
                    {settings.contactEmail || 'jjutexa@gmail.com'}
                  </a>
                </span>
              </li>
            </ul>

            {activeSocials.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {activeSocials.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 transition hover:border-[#F06427] hover:text-[#F06427]"
                  >
                    {social.icon}
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-neutral-800 pt-8 text-xs text-neutral-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.copyrightText}
          </p>
          <p className="text-neutral-400">
            Institute of Technology • Jigjiga University, Ethiopia
          </p>
        </div>
      </div>
    </footer>
  );
};
