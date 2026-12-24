import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Search } from 'lucide-react';
import { EventCard } from '../../components/cards/EventCard';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import { JJU_COLLEGES_AND_DEPARTMENTS } from '../../data/proposalContent';
import type { AcademicYear, ClubEvent, EventCategory, EventRegistration } from '../../types';
import { formatDateTime } from '../../utils/date';
import { isValidEmail, isValidPhone, normalizeStudentId } from '../../utils/validation';

const EVENT_CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Hackathons',
  'Workshops',
  'Seminars',
  'Competitions',
  'Training',
  'Club Meetings',
  'Technology Exhibitions',
  'Community Projects',
];

const ACADEMIC_YEARS: AcademicYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Graduate / MSc',
];

const DEPARTMENTS = Array.from(new Set(Object.values(JJU_COLLEGES_AND_DEPARTMENTS).flat()));

export const EventsPage: React.FC = () => {
  const { events, eventRegistrations, registerForEvent } = useAppData();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | EventCategory>('All');
  const [timeline, setTimeline] = useState<'All' | 'Upcoming' | 'Ongoing' | 'Completed'>('All');
  const [activeEvent, setActiveEvent] = useState<ClubEvent | null>(null);
  const [lookupQuery, setLookupQuery] = useState('');

  // Registration Form State
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Software Engineering');
  const [academicYear, setAcademicYear] = useState<AcademicYear>('2nd Year');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<EventRegistration | null>(null);

  const publishedEvents = useMemo(
    () =>
      events
        .filter((e) => e.eventStatus === 'Published')
        .sort((a, b) => b.date.localeCompare(a.date)),
    [events]
  );

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return publishedEvents.filter((evt) => {
      const catOk = category === 'All' || evt.category === category;
      const timeOk = timeline === 'All' || evt.timelineStatus === timeline;
      const qOk =
        !q ||
        evt.title.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q);
      return catOk && timeOk && qOk;
    });
  }, [category, publishedEvents, search, timeline]);

  const matchingRegistrations = useMemo(() => {
    const q = lookupQuery.trim().toUpperCase().replace(/\s+/g, '');
    if (!q) return [];
    return eventRegistrations.filter(
      (r) =>
        normalizeStudentId(r.studentId) === q ||
        r.referenceNumber.trim().toUpperCase() === q
    );
  }, [eventRegistrations, lookupQuery]);

  const openModalForEvent = (evt: ClubEvent) => {
    setActiveEvent(evt);
    setFormError('');
    setReceipt(null);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    setFormError('');

    if (!studentName.trim() || !studentId.trim()) {
      setFormError('Full name and Student ID are required.');
      return;
    }
    if (!isValidEmail(email)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setFormError('Please enter a valid phone number.');
      return;
    }

    const res = await registerForEvent({
      eventId: activeEvent.id,
      studentName,
      studentId,
      email,
      phone,
      department,
      academicYear,
      notes,
    });

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setReceipt(res.registration);
    setStudentName('');
    setStudentId('');
    setEmail('');
    setPhone('');
    setNotes('');
  };

  return (
    <div className="bg-white overflow-x-hidden">
      <section className="relative overflow-hidden bg-[#08172C] py-16 text-white sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_20%,rgba(59,139,255,0.26),transparent_60%)]" />
        <div className="bg-tech-grid absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#8BC2FF]">
            JJUTEXA Calendar
          </span>
          <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
            Events &amp; Activities
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300">
            Hackathons, workshops, seminars, club meetings, and community outreach organized by
            JJUTEXA. Please follow event guidelines: register in advance, arrive on time, and notify
            organizers if unable to attend.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filters */}
          <div className="mb-8 space-y-4 border-b border-neutral-200 pb-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="relative w-full max-w-md">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B7F]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search events, locations, workshops..."
                  className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Upcoming', 'Ongoing', 'Completed'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTimeline(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                      timeline === t
                        ? 'bg-[#0B1F3B] text-white'
                        : 'bg-[#F6F8FB] text-[#5B6B7F] hover:text-[#0B1F3B]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {EVENT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    category === cat
                      ? 'bg-[#3B8BFF] text-white'
                      : 'bg-[#F6F8FB] text-[#0B1F3B] hover:bg-neutral-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <EmptyState
              icon={<Calendar className="h-6 w-6" />}
              title="No matching events"
              description="Try changing your category or timeline filter to view more JJUTEXA activities."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                    setTimeline('All');
                  }}
                  className="rounded-lg bg-[#3B8BFF] px-4 py-2 text-xs font-semibold text-white"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((evt) => (
                <EventCard
                  key={evt.id}
                  event={evt}
                  registeredCount={
                    eventRegistrations.filter(
                      (r) => r.eventId === evt.id && r.status !== 'Cancelled'
                    ).length
                  }
                  onRegister={openModalForEvent}
                />
              ))}
            </div>
          )}

          {/* Check Event Registration */}
          <div className="mt-14 rounded-2xl border border-neutral-200 bg-[#F6F8FB] p-6 sm:p-8">
            <h2 className="text-xl font-bold text-[#0B1F3B]">Verify Event Registration</h2>
            <p className="mt-1 text-sm text-[#5B6B7F]">
              Enter your Membership ID or Event Reference Number (<code className="text-[#3B8BFF]">EVT-...</code>).
            </p>
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="e.g., TEXA/0001/26 or EVT-2026-9012"
              className="mt-4 w-full max-w-md rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none"
            />
            {lookupQuery.trim() && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {matchingRegistrations.length === 0 ? (
                  <p className="text-sm text-[#5B6B7F]">
                    No event registrations found for &ldquo;{lookupQuery}&rdquo;.
                  </p>
                ) : (
                  matchingRegistrations.map((reg) => (
                    <div
                      key={reg.id}
                      className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#3B8BFF]">
                          {reg.referenceNumber}
                        </span>
                        <StatusBadge status={reg.status} />
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-[#0B1F3B]">{reg.eventTitle}</p>
                      <p className="mt-1 text-xs text-[#5B6B7F]">
                        {reg.studentName} ({reg.studentId}) • {formatDateTime(reg.registeredAt)}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Event Registration Modal */}
      <Modal
        open={Boolean(activeEvent)}
        onClose={() => setActiveEvent(null)}
        title="Register for Event"
        subtitle={activeEvent?.title}
      >
        {activeEvent && (
          <div>
            {receipt ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="h-5 w-5" />
                  <h3 className="font-bold">Event Seat Reserved!</h3>
                </div>
                <p className="mt-2 text-sm text-emerald-900">
                  Reference Number: <strong>{receipt.referenceNumber}</strong>
                </p>
                <p className="mt-1 text-xs text-emerald-800">
                  Remember JJUTEXA event guidelines: arrive on time and notify the organizer in
                  advance if unable to attend.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveEvent(null)}
                  className="mt-4 rounded-lg bg-[#0B1F3B] px-4 py-2 text-xs font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                {formError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    {formError}
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3B]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3B]">
                      Student ID *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3B]">Email *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3B]">Phone *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3B]">
                      Department *
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3B]">
                      Academic Year *
                    </label>
                    <select
                      value={academicYear}
                      onChange={(e) => setAcademicYear(e.target.value as AcademicYear)}
                      className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                    >
                      {ACADEMIC_YEARS.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1F3B]">
                    Notes or Questions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveEvent(null)}
                    className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-[#0B1F3B]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#3B8BFF] px-5 py-2 text-sm font-bold text-white transition hover:bg-[#2F74DB]"
                  >
                    Confirm Registration
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
