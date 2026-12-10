import React from 'react';
import { ArrowUpRight, ExternalLink, GraduationCap, Send } from 'lucide-react';
import type { LeadershipMember } from '../../types';
import { MediaImage } from '../common/MediaImage';
import { StatusBadge } from '../common/StatusBadge';

interface LeadershipCardProps {
  member: LeadershipMember;
  onSelect?: (member: LeadershipMember) => void;
}

function getInitials(name: string): string {
  if (!name || name.toLowerCase().includes('to be appointed')) return 'TBA';
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
}

export const LeadershipCard: React.FC<LeadershipCardProps> = ({ member, onSelect }) => {
  const isTba = member.confirmationStatus === 'To Be Appointed';
  const hasSocials = Object.values(member.socialLinks || {}).some(Boolean);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:border-[#3B8BFF]/30 hover:shadow-card-hover">
      {/* Top accent line */}
      <div className="absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-[#3B8BFF] via-[#6FB0FF] to-[#D4A853] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div
        onClick={() => onSelect?.(member)}
        className={`relative aspect-[4/4.6] overflow-hidden bg-[#0D2342] ${onSelect ? 'cursor-pointer' : ''}`}
      >
        {member.photoUrl ? (
          <MediaImage
            src={member.photoUrl}
            alt={member.fullName}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#102B52] via-[#0D2342] to-[#173A66] px-6 text-center">
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#3B8BFF]/40 bg-[#3B8BFF]/10 font-display text-3xl font-extrabold text-[#6FB0FF] shadow-inner">
              {getInitials(member.fullName)}
            </div>
            <p className="mt-5 font-display text-base font-bold text-white/90">{member.fullName}</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#6FB0FF]/80">
              Photo coming soon
            </p>
          </div>
        )}

        {/* Overlay gradient */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08172C]/95 via-[#08172C]/25 to-transparent opacity-90" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08172C]/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Top badges */}
        <div className="absolute left-4 top-4 right-4 flex items-start justify-between gap-2">
          <span className="inline-flex max-w-[85%] items-center rounded-lg bg-white/10 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white ring-1 ring-white/15 backdrop-blur-md">
            <span className="truncate">{member.position}</span>
          </span>
          {member.confirmationStatus !== 'Confirmed' && (
            <StatusBadge status={member.confirmationStatus} />
          )}
        </div>

        {/* Bottom info over image */}
        <div className="absolute inset-x-0 bottom-0 p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8BC2FF]">
            {member.group === 'Executive Committee' ? 'Executive Committee' : 'Working Team'}
          </p>
          <h3 className="mt-1.5 font-display text-xl font-bold leading-snug text-white">
            {member.fullName}
          </h3>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-300">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#6FB0FF]" />
            <span className="truncate">
              {member.department}
              {member.academicYear && member.academicYear !== 'To be confirmed'
                ? ` • ${member.academicYear}`
                : ''}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm leading-relaxed text-[#5B6B7F] line-clamp-3">{member.bio}</p>

        {member.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {member.skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-md border border-slate-200 bg-[#F6F8FB] px-2 py-1 text-[11px] font-medium text-[#3D4F63]"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
          {hasSocials ? (
            <div className="flex items-center gap-2">
              {member.socialLinks.telegram && (
                <a
                  href={member.socialLinks.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F6F8FB] text-[#5B6B7F] ring-1 ring-slate-200 transition hover:bg-[#EEF5FF] hover:text-[#3B8BFF] hover:ring-[#3B8BFF]/30"
                  aria-label={`${member.fullName} Telegram`}
                >
                  <Send className="h-3.5 w-3.5" />
                </a>
              )}
              {member.socialLinks.linkedin && (
                <a
                  href={member.socialLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex h-8 items-center justify-center rounded-lg bg-[#F6F8FB] px-2.5 text-[11px] font-bold text-[#5B6B7F] ring-1 ring-slate-200 transition hover:bg-[#EEF5FF] hover:text-[#3B8BFF] hover:ring-[#3B8BFF]/30"
                >
                  in
                </a>
              )}
              {member.socialLinks.facebook && (
                <a
                  href={member.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex h-8 items-center justify-center rounded-lg bg-[#F6F8FB] px-2.5 text-[11px] font-bold text-[#5B6B7F] ring-1 ring-slate-200 transition hover:bg-[#EEF5FF] hover:text-[#3B8BFF] hover:ring-[#3B8BFF]/30"
                >
                  fb
                </a>
              )}
              {member.socialLinks.other && (
                <a
                  href={member.socialLinks.other}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F6F8FB] text-[#5B6B7F] ring-1 ring-slate-200 transition hover:bg-[#EEF5FF] hover:text-[#3B8BFF] hover:ring-[#3B8BFF]/30"
                  aria-label="External link"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ) : (
            <span className="text-xs text-[#7A8A9C]">
              {isTba ? 'Role awaiting appointment' : 'Official profile'}
            </span>
          )}

          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(member)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#3B8BFF] transition-all duration-200 group-hover:gap-2 hover:text-[#2F74DB]"
            >
              View profile
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
