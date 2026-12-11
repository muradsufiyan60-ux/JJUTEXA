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

const socialLinkClass =
  'inline-flex h-8 items-center justify-center rounded-lg border border-[#E1E9F2] bg-white px-2.5 text-[11px] font-bold text-[#64778D] transition duration-200 hover:border-[#3B8BFF]/40 hover:bg-[#EEF5FF] hover:text-[#2F74DB]';

export const LeadershipCard: React.FC<LeadershipCardProps> = ({ member, onSelect }) => {
  const isTba = member.confirmationStatus === 'To Be Appointed';
  const hasSocials = Object.values(member.socialLinks || {}).some(Boolean);
  const groupLabel =
    member.group === 'Executive Committee' ? 'Executive Committee' : 'Working Team';
  const academicInfo = `${member.department}${
    member.academicYear && member.academicYear !== 'To be confirmed'
      ? ` • ${member.academicYear}`
      : ''
  }`;

  return (
    <article className="group relative isolate flex h-full flex-col overflow-hidden rounded-3xl border border-[#DCE5EF] bg-gradient-to-b from-white via-white to-[#FBFCFE] shadow-[0_2px_5px_rgba(11,31,59,0.04),0_24px_55px_-34px_rgba(11,31,59,0.42)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#BBD4F3] hover:shadow-[0_8px_18px_rgba(11,31,59,0.06),0_34px_70px_-30px_rgba(11,31,59,0.45)] focus-within:-translate-y-1 focus-within:border-[#BBD4F3] focus-within:shadow-[0_8px_18px_rgba(11,31,59,0.06),0_34px_70px_-30px_rgba(11,31,59,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0">
      {/* Refined accent line */}
      <div className="absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r from-[#3B8BFF] via-[#6FB0FF] to-[#D4A853] opacity-70 transition-opacity duration-300 group-hover:opacity-100" />

      <div
        onClick={() => onSelect?.(member)}
        onKeyDown={
          onSelect
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelect(member);
                }
              }
            : undefined
        }
        role={onSelect ? 'button' : undefined}
        tabIndex={onSelect ? 0 : undefined}
        aria-label={onSelect ? `View ${member.fullName} profile` : undefined}
        className={`relative aspect-[4/4.15] shrink-0 overflow-hidden bg-[#0B1F3B] ${
          onSelect ? 'cursor-pointer' : ''
        }`}
      >
        {/* Portrait backdrop */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(59,139,255,0.24),transparent_58%),radial-gradient(ellipse_at_bottom_right,rgba(212,168,83,0.14),transparent_52%)]" />
        <div className="bg-tech-grid pointer-events-none absolute inset-0 opacity-20" />

        {member.photoUrl ? (
          <MediaImage
            src={member.photoUrl}
            alt={member.fullName}
            className="relative h-full w-full object-cover object-[center_22%] transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transform-none"
          />
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <div className="relative">
              <span
                aria-hidden
                className="absolute -inset-5 rounded-full border border-white/10"
              />
              <span
                aria-hidden
                className="absolute -inset-9 rounded-full border border-[#3B8BFF]/15"
              />
              <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-white/[0.055] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_20px_40px_-20px_rgba(0,0,0,0.6)] backdrop-blur-sm">
                <span className="bg-gradient-to-br from-white via-[#DCEBFF] to-[#6FB0FF] bg-clip-text font-display text-[28px] font-extrabold tracking-[0.08em] text-transparent">
                  {getInitials(member.fullName)}
                </span>
              </div>
              <span
                aria-hidden
                className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-[3px] border-[#0B1F3B] bg-[#D4A853]"
              />
            </div>
            <span className="mt-5 text-[9px] font-semibold uppercase tracking-[0.26em] text-white/45">
              {isTba ? 'Profile pending' : 'Photo coming soon'}
            </span>
          </div>
        )}

        {/* Image treatments */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#071527]/70 via-[#071527]/20 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#071527]/50 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        {/* Position and confirmation labels */}
        <div className="absolute inset-x-4 top-4 z-10 flex flex-col items-start gap-2 sm:inset-x-5 sm:top-5">
          <span
            title={member.position}
            className="inline-flex max-w-full items-start gap-1.5 rounded-2xl border border-white/15 bg-[#08172C]/55 px-2.5 py-1.5 text-[9px] font-bold uppercase leading-[1.35] tracking-[0.1em] text-white shadow-sm backdrop-blur-md"
          >
            <span aria-hidden className="mt-[3px] h-1 w-1 shrink-0 rounded-full bg-[#D4A853]" />
            <span className="text-pretty">{member.position}</span>
          </span>
          {member.confirmationStatus !== 'Confirmed' && (
            <StatusBadge status={member.confirmationStatus} className="whitespace-nowrap shadow-sm" />
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-[#D4A853]" />
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#66788C]">
            {groupLabel}
          </p>
        </div>

        <h3 className="mt-2 min-h-[3.25rem] break-words font-display text-[22px] font-extrabold leading-[1.18] tracking-[-0.02em] text-[#0B1F3B]">
          {member.fullName}
        </h3>

        <p
          title={academicInfo}
          className="mt-1 flex min-w-0 items-center gap-1.5 text-[12.5px] font-medium text-[#5F7186]"
        >
          <GraduationCap className="h-4 w-4 shrink-0 text-[#3B8BFF]" />
          <span className="truncate">{academicInfo}</span>
        </p>

        <p className="mt-3 min-h-[4.25rem] line-clamp-3 text-sm leading-relaxed text-[#56677A]">
          {member.bio}
        </p>

        <div className="mt-4 mb-5 flex min-h-[2rem] flex-wrap gap-1.5">
          {member.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-[#DCE6F2] bg-[#F7FAFD] px-2.5 py-1 text-[11px] font-semibold text-[#405872] transition-colors duration-200 group-hover:border-[#C9DCF5] group-hover:bg-[#F1F7FF]"
            >
              {skill}
            </span>
          ))}
        </div>

        <div className="mt-auto flex min-h-[3.125rem] items-center justify-between gap-3 border-t border-[#E8EEF6] pt-4">
          {hasSocials ? (
            <div className="flex items-center gap-2">
              {member.socialLinks.telegram && (
                <a
                  href={member.socialLinks.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className={`${socialLinkClass} w-8 px-0`}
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
                  className={socialLinkClass}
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
                  className={socialLinkClass}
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
                  className={`${socialLinkClass} w-8 px-0`}
                  aria-label="External link"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#7A8A9C]">
              <span
                aria-hidden
                className={`h-1.5 w-1.5 rounded-full ${
                  isTba ? 'bg-[#D4A853]' : 'bg-[#3B8BFF]'
                }`}
              />
              {isTba ? 'Role awaiting appointment' : 'Official profile'}
            </span>
          )}

          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(member)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#EEF5FF] px-3 py-1.5 text-[11px] font-bold text-[#2F74DB] ring-1 ring-[#3B8BFF]/15 transition-all duration-200 hover:bg-[#3B8BFF] hover:text-white hover:ring-[#3B8BFF]"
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
