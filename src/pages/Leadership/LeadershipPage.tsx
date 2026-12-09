import React, { useState } from 'react';
import { CheckCircle2, GraduationCap, Info, ShieldCheck } from 'lucide-react';
import { LeadershipCard } from '../../components/cards/LeadershipCard';
import { MediaImage } from '../../components/common/MediaImage';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import {
  GENERAL_LEADERSHIP_DUTIES,
  LEADERSHIP_CONFIDENTIALITY_NOTE,
} from '../../data/proposalContent';
import type { LeadershipMember } from '../../types';

function getInitials(name: string): string {
  if (!name || name.toLowerCase().includes('to be appointed')) return 'TBA';
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
}

export const LeadershipPage: React.FC = () => {
  const { leadership } = useAppData();
  const [groupFilter, setGroupFilter] = useState<'All' | 'Executive Committee' | 'Working Team Heads'>(
    'All'
  );
  const [selected, setSelected] = useState<LeadershipMember | null>(null);
  const [photoZoomOpen, setPhotoZoomOpen] = useState(false);

  const visibleLeadership = leadership.filter((member) => member.isPublished !== false);
  const filtered =
    groupFilter === 'All'
      ? visibleLeadership
      : visibleLeadership.filter((member) => member.group === groupFilter);

  return (
    <div className="bg-white">
      <section className="bg-[#111111] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F06427]">
            JJUTEXA Directory
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            Leadership & Working Teams
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-neutral-300">
            Meet the Executive Committee and Working Team structure guiding JJUTEXA. All profiles,
            photos, duties, and confirmation statuses can be managed from the Admin Dashboard.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-5">
            <div className="flex flex-wrap gap-2">
              {(['All', 'Executive Committee', 'Working Team Heads'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setGroupFilter(tab)}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    groupFilter === tab
                      ? 'bg-[#F06427] text-white'
                      : 'bg-[#F5F5F5] text-[#111111] hover:bg-neutral-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <p className="text-sm text-[#6B7280]">
              Showing <strong className="text-[#111111]">{filtered.length}</strong> leadership
              profiles
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((member) => (
              <LeadershipCard
                key={member.id}
                member={member}
                onSelect={(m) => setSelected(m)}
              />
            ))}
          </div>

          {/* General Responsibilities & Confirmation Note */}
          <div className="mt-14 grid gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-neutral-200 bg-[#F5F5F5] p-6 sm:p-8 lg:col-span-8">
              <h2 className="flex items-center gap-2 text-xl font-bold text-[#111111]">
                <ShieldCheck className="h-5 w-5 text-[#F06427]" />
                General Responsibilities of All Leaders
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {GENERAL_LEADERSHIP_DUTIES.map((duty) => (
                  <li key={duty} className="flex items-start gap-2 text-sm text-[#6B7280]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F06427]" />
                    <span>{duty}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 rounded-xl bg-white p-4 text-xs leading-relaxed text-[#6B7280] border border-neutral-200">
                <strong className="text-[#111111]">Confidentiality:</strong>{' '}
                {LEADERSHIP_CONFIDENTIALITY_NOTE}
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-6 sm:p-8 lg:col-span-4">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#111111]">
                <Info className="h-5 w-5 text-[#F06427]" />
                Confirmation Notice
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm text-[#6B7280]">
                <li>• Confirm the Association Advisor&apos;s formal appointment.</li>
                <li>• Confirm final spelling of all leaders&apos; names.</li>
                <li>
                  • Confirm appointment details for the Events &amp; Social Media Manager and Working
                  Team Heads.
                </li>
                <li>• Confirm academic details and profile photos before final publication.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Modal
        open={Boolean(selected)}
        onClose={() => {
          setSelected(null);
          setPhotoZoomOpen(false);
        }}
        title={selected?.fullName ?? ''}
        subtitle={selected ? `${selected.position} • ${selected.group}` : ''}
      >
        {selected && (
          <div className="space-y-5">
            {/* Bold Leader Portrait Hero Header */}
            <div className="flex flex-col items-center gap-5 rounded-2xl border border-neutral-800 bg-gradient-to-br from-[#111111] to-[#242424] p-5 text-white sm:flex-row">
              <div
                onClick={() => {
                  if (selected.photoUrl) setPhotoZoomOpen(true);
                }}
                className={`h-32 w-32 shrink-0 overflow-hidden rounded-2xl border-4 border-[#F06427] bg-white/10 shadow-2xl sm:h-36 sm:w-36 ${
                  selected.photoUrl ? 'cursor-zoom-in transition hover:scale-[1.02]' : ''
                }`}
                title={selected.photoUrl ? 'Click to enlarge photo' : selected.fullName}
              >
                {selected.photoUrl ? (
                  <MediaImage
                    src={selected.photoUrl}
                    alt={selected.fullName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#F06427]/15 text-[#F06427]">
                    <span className="font-display text-3xl font-extrabold">
                      {getInitials(selected.fullName)}
                    </span>
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-300">
                      Photo Pending
                    </span>
                  </div>
                )}
              </div>

              <div className="flex-1 text-center sm:text-left">
                <span className="inline-block rounded-md bg-[#F06427] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-white">
                  {selected.position}
                </span>
                <h3 className="mt-2 font-display text-xl font-extrabold text-white sm:text-2xl">
                  {selected.fullName}
                </h3>
                <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-neutral-300 sm:justify-start">
                  <GraduationCap className="h-4 w-4 text-[#F06427]" />
                  {selected.department}
                  {selected.academicYear && selected.academicYear !== 'To be confirmed'
                    ? ` • ${selected.academicYear}`
                    : ''}
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2 sm:justify-start">
                  <StatusBadge status={selected.confirmationStatus} />
                  {selected.photoUrl && (
                    <button
                      type="button"
                      onClick={() => setPhotoZoomOpen(true)}
                      className="rounded-full bg-white/10 px-3 py-0.5 text-xs font-semibold text-white transition hover:bg-[#F06427]"
                    >
                      Enlarge Photo
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#111111]">Definition &amp; Purpose</h4>
              <p className="mt-1 text-sm leading-relaxed text-[#6B7280]">{selected.bio}</p>
            </div>

            {selected.duties.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-[#111111]">Main Duties</h4>
                <ul className="mt-2 space-y-2 text-sm text-[#6B7280]">
                  {selected.duties.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F06427]" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selected.skills.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-[#111111]">Skills & Focus Areas</h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selected.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md bg-[#F5F5F5] px-2.5 py-1 text-xs font-medium text-[#111111]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(selected?.photoUrl && photoZoomOpen)}
        onClose={() => setPhotoZoomOpen(false)}
        title={selected?.fullName ?? 'Leader Photo'}
        subtitle={selected?.position}
        maxWidthClass="max-w-2xl"
      >
        {selected?.photoUrl && (
          <div className="overflow-hidden rounded-2xl bg-[#111111]">
            <MediaImage
              src={selected.photoUrl}
              alt={selected.fullName}
              className="max-h-[75vh] w-full object-contain"
            />
          </div>
        )}
      </Modal>
    </div>
  );
};
