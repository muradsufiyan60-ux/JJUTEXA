import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Search, Trash2, Video } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaImage } from '../../components/common/MediaImage';
import { MediaInputField } from '../../components/common/MediaInputField';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { useAppData } from '../../contexts/AppDataContext';
import type { GalleryCategory, GalleryItem } from '../../types';
import { formatDisplayDate } from '../../utils/date';

const CATEGORIES: GalleryCategory[] = [
  'Hackathons',
  'Competitions',
  'Workshops',
  'Training',
  'Events',
  'Leadership',
  'Club Activities',
  'Projects',
];

const PAGE_SIZE = 9;

type GalleryForm = Omit<GalleryItem, 'id'> & { id?: string };

const emptyForm = (): GalleryForm => ({
  title: '',
  description: '',
  category: 'Events',
  mediaType: 'image',
  mediaUrl: '',
  date: new Date().toISOString().slice(0, 10),
  isAuthentic: false,
});

export const AdminGalleryPage: React.FC = () => {
  const { gallery, upsertGalleryItem, deleteGalleryItem } = useAppData();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | GalleryCategory>('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<GalleryForm>(emptyForm);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return gallery.filter((g) => {
      const cOk = catFilter === 'All' || g.category === catFilter;
      const qOk =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q);
      return cOk && qOk;
    });
  }, [catFilter, gallery, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openNew = () => {
    setForm(emptyForm());
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (item: GalleryItem) => {
    setForm(item);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.mediaUrl.trim()) {
      setFormError('Please upload a file, pick a preset image, or enter a media URL.');
      return;
    }
    setFormError('');
    upsertGalleryItem({
      id: form.id,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      mediaType: form.mediaType,
      mediaUrl: form.mediaUrl.trim(),
      date: form.date,
      isAuthentic: form.isAuthentic,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111111]">
            Gallery &amp; Media Manager
          </h1>
          <p className="text-sm text-[#6B7280]">
            Upload photos/videos locally into browser IndexedDB or link external media.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#F06427] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#D9541C]"
        >
          <Plus className="h-4 w-4" />
          Add Media Item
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
            placeholder="Search gallery titles or descriptions..."
            className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value as 'All' | GalleryCategory);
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

      {paginated.length === 0 ? (
        <EmptyState title="No gallery items found" description="Upload a photo or video above." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
            >
              <div>
                <div className="relative aspect-[16/10] bg-[#111111]">
                  {item.mediaType === 'image' ? (
                    <MediaImage src={item.mediaUrl} alt={item.title} />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white">
                      <Video className="h-8 w-8 text-[#F06427]" />
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-black/80 px-2.5 py-0.5 text-xs font-semibold text-white">
                    {item.category}
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-xs font-semibold text-[#F06427]">
                    {formatDisplayDate(item.date)} • {item.mediaType.toUpperCase()}
                  </p>
                  <h3 className="mt-1 font-bold text-[#111111] line-clamp-1">{item.title}</h3>
                  <p className="mt-1 text-xs text-[#6B7280] line-clamp-2">{item.description}</p>
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-neutral-100 px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-[#111111] hover:bg-[#F5F5F5]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(item)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={filtered.length}
        onPageChange={setPage}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? 'Edit Gallery Item' : 'Add Gallery Item'}
      >
        <form onSubmit={handleSave} className="space-y-4 text-sm">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {formError}
            </div>
          )}
          <div>
            <label className="block text-xs font-bold">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-bold">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as GalleryCategory })}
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
              <label className="block text-xs font-bold">Media Type</label>
              <select
                value={form.mediaType}
                onChange={(e) =>
                  setForm({ ...form, mediaType: e.target.value as 'image' | 'video' })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                <option value="image">Image</option>
                <option value="video">Video</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold">Date</label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
          </div>

          <MediaInputField
            label={
              form.mediaType === 'video'
                ? 'Video File (IndexedDB Upload) or URL'
                : 'Photo File (IndexedDB Upload) or URL'
            }
            value={form.mediaUrl}
            onChange={(url) => setForm({ ...form, mediaUrl: url })}
            accept={form.mediaType === 'video' ? 'video/*' : 'image/*'}
            allowVideo={form.mediaType === 'video'}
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
              Save Media
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteGalleryItem(deleteTarget.id);
        }}
        title="Delete Gallery Item?"
        description={`Remove "${deleteTarget?.title}" from the gallery and browser media storage?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
