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
  'inline-flex h-8 items-center justify-center rounded-lg border border-[#E1E9F2] bg-[#FBFCFE] px-2.5 text-[11px] font-bold text-[#64778D] transition duration-200 hover:border-[#3B8BFF]/40 hover:bg-[#EEF5FF] hover:text-[#2F74DB]';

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
    <article className="group relative isolate flex h-full flex-col overflow-hidden rounded-[26px] border border-[#E2EAF4] bg-gradient-to-b from-white via-white to-[#FAFCFF] shadow-[0_1px_2px_rgba(11,31,59,0.05),0_22px_45px_-28px_rgba(11,31,59,0.38)] ring-1 ring-white/60 transition-[transform,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1.5 hover:border-[#C4DAF5] hover:shadow-[0_2px_4px_rgba(11,31,59,0.06),0_34px_65px_-26px_rgba(11,31,59,0.46)] focus-within:-translate-y-1 focus-within:border-[#C4DAF5] focus-within:shadow-[0_2px_4px_rgba(11,31,59,0.06),0_34px_65px_-26px_rgba(11,31,59,0.46)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-within:translate-y-0">
      {/* Refined accent line */}
      <div className="absolute inset-x-0 top-0 z-30 h-[3px] bg-gradient-to-r from-[#3B8BFF] via-[#6FB0FF] to-[#D4A853] opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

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
        className={`relative aspect-[4/4.3] shrink-0 overflow-hidden bg-[#0B1F3B] ${
          onSelect ? 'cursor-pointer' : ''
        }`}
      >
        {/* Portrait backdrop: soft brand light over a subtle dot matrix */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(59,139,255,0.28),transparent_58%),radial-gradient(ellipse_at_bottom_right,rgba(212,168,83,0.16),transparent_52%)]" />
        <div className="leadership-card-dots pointer-events-none absolute inset-0" />

        {member.photoUrl ? (
          <MediaImage
            src={member.photoUrl}
            alt={member.fullName}
            className="relative h-full w-full object-cover object-[center_20%] transition-transform duration-700 ease-out group-hover:scale-[1.035] motion-reduce:transform-none"
          />
        ) : (
          <div className="relative flex h-full w-full flex-col items-center justify-center px-6 text-center">
            <div className="relative">
              <span aria-hidden className="absolute -inset-6 rounded-full border border-white/10" />
              <span
                aria-hidden
                className="absolute -inset-10 rounded-full border border-[#3B8BFF]/15"
              />
              <div className="relative flex h-[6.5rem] w-[6.5rem] items-center justify-center rounded-full border border-white/20 bg-white/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_22px_45px_-22px_rgba(0,0,0,0.65)] backdrop-blur-sm">
                <span className="bg-gradient-to-br from-white via-[#DCEBFF] to-[#6FB0FF] bg-clip-text font-display text-[30px] font-extrabold tracking-[0.08em] text-transparent">
                  {getInitials(member.fullName)}
                </span>
              </div>
              <span
                aria-hidden
                className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-[3px] border-[#0B1F3B] bg-[#D4A853] shadow-[0_0_0_3px_rgba(212,168,83,0.14)]"
              />
            </div>
            <span className="mt-6 text-[9px] font-semibold uppercase tracking-[0.26em] text-white/50">
              {isTba ? 'Profile pending' : 'Photo coming soon'}
            </span>
          </div>
        )}

        {/* Image treatments */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#071527]/75 via-[#071527]/20 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#071527]/55 to-transparent" />
        <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

        {/* Position and confirmation labels */}
        <div className="absolute inset-x-4 top-4 z-10 flex flex-col items-start gap-2 sm:inset-x-5 sm:top-5">
          <span
            title={member.position}
            className="inline-flex max-w-full items-start gap-1.5 rounded-xl border border-white/20 bg-[#071527]/70 px-2.5 py-1.5 text-[9px] font-bold uppercase leading-[1.35] tracking-[0.11em] text-white shadow-[0_6px_16px_-10px_rgba(0,0,0,0.7)] backdrop-blur-md"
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
        <div className="flex min-w-0 items-center gap-2">
          <span
            aria-hidden
            className="h-px w-5 shrink-0 bg-gradient-to-r from-[#D4A853] to-[#D4A853]/25"
          />
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-[#66788C]">
            {groupLabel}
          </p>
        </div>

        <h3 className="mt-2.5 min-h-[3.3rem] break-words font-display text-[20px] font-extrabold leading-[1.2] tracking-[-0.025em] text-[#0B1F3B] sm:text-[21px]">
          {member.fullName}
        </h3>

        <p
          title={academicInfo}
          className="mt-1.5 flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[#5F7186]"
        >
          <GraduationCap className="h-4 w-4 shrink-0 text-[#3B8BFF]" />
          <span className="truncate">{academicInfo}</span>
        </p>

        <p className="mt-3 min-h-[3.95rem] line-clamp-3 text-[13px] leading-[1.62] text-[#586A7D] sm:text-[13.5px]">
          {member.bio}
        </p>

        <div className="mt-4 mb-5 flex min-h-[1.75rem] flex-wrap gap-1.5">
          {member.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded-full border border-[#DFE8F3] bg-[#F8FAFD] px-2.5 py-1 text-[10.5px] font-semibold text-[#405872] transition-colors duration-200 group-hover:border-[#C9DCF5] group-hover:bg-[#F1F7FF]"
            >
              {skill}
            </span>
          ))}
        </div>

        <div className="mt-auto flex min-h-[3.25rem] flex-wrap items-center justify-between gap-3 border-t border-[#E8EEF6] pt-4">
          {hasSocials ? (
            <div className="flex flex-wrap items-center gap-1.5">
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
              className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0B1F3B] px-3.5 py-2 text-[11px] font-bold text-white shadow-[0_8px_16px_-10px_rgba(11,31,59,0.7)] transition-all duration-200 hover:bg-[#2F74DB] hover:shadow-[0_10px_20px_-10px_rgba(47,116,219,0.75)]"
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
