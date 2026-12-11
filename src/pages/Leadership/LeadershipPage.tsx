import React, { useState } from 'react';
import { CheckCircle2, GraduationCap, Info, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { LeadershipCard } from '../../components/cards/LeadershipCard';
import { MediaImage } from '../../components/common/MediaImage';
import { Modal } from '../../components/common/Modal';
import { Reveal } from '../../components/common/Reveal';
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
    <div className="bg-white overflow-x-hidden">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#08172C] py-20 text-white sm:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_75%_20%,rgba(59,139,255,0.28),transparent_60%),radial-gradient(ellipse_40%_40%_at_10%_80%,rgba(212,168,83,0.10),transparent_60%)]" />
        <div className="bg-tech-grid absolute inset-0 opacity-35" />
        <div className="pointer-events-none absolute -right-16 top-10 h-72 w-72 rounded-full bg-[#3B8BFF]/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-2 text-xs font-semibold text-[#8BC2FF] backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Student Leadership & Governance
            </span>
            <h1 className="mt-6 max-w-4xl font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              The people building{' '}
              <span className="bg-gradient-to-r from-[#6FB0FF] to-[#D4A853] bg-clip-text text-transparent">
                JJUTEXA
              </span>
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Meet the Executive Committee and Working Team leaders guiding our mission. A student-driven team committed to innovation, transparency, and community impact at Jigjiga University.
            </p>

            <div className="mt-10 flex flex-wrap gap-6 border-t border-white/10 pt-8">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#6FB0FF] ring-1 ring-white/10">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-white">{visibleLeadership.length}</p>
                  <p className="text-xs text-slate-400">Leadership Profiles</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-[#D4A853] ring-1 ring-white/10">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-white">5</p>
                  <p className="text-xs text-slate-400">Working Teams</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="overflow-x-clip py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filter Tabs */}
          <Reveal>
            <div className="flex flex-col gap-5 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#3B8BFF]">Leadership Directory</p>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0B1F3B] sm:text-3xl">
                  Executive Committee & Working Teams
                </h2>
                <p className="mt-2 text-sm text-[#5B6B7F]">
                  Click any profile to view full details, duties, and photo.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['All', 'Executive Committee', 'Working Team Heads'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setGroupFilter(tab)}
                    className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                      groupFilter === tab
                        ? 'bg-[#0B1F3B] text-white shadow-md shadow-[#0B1F3B]/15'
                        : 'bg-[#F6F8FB] text-[#5B6B7F] hover:bg-[#EEF5FF] hover:text-[#0B1F3B]'
                    }`}
                  >
                    {tab === 'Working Team Heads' ? 'Working Teams' : tab}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Cards with alternating side-entry animation */}
          <div className="mt-10 grid auto-rows-fr grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {filtered.map((member, index) => (
              <Reveal
                key={`${groupFilter}-${member.id}`}
                variant="card"
                distance="100vw"
                delay={(index % 4) * 170}
                threshold={0.1}
                className="h-full"
              >
                <LeadershipCard member={member} onSelect={(m) => setSelected(m)} />
              </Reveal>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-[#F6F8FB] p-10 text-center text-sm text-[#5B6B7F]">
              No leadership profiles found in this category.
            </div>
          )}

          {/* General Responsibilities & Confirmation Note */}
          <div className="mt-20 grid gap-6 lg:grid-cols-12">
            <Reveal className="lg:col-span-8" variant="left">
              <div className="h-full rounded-3xl border border-slate-200 bg-[#F6F8FB] p-7 sm:p-9">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B1F3B] text-[#6FB0FF]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0B1F3B] sm:text-2xl">
                      General Responsibilities of All Leaders
                    </h2>
                    <p className="mt-1 text-sm text-[#5B6B7F]">The standards that guide every JJUTEXA leader.</p>
                  </div>
                </div>
                <ul className="mt-7 grid gap-4 sm:grid-cols-2">
                  {GENERAL_LEADERSHIP_DUTIES.map((duty) => (
                    <li key={duty} className="flex items-start gap-3 text-sm leading-relaxed text-[#5B6B7F]">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] text-[#3B8BFF]">
                        <CheckCircle2 className="h-3 w-3" />
                      </span>
                      <span>{duty}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-7 rounded-2xl border border-slate-200 bg-white p-5">
                  <p className="text-xs leading-relaxed text-[#5B6B7F]">
                    <strong className="font-semibold text-[#0B1F3B]">Confidentiality:</strong>{' '}
                    {LEADERSHIP_CONFIDENTIALITY_NOTE}
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal className="lg:col-span-4" variant="right" delay={120}>
              <div className="h-full rounded-3xl border border-amber-200/70 bg-gradient-to-b from-amber-50 to-white p-7 sm:p-9">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <Info className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-xl font-bold text-[#0B1F3B]">Confirmation Notice</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5B6B7F]">
                  For transparency, some details are published as pending until officially confirmed.
                </p>
                <ul className="mt-5 space-y-3 text-sm text-[#5B6B7F]">
                  {[
                    "Confirm the Association Advisor's formal appointment.",
                    'Confirm final spelling of all leaders’ names.',
                    'Confirm appointment details for the Events & Social Media Manager and Working Team Heads.',
                    'Confirm academic details and profile photos before final publication.',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D4A853]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Detail Modal */}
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
          <div className="space-y-6">
            <div className="flex flex-col gap-6 rounded-2xl border border-slate-200 bg-gradient-to-br from-[#08172C] via-[#0F2A4D] to-[#163A66] p-6 text-white sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => {
                  if (selected.photoUrl) setPhotoZoomOpen(true);
                }}
                className={`group relative h-36 w-36 shrink-0 overflow-hidden rounded-2xl border-2 border-white/15 bg-white/10 shadow-2xl sm:h-40 sm:w-40 ${
                  selected.photoUrl ? 'cursor-zoom-in' : ''
                }`}
                aria-label={selected.photoUrl ? `Enlarge ${selected.fullName} photo` : selected.fullName}
              >
                {selected.photoUrl ? (
                  <MediaImage
                    src={selected.photoUrl}
                    alt={selected.fullName}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#3B8BFF]/10 text-[#6FB0FF]">
                    <span className="font-display text-4xl font-extrabold">{getInitials(selected.fullName)}</span>
                    <span className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                      Photo Pending
                    </span>
                  </div>
                )}
                {selected.photoUrl && (
                  <span className="absolute bottom-2 right-2 rounded-md bg-black/50 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur-sm opacity-0 transition group-hover:opacity-100">
                    Zoom
                  </span>
                )}
              </button>

              <div className="flex-1">
                <span className="inline-flex rounded-lg bg-[#3B8BFF] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  {selected.position}
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold text-white sm:text-3xl">
                  {selected.fullName}
                </h3>
                <p className="mt-2 flex items-center gap-2 text-sm text-slate-300">
                  <GraduationCap className="h-4 w-4 text-[#6FB0FF]" />
                  {selected.department}
                  {selected.academicYear && selected.academicYear !== 'To be confirmed'
                    ? ` • ${selected.academicYear}`
                    : ''}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <StatusBadge status={selected.confirmationStatus} />
                  <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200 ring-1 ring-white/10">
                    {selected.group}
                  </span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-bold text-[#0B1F3B]">Profile &amp; Purpose</h4>
              <p className="mt-2 text-sm leading-relaxed text-[#5B6B7F]">{selected.bio}</p>
            </div>

            {selected.duties.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-[#0B1F3B]">Main Duties</h4>
                <ul className="mt-3 space-y-2.5">
                  {selected.duties.map((d) => (
                    <li key={d} className="flex items-start gap-3 text-sm text-[#5B6B7F]">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#EEF5FF] text-[#3B8BFF]">
                        <CheckCircle2 className="h-3 w-3" />
                      </span>
                      <span className="leading-relaxed">{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {selected.skills.length > 0 && (
              <div>
                <h4 className="text-sm font-bold text-[#0B1F3B]">Skills &amp; Focus Areas</h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {selected.skills.map((skill) => (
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
        )}
      </Modal>

      <Modal
        open={Boolean(selected?.photoUrl && photoZoomOpen)}
        onClose={() => setPhotoZoomOpen(false)}
        title={selected?.fullName ?? 'Leader Photo'}
        subtitle={selected?.position}
        maxWidthClass="max-w-3xl"
      >
        {selected?.photoUrl && (
          <div className="overflow-hidden rounded-2xl bg-[#08172C]">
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
