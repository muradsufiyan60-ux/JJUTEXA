import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaInputField } from '../../components/common/MediaInputField';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import type { ClubEvent, EventCategory } from '../../types';
import { formatDisplayDate } from '../../utils/date';

const CATEGORIES: EventCategory[] = [
  'Hackathons',
  'Workshops',
  'Seminars',
  'Competitions',
  'Training',
  'Club Meetings',
  'Technology Exhibitions',
  'Community Projects',
];

const PAGE_SIZE = 6;

type EventForm = Omit<ClubEvent, 'id'> & { id?: string };

const emptyForm = (): EventForm => ({
  title: '',
  category: 'Workshops',
  description: '',
  image: '/images/hackathon-lab.jpg',
  date: new Date().toISOString().slice(0, 10),
  time: '02:00 PM – 04:00 PM',
  location: 'Institute of Technology, Jigjiga University',
  organizer: 'JJUTEXA Events & Activities Team',
  registrationStatus: 'Open',
  capacity: 60,
  eventStatus: 'Published',
  timelineStatus: 'Upcoming',
});

export const AdminEventsPage: React.FC = () => {
  const { events, eventRegistrations, upsertEvent, deleteEvent } = useAppData();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | EventCategory>('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<ClubEvent | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events
      .filter((e) => {
        const cOk = catFilter === 'All' || e.category === catFilter;
        const qOk =
          !q ||
          e.title.toLowerCase().includes(q) ||
          e.location.toLowerCase().includes(q) ||
          e.organizer.toLowerCase().includes(q);
        return cOk && qOk;
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [catFilter, events, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openNew = () => {
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (evt: ClubEvent) => {
    setForm(evt);
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    upsertEvent({
      ...form,
      title: form.title.trim(),
      description: form.description.trim(),
      capacity: Number(form.capacity) || 50,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3B]">
            Events &amp; Activities Management
          </h1>
          <p className="text-sm text-[#5B6B7F]">
            Create, publish, or update hackathons, seminars, workshops, and club meetings.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#3B8BFF] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#2F74DB]"
        >
          <Plus className="h-4 w-4" />
          Create Event
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B7F]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search events, location..."
            className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value as 'All' | EventCategory);
            setPage(1);
          }}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No events found" description="Create an event above." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F6F8FB] text-xs font-bold uppercase tracking-wider text-[#5B6B7F]">
                <tr>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Date &amp; Location</th>
                  <th className="px-4 py-3">Attendees</th>
                  <th className="px-4 py-3">Visibility / Reg</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginated.map((evt) => {
                  const count = eventRegistrations.filter(
                    (r) => r.eventId === evt.id && r.status !== 'Cancelled'
                  ).length;
                  return (
                    <tr key={evt.id} className="hover:bg-[#F6F8FB]/50">
                      <td className="px-4 py-3.5 max-w-sm">
                        <p className="font-bold text-[#0B1F3B] line-clamp-1">{evt.title}</p>
                        <p className="text-xs font-medium text-[#3B8BFF]">{evt.category}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <p className="font-semibold text-[#0B1F3B]">
                          {formatDisplayDate(evt.date)} • {evt.time}
                        </p>
                        <p className="text-[#5B6B7F]">{evt.location}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-bold text-[#0B1F3B]">
                        {count} / {evt.capacity}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1">
                          <StatusBadge status={evt.eventStatus} />
                          <StatusBadge status={evt.registrationStatus} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => openEdit(evt)}
                            className="rounded-lg p-1.5 text-[#5B6B7F] hover:bg-neutral-100 hover:text-[#0B1F3B]"
                            title="Edit"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(evt)}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="px-4 pb-4">
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Event' : 'Create Event'}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-bold">Event Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold">Organizer *</label>
              <input
                type="text"
                required
                value={form.organizer}
                onChange={(e) => setForm({ ...form, organizer: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Date *</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Time *</label>
              <input
                type="text"
                required
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Location *</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Capacity *</label>
              <input
                type="number"
                min={1}
                required
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Publish Status</label>
              <select
                value={form.eventStatus}
                onChange={(e) =>
                  setForm({ ...form, eventStatus: e.target.value as 'Published' | 'Draft' })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold">Registration Status</label>
              <select
                value={form.registrationStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    registrationStatus: e.target.value as ClubEvent['registrationStatus'],
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
                <option value="Invite Only">Invite Only</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold">Timeline</label>
              <select
                value={form.timelineStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    timelineStatus: e.target.value as ClubEvent['timelineStatus'],
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <MediaInputField
            label="Event Cover Image"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
          />

          <div>
            <label className="block text-xs font-bold">Description *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-neutral-300 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#3B8BFF] px-5 py-2 text-xs font-bold text-white"
            >
              Save Event
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteEvent(deleteTarget.id);
        }}
        title="Delete Event?"
        description={`Delete "${deleteTarget?.title}" from local storage?`}
        confirmLabel="Delete Event"
      />
    </div>
  );
};
