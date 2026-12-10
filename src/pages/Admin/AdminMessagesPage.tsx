import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Mail, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import type { ContactMessage } from '../../types';
import { formatDateTime } from '../../utils/date';

const PAGE_SIZE = 8;

export const AdminMessagesPage: React.FC = () => {
  const { contactMessages, updateContactStatus, deleteContactMessage } = useAppData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ContactMessage['status']>('All');
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contactMessages
      .filter((m) => {
        const sOk = statusFilter === 'All' || m.status === statusFilter;
        const qOk =
          !q ||
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.subject.toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q);
        return sOk && qOk;
      })
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [contactMessages, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openMessage = (msg: ContactMessage) => {
    setSelected(msg);
    if (msg.status === 'Unread') {
      updateContactStatus(msg.id, 'Read');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#0B1F3B]">
          Contact Messages Inbox
        </h1>
        <p className="text-sm text-[#5B6B7F]">
          Review inquiries submitted through the Contact Us page in this browser.
        </p>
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
            placeholder="Search sender, email, subject, message..."
            className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'All' | ContactMessage['status']);
            setPage(1);
          }}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="All">All Messages</option>
          <option value="Unread">Unread</option>
          <option value="Read">Read</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Mail className="h-6 w-6" />}
              title="No contact messages"
              description="Messages submitted on the public Contact Us page appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F6F8FB] text-xs font-bold uppercase tracking-wider text-[#5B6B7F]">
                <tr>
                  <th className="px-4 py-3">Sender</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Received</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginated.map((msg) => (
                  <tr key={msg.id} className="hover:bg-[#F6F8FB]/50">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#0B1F3B]">{msg.name}</p>
                      <p className="text-xs text-[#5B6B7F]">{msg.email}</p>
                    </td>
                    <td className="px-4 py-3.5 max-w-sm">
                      <p className="font-medium text-[#0B1F3B] line-clamp-1">{msg.subject}</p>
                      <p className="text-xs text-[#5B6B7F] line-clamp-1">{msg.message}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5B6B7F]">
                      {formatDateTime(msg.submittedAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={msg.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openMessage(msg)}
                          className="rounded-lg p-1.5 text-[#0B1F3B] hover:bg-neutral-100"
                          title="Read Message"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {msg.status !== 'Resolved' && (
                          <button
                            type="button"
                            onClick={() => updateContactStatus(msg.id, 'Resolved')}
                            className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50"
                            title="Mark Resolved"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(msg)}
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

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject ?? ''}
        subtitle={selected ? `From ${selected.name} (${selected.email})` : ''}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between">
              <StatusBadge status={selected.status} />
              <span className="text-xs text-[#5B6B7F]">
                {formatDateTime(selected.submittedAt)}
              </span>
            </div>
            <div className="rounded-xl bg-[#F6F8FB] p-4 leading-relaxed text-[#0B1F3B]">
              {selected.message}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  updateContactStatus(selected.id, 'Resolved');
                  setSelected(null);
                }}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
              >
                Mark Resolved
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteContactMessage(deleteTarget.id);
        }}
        title="Delete Contact Message?"
        description={`Delete message "${deleteTarget?.subject}" from ${deleteTarget?.name}?`}
        confirmLabel="Delete Message"
      />
    </div>
  );
};
