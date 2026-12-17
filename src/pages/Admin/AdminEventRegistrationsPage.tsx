import React, { useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import type { EventRegistration } from '../../types';
import { exportToCsv } from '../../utils/csv';
import { formatDateTime } from '../../utils/date';

const PAGE_SIZE = 8;

export const AdminEventRegistrationsPage: React.FC = () => {
  const {
    events,
    eventRegistrations,
    updateEventRegistrationStatus,
    deleteEventRegistration,
  } = useAppData();

  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EventRegistration['status']>('All');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<EventRegistration | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return eventRegistrations
      .filter((r) => {
        const eOk = eventFilter === 'All' || r.eventId === eventFilter;
        const sOk = statusFilter === 'All' || r.status === statusFilter;
        const qOk =
          !q ||
          r.studentName.toLowerCase().includes(q) ||
          r.studentId.toLowerCase().includes(q) ||
          r.referenceNumber.toLowerCase().includes(q) ||
          r.eventTitle.toLowerCase().includes(q);
        return eOk && sOk && qOk;
      })
      .sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
  }, [eventFilter, eventRegistrations, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleExport = () => {
    exportToCsv(
      'jjutexa-event-attendees',
      [
        'Reference',
        'Event',
        'Student Name',
        'Student ID',
        'Email',
        'Phone',
        'Department',
        'Academic Year',
        'Status',
        'Notes',
        'Registered At',
      ],
      filtered.map((r) => [
        r.referenceNumber,
        r.eventTitle,
        r.studentName,
        r.studentId,
        r.email,
        r.phone,
        r.department,
        r.academicYear,
        r.status,
        r.notes,
        r.registeredAt,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3B]">
            Event Registrations &amp; Attendees
          </h1>
          <p className="text-sm text-[#5B6B7F]">
            View registered attendees, mark attendance, and export attendee lists.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#3B8BFF]"
        >
          <Download className="h-4 w-4" />
          Export Attendees CSV ({filtered.length})
        </button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 md:grid-cols-4">
        <div className="relative min-w-0 md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B7F]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search attendee name, student ID, event..."
            className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={eventFilter}
          onChange={(e) => {
            setEventFilter(e.target.value);
            setPage(1);
          }}
          className="w-full min-w-0 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="All">All Events</option>
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'All' | EventRegistration['status']);
            setPage(1);
          }}
          className="w-full min-w-0 rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Attended">Attended</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No event registrations found"
              description="Registrations submitted on the Events page appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F6F8FB] text-xs font-bold uppercase tracking-wider text-[#5B6B7F]">
                <tr>
                  <th className="px-4 py-3">Attendee</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Department / Year</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginated.map((reg) => (
                  <tr key={reg.id} className="hover:bg-[#F6F8FB]/50">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#0B1F3B]">{reg.studentName}</p>
                      <p className="text-xs text-[#5B6B7F]">
                        {reg.studentId} • {reg.referenceNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="font-medium text-[#0B1F3B] line-clamp-1">{reg.eventTitle}</p>
                      <p className="text-xs text-[#5B6B7F]">{reg.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-[#0B1F3B]">{reg.department}</p>
                      <p className="text-[#5B6B7F]">{reg.academicYear}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={reg.status} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5B6B7F]">
                      {formatDateTime(reg.registeredAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <select
                          value={reg.status}
                          onChange={(e) =>
                            updateEventRegistrationStatus(
                              reg.id,
                              e.target.value as EventRegistration['status']
                            )
                          }
                          aria-label="Update attendee status"
                          className="rounded-lg border border-neutral-300 px-2 py-1 text-xs"
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Attended">Attended</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(reg)}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteEventRegistration(deleteTarget.id);
        }}
        title="Delete Event Registration?"
        description={`Remove registration "${deleteTarget?.referenceNumber}" for ${deleteTarget?.studentName}?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
