import React from 'react';
import { ExternalLink, GraduationCap, Send } from 'lucide-react';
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
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-[#F06427]/40 hover:shadow-card-hover">
      <div>
        <div
          onClick={() => onSelect?.(member)}
          className={`relative flex items-center gap-4 border-b border-neutral-100 bg-gradient-to-br from-[#111111] to-[#242424] p-5 text-white ${
            onSelect ? 'cursor-pointer' : ''
          }`}
        >
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-[#F06427] bg-white/10">
            {member.photoUrl ? (
              <MediaImage src={member.photoUrl} alt={member.fullName} />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#F06427]/15 font-display text-lg font-extrabold text-[#F06427]">
                {getInitials(member.fullName)}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-md bg-[#F06427] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
              {member.position}
            </span>
            <h3 className="mt-1.5 truncate text-base font-bold text-white">
              {member.fullName}
            </h3>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-neutral-300">
              <GraduationCap className="h-3.5 w-3.5 shrink-0 text-[#F06427]" />
              {member.department}
              {member.academicYear && member.academicYear !== 'To be confirmed'
                ? ` • ${member.academicYear}`
                : ''}
            </p>
          </div>
        </div>

        <div className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
              {member.group}
            </span>
            {member.confirmationStatus !== 'Confirmed' && (
              <StatusBadge status={member.confirmationStatus} />
            )}
          </div>

          <p className="text-sm leading-relaxed text-[#6B7280] line-clamp-3">{member.bio}</p>

          {member.skills.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {member.skills.slice(0, 4).map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-[#F5F5F5] px-2 py-0.5 text-xs font-medium text-[#111111]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-neutral-100 px-5 py-3.5 bg-[#F5F5F5]/40">
        {hasSocials ? (
          <div className="flex items-center gap-2">
            {member.socialLinks.telegram && (
              <a
                href={member.socialLinks.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-white p-1.5 text-[#111111] shadow-sm transition hover:text-[#F06427]"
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
                className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-[#111111] shadow-sm transition hover:text-[#F06427]"
              >
                in
              </a>
            )}
            {member.socialLinks.facebook && (
              <a
                href={member.socialLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-[#111111] shadow-sm transition hover:text-[#F06427]"
              >
                fb
              </a>
            )}
            {member.socialLinks.other && (
              <a
                href={member.socialLinks.other}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-md bg-white p-1.5 text-[#111111] shadow-sm transition hover:text-[#F06427]"
                aria-label="External link"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        ) : (
          <span className="text-xs text-[#6B7280]">
            {isTba ? 'Role awaiting appointment' : 'Official profile'}
          </span>
        )}

        {onSelect && (
          <button
            type="button"
            onClick={() => onSelect(member)}
            className="text-xs font-semibold text-[#F06427] transition hover:underline"
          >
            View Details &amp; Photo →
          </button>
        )}
      </div>
    </article>
  );
};
