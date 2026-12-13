import React from 'react';
import { CheckCircle2, GraduationCap } from 'lucide-react';
import type { LeadershipMember } from '../../types';
import { MediaImage } from '../common/MediaImage';
import { StatusBadge } from '../common/StatusBadge';

interface LeadershipProfileDetailsProps {
  member: LeadershipMember;
  onPhotoZoom?: () => void;
}

function getInitials(name: string): string {
  if (!name || name.toLowerCase().includes('to be appointed')) return 'TBA';
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
}

export const LeadershipProfileDetails: React.FC<LeadershipProfileDetailsProps> = ({
  member,
  onPhotoZoom,
}) => {
  const photoContent = member.photoUrl ? (
    <MediaImage
      src={member.photoUrl}
      alt={member.fullName}
      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
    />
  ) : (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#3B8BFF]/10 text-[#6FB0FF]">
      <span className="font-display text-4xl font-extrabold">{getInitials(member.fullName)}</span>
      <span className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
        Photo Pending
      </span>
    </div>
  );

  const photoClassName =
    'group relative h-36 w-36 shrink-0 overflow-hidden rounded-2xl border-2 border-white/15 bg-white/10 shadow-2xl sm:h-40 sm:w-40';

  return (
    <div className="space-y-6">
      <div className="relative flex flex-col gap-6 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#08172C] via-[#0F2A4D] to-[#163A66] p-6 text-white sm:flex-row sm:items-center">
        <div className="leadership-card-dots pointer-events-none absolute inset-0 opacity-40" />

        {onPhotoZoom ? (
          <button
            type="button"
            onClick={onPhotoZoom}
            className={`${photoClassName} z-10 cursor-zoom-in`}
            aria-label={`Enlarge ${member.fullName} photo`}
          >
            {photoContent}
            <span className="absolute bottom-2 right-2 rounded-md bg-black/50 px-2 py-1 text-[10px] font-semibold text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
              Zoom
            </span>
          </button>
        ) : (
          <div className={`${photoClassName} z-10`}>{photoContent}</div>
        )}

        <div className="relative z-10 flex-1">
          <span className="inline-flex rounded-lg bg-[#3B8BFF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
            {member.position}
          </span>
          <h3 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
            {member.fullName}
          </h3>
          <p className="mt-2 flex items-center gap-2 text-sm text-slate-300">
            <GraduationCap className="h-4 w-4 text-[#6FB0FF]" />
            {member.department}
            {member.academicYear && member.academicYear !== 'To be confirmed'
              ? ` • ${member.academicYear}`
              : ''}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <StatusBadge status={member.confirmationStatus} />
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/10">
              {member.group}
            </span>
          </div>
        </div>
      </div>

      <div>
        <h4 className="text-sm font-bold text-[#0B1F3B]">Profile &amp; Purpose</h4>
        <p className="mt-2 text-sm leading-relaxed text-[#5B6B7F]">{member.bio}</p>
      </div>

      {member.duties.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-[#0B1F3B]">Main Duties</h4>
          <ul className="mt-3 space-y-2.5">
            {member.duties.map((duty) => (
              <li key={duty} className="flex items-start gap-3 text-sm text-[#5B6B7F]">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] text-[#3B8BFF]">
                  <CheckCircle2 className="h-3 w-3" />
                </span>
                <span className="leading-relaxed">{duty}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {member.skills.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-[#0B1F3B]">Skills &amp; Focus Areas</h4>
          <div className="mt-3 flex flex-wrap gap-2">
            {member.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-slate-200 bg-[#F6F8FB] px-3 py-1.5 text-xs font-medium text-[#3D4F63]"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
