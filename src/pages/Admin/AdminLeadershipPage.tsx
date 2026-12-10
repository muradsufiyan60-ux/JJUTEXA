import React, { useMemo, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaImage } from '../../components/common/MediaImage';
import { MediaInputField } from '../../components/common/MediaInputField';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import type { ConfirmationStatus, LeadershipGroup, LeadershipMember } from '../../types';

const PAGE_SIZE = 8;

type FormState = Omit<LeadershipMember, 'id' | 'duties' | 'skills'> & {
  id?: string;
  dutiesText: string;
  skillsText: string;
};

const createEmptyForm = (nextOrder: number): FormState => ({
  fullName: '',
  position: '',
  group: 'Executive Committee',
  photoUrl: '',
  bio: '',
  dutiesText: '',
  department: 'Software Engineering',
  academicYear: '',
  skillsText: '',
  confirmationStatus: 'Confirmed',
  isPublished: true,
  socialLinks: { linkedin: '', telegram: '', facebook: '', other: '' },
  displayOrder: nextOrder,
});

export const AdminLeadershipPage: React.FC = () => {
  const { leadership, upsertLeadership, toggleLeadershipVisibility, deleteLeadership } =
    useAppData();
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<'All' | LeadershipGroup>('All');
  const [visibilityFilter, setVisibilityFilter] = useState<'All' | 'Published' | 'Hidden'>('All');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(() => createEmptyForm(leadership.length + 1));
  const [deleteTarget, setDeleteTarget] = useState<LeadershipMember | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leadership.filter((m) => {
      const grpOk = groupFilter === 'All' || m.group === groupFilter;
      const isPub = m.isPublished !== false;
      const visOk =
        visibilityFilter === 'All' ||
        (visibilityFilter === 'Published' ? isPub : !isPub);
      const qOk =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.position.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q);
      return grpOk && visOk && qOk;
    });
  }, [groupFilter, leadership, search, visibilityFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openNew = () => {
    setForm(createEmptyForm(leadership.length + 1));
    setModalOpen(true);
  };

  const openEdit = (member: LeadershipMember) => {
    setForm({
      ...member,
      isPublished: member.isPublished !== false,
      dutiesText: member.duties.join('\n'),
      skillsText: member.skills.join(', '),
      socialLinks: {
        linkedin: member.socialLinks.linkedin ?? '',
        telegram: member.socialLinks.telegram ?? '',
        facebook: member.socialLinks.facebook ?? '',
        other: member.socialLinks.other ?? '',
      },
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    upsertLeadership({
      id: form.id,
      fullName: form.fullName.trim(),
      position: form.position.trim(),
      group: form.group,
      photoUrl: form.photoUrl.trim(),
      bio: form.bio.trim(),
      duties: form.dutiesText
        .split('\n')
        .map((d) => d.trim())
        .filter(Boolean),
      department: form.department.trim(),
      academicYear: form.academicYear.trim(),
      skills: form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      confirmationStatus: form.confirmationStatus,
      isPublished: form.isPublished !== false,
      socialLinks: form.socialLinks,
      displayOrder: Number(form.displayOrder) || 1,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3B]">
            Leadership Management
          </h1>
          <p className="text-sm text-[#5B6B7F]">
            Add, edit, upload profile photos, and manage executive &amp; team head positions.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#3B8BFF] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#2F74DB]"
        >
          <Plus className="h-4 w-4" />
          Add Leader
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B7F]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, position, department..."
            className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm focus:border-[#3B8BFF] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['All', 'Executive Committee', 'Working Team Heads'] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => {
                setGroupFilter(g);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                groupFilter === g ? 'bg-[#0B1F3B] text-white' : 'bg-[#F6F8FB] text-[#5B6B7F]'
              }`}
            >
              {g}
            </button>
          ))}
          <select
            value={visibilityFilter}
            onChange={(e) => {
              setVisibilityFilter(e.target.value as 'All' | 'Published' | 'Hidden');
              setPage(1);
            }}
            className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-[#0B1F3B]"
            aria-label="Filter by website visibility"
          >
            <option value="All">All Visibility</option>
            <option value="Published">Published on Web</option>
            <option value="Hidden">Hidden from Web</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No leadership profiles found" description="Add a profile above." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F6F8FB] text-xs font-bold uppercase tracking-wider text-[#5B6B7F]">
                <tr>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Leader</th>
                  <th className="px-4 py-3">Position</th>
                  <th className="px-4 py-3">Department / Year</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Website Visibility</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginated.map((member) => {
                  const isPub = member.isPublished !== false;
                  return (
                    <tr key={member.id} className="hover:bg-[#F6F8FB]/50">
                      <td className="px-4 py-3 font-mono text-xs font-bold">
                        #{member.displayOrder}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="h-9 w-9 overflow-hidden rounded-full bg-[#0B1F3B] text-xs font-bold text-[#3B8BFF] flex items-center justify-center shrink-0">
                            {member.photoUrl ? (
                              <MediaImage src={member.photoUrl} alt={member.fullName} />
                            ) : (
                              member.fullName.slice(0, 2).toUpperCase()
                            )}
                          </div>
                          <span className="font-bold text-[#0B1F3B]">{member.fullName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#3B8BFF]">{member.position}</p>
                        <p className="text-xs text-[#5B6B7F]">{member.group}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#5B6B7F]">
                        <p className="font-medium text-[#0B1F3B]">{member.department}</p>
                        <p>{member.academicYear}</p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={member.confirmationStatus} />
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={isPub ? 'Published' : 'Hidden'} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => toggleLeadershipVisibility(member.id)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition ${
                              isPub
                                ? 'bg-neutral-100 text-[#0B1F3B] hover:bg-amber-50 hover:text-amber-800'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            }`}
                            title={isPub ? 'Hide from public website' : 'Publish to public website'}
                          >
                            {isPub ? (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                Hide
                              </>
                            ) : (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                Publish
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(member)}
                            className="rounded-lg p-1.5 text-[#5B6B7F] hover:bg-neutral-100 hover:text-[#0B1F3B]"
                            title="Edit"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(member)}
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
        title={form.id ? 'Edit Leadership Profile' : 'Add Leadership Profile'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold">Full Name *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Position Title *</label>
              <input
                type="text"
                required
                value={form.position}
                onChange={(e) => setForm({ ...form, position: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Group *</label>
              <select
                value={form.group}
                onChange={(e) => setForm({ ...form, group: e.target.value as LeadershipGroup })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                <option value="Executive Committee">Executive Committee</option>
                <option value="Working Team Heads">Working Team Heads</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold">Confirmation Status</label>
              <select
                value={form.confirmationStatus}
                onChange={(e) =>
                  setForm({ ...form, confirmationStatus: e.target.value as ConfirmationStatus })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                <option value="Confirmed">Confirmed</option>
                <option value="Pending Confirmation">Pending Confirmation</option>
                <option value="To Be Appointed">To Be Appointed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold">Department *</label>
              <input
                type="text"
                required
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold">Academic Year</label>
                <input
                  type="text"
                  value={form.academicYear}
                  onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                  placeholder="e.g., 3rd Year"
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Order</label>
                <input
                  type="number"
                  min={1}
                  value={form.displayOrder}
                  onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
            </div>
          </div>

          <MediaInputField
            label="Profile Photo (Upload or URL)"
            value={form.photoUrl}
            onChange={(url) => setForm({ ...form, photoUrl: url })}
          />

          <label className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-[#F6F8FB] px-3.5 py-2.5 text-xs font-semibold text-[#0B1F3B]">
            <input
              type="checkbox"
              checked={form.isPublished !== false}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              className="h-4 w-4 accent-[#3B8BFF]"
            />
            Publish on Public Website (uncheck to keep hidden from public visitors)
          </label>

          <div>
            <label className="block text-xs font-bold">Short Biography / Purpose *</label>
            <textarea
              rows={2}
              required
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold">Main Duties (one per line)</label>
            <textarea
              rows={3}
              value={form.dutiesText}
              onChange={(e) => setForm({ ...form, dutiesText: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold">Skills (comma-separated)</label>
            <input
              type="text"
              value={form.skillsText}
              onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
              placeholder="Software Engineering, Leadership, Public Speaking"
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold">LinkedIn URL</label>
              <input
                type="url"
                value={form.socialLinks.linkedin ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, linkedin: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Telegram URL</label>
              <input
                type="url"
                value={form.socialLinks.telegram ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, telegram: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Facebook URL</label>
              <input
                type="url"
                value={form.socialLinks.facebook ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, facebook: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Other Link</label>
              <input
                type="url"
                value={form.socialLinks.other ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    socialLinks: { ...form.socialLinks, other: e.target.value },
                  })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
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
              Save Profile
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteLeadership(deleteTarget.id);
        }}
        title="Delete Leadership Profile?"
        description={`Remove "${deleteTarget?.fullName}" (${deleteTarget?.position})?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
