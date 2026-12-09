import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaInputField } from '../../components/common/MediaInputField';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import type { Project, ProjectCategory, ProjectStatus } from '../../types';

const CATEGORIES: ProjectCategory[] = [
  'Web Development',
  'Mobile Development',
  'Artificial Intelligence',
  'Robotics',
  'Networking',
  'Software Engineering',
  'Community Solutions',
];

const STATUSES: ProjectStatus[] = ['Idea', 'In Progress', 'Prototype', 'Completed'];
const PAGE_SIZE = 6;

interface ProjectForm {
  id?: string;
  title: string;
  description: string;
  image: string;
  category: ProjectCategory;
  teamMembersText: string;
  technologiesText: string;
  githubUrl: string;
  liveDemoUrl: string;
  status: ProjectStatus;
  featured: boolean;
}

const emptyForm = (): ProjectForm => ({
  title: '',
  description: '',
  image: '/images/hackathon-lab.jpg',
  category: 'Web Development',
  teamMembersText: '',
  technologiesText: '',
  githubUrl: '',
  liveDemoUrl: '',
  status: 'In Progress',
  featured: false,
});

export const AdminProjectsPage: React.FC = () => {
  const { projects, upsertProject, deleteProject } = useAppData();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | ProjectCategory>('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<ProjectForm>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const cOk = catFilter === 'All' || p.category === catFilter;
      const qOk =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q));
      return cOk && qOk;
    });
  }, [catFilter, projects, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openNew = () => {
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (p: Project) => {
    setForm({
      id: p.id,
      title: p.title,
      description: p.description,
      image: p.image,
      category: p.category,
      teamMembersText: p.teamMembers.join(', '),
      technologiesText: p.technologies.join(', '),
      githubUrl: p.githubUrl ?? '',
      liveDemoUrl: p.liveDemoUrl ?? '',
      status: p.status,
      featured: Boolean(p.featured),
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    upsertProject({
      id: form.id,
      title: form.title.trim(),
      description: form.description.trim(),
      image: form.image.trim(),
      category: form.category,
      teamMembers: form.teamMembersText
        .split(',')
        .map((m) => m.trim())
        .filter(Boolean),
      technologies: form.technologiesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      githubUrl: form.githubUrl.trim(),
      liveDemoUrl: form.liveDemoUrl.trim(),
      status: form.status,
      featured: form.featured,
      isDemoProject: false,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111111]">
            Projects Showcase Management
          </h1>
          <p className="text-sm text-[#6B7280]">
            Add and manage student-led software, hardware, and community innovation projects.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#F06427] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#D9541C]"
        >
          <Plus className="h-4 w-4" />
          Add Project
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search projects or tech stack..."
            className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value as 'All' | ProjectCategory);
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
            <EmptyState title="No projects found" description="Add a student project above." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F5F5F5] text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Technologies</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginated.map((proj) => (
                  <tr key={proj.id} className="hover:bg-[#F5F5F5]/50">
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="font-bold text-[#111111] line-clamp-1">{proj.title}</p>
                      <p className="text-xs font-medium text-[#F06427]">{proj.category}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#6B7280]">
                      {proj.teamMembers.join(', ')}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#111111]">
                      {proj.technologies.slice(0, 4).join(', ')}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={proj.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(proj)}
                          className="rounded-lg p-1.5 text-[#6B7280] hover:bg-neutral-100 hover:text-[#111111]"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(proj)}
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
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Project' : 'Add Project'}
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-bold">Project Title *</label>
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
                onChange={(e) => setForm({ ...form, category: e.target.value as ProjectCategory })}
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
              <label className="block text-xs font-bold">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as ProjectStatus })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold">Team Members (comma-separated) *</label>
              <input
                type="text"
                required
                value={form.teamMembersText}
                onChange={(e) => setForm({ ...form, teamMembersText: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Technologies (comma-separated) *</label>
              <input
                type="text"
                required
                value={form.technologiesText}
                onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">GitHub Repository URL</label>
              <input
                type="url"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Live Demo URL</label>
              <input
                type="url"
                value={form.liveDemoUrl}
                onChange={(e) => setForm({ ...form, liveDemoUrl: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
          </div>

          <MediaInputField
            label="Project Cover Image"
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
              className="rounded-lg bg-[#F06427] px-5 py-2 text-xs font-bold text-white"
            >
              Save Project
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteProject(deleteTarget.id);
        }}
        title="Delete Project?"
        description={`Delete "${deleteTarget?.title}" permanently from local storage?`}
        confirmLabel="Delete Project"
      />
    </div>
  );
};
