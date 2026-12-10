import React, { useMemo, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaInputField } from '../../components/common/MediaInputField';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import type { NewsArticle, NewsCategory } from '../../types';
import { formatDisplayDate } from '../../utils/date';

const CATEGORIES: NewsCategory[] = [
  'Announcements',
  'Achievements',
  'Hackathons',
  'Competitions',
  'Workshops',
  'Events',
  'Technology News',
  'Club Activities',
];

const PAGE_SIZE = 6;

interface NewsFormState {
  id?: string;
  title: string;
  featuredImage: string;
  additionalImagesText: string;
  videoUrl: string;
  description: string;
  content: string;
  category: NewsCategory;
  author: string;
  publishedDate: string;
  status: 'Published' | 'Draft';
  isFeatured: boolean;
  isOfficialAchievement: boolean;
}

const emptyForm = (): NewsFormState => ({
  title: '',
  featuredImage: '/images/hackathon-award.jpg',
  additionalImagesText: '',
  videoUrl: '',
  description: '',
  content: '',
  category: 'Announcements',
  author: 'JJUTEXA Communications Desk',
  publishedDate: new Date().toISOString().slice(0, 10),
  status: 'Published',
  isFeatured: false,
  isOfficialAchievement: false,
});

export const AdminNewsPage: React.FC = () => {
  const { news, upsertNews, toggleNewsStatus, deleteNews } = useAppData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Published' | 'Draft'>('All');
  const [catFilter, setCatFilter] = useState<'All' | NewsCategory>('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<NewsFormState>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<NewsArticle | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return news
      .filter((n) => {
        const sOk = statusFilter === 'All' || n.status === statusFilter;
        const cOk = catFilter === 'All' || n.category === catFilter;
        const qOk =
          !q ||
          n.title.toLowerCase().includes(q) ||
          n.author.toLowerCase().includes(q) ||
          n.description.toLowerCase().includes(q);
        return sOk && cOk && qOk;
      })
      .sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
  }, [catFilter, news, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openNew = () => {
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (article: NewsArticle) => {
    setForm({
      id: article.id,
      title: article.title,
      featuredImage: article.featuredImage,
      additionalImagesText: article.additionalImages.join('\n'),
      videoUrl: article.videoUrl ?? '',
      description: article.description,
      content: article.content,
      category: article.category,
      author: article.author,
      publishedDate: article.publishedDate,
      status: article.status,
      isFeatured: article.isFeatured,
      isOfficialAchievement: Boolean(article.isOfficialAchievement),
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    upsertNews({
      id: form.id,
      title: form.title.trim(),
      featuredImage: form.featuredImage.trim(),
      additionalImages: form.additionalImagesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      videoUrl: form.videoUrl.trim(),
      description: form.description.trim(),
      content: form.content.trim(),
      category: form.category,
      author: form.author.trim(),
      publishedDate: form.publishedDate,
      status: form.status,
      isFeatured: form.isFeatured,
      isOfficialAchievement: form.isOfficialAchievement,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3B]">
            News &amp; Achievements Management
          </h1>
          <p className="text-sm text-[#5B6B7F]">
            Publish, draft, feature, or edit JJUTEXA news and official achievements.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#3B8BFF] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#2F74DB]"
        >
          <Plus className="h-4 w-4" />
          New Article
        </button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B7F]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search news title, summary, author..."
            className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value as 'All' | NewsCategory);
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
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'All' | 'Published' | 'Draft');
            setPage(1);
          }}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No news articles found" description="Create your first article." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F6F8FB] text-xs font-bold uppercase tracking-wider text-[#5B6B7F]">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginated.map((article) => (
                  <tr key={article.id} className="hover:bg-[#F6F8FB]/50">
                    <td className="px-4 py-3.5 max-w-sm">
                      <p className="font-bold text-[#0B1F3B] line-clamp-1">{article.title}</p>
                      <p className="text-xs text-[#5B6B7F]">
                        {article.author}
                        {article.isFeatured && ' • Featured'}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#0B1F3B]">
                      {article.category}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5B6B7F]">
                      {formatDisplayDate(article.publishedDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={article.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => toggleNewsStatus(article.id)}
                          className="rounded-lg p-1.5 text-[#0B1F3B] hover:bg-neutral-100"
                          title={article.status === 'Published' ? 'Move to Draft' : 'Publish'}
                        >
                          {article.status === 'Published' ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4 text-emerald-600" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(article)}
                          className="rounded-lg p-1.5 text-[#5B6B7F] hover:bg-neutral-100 hover:text-[#0B1F3B]"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(article)}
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
        title={form.id ? 'Edit News Article' : 'Create News Article'}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <div>
            <label className="block text-xs font-bold">Article Title *</label>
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
                onChange={(e) => setForm({ ...form, category: e.target.value as NewsCategory })}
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
              <label className="block text-xs font-bold">Author *</label>
              <input
                type="text"
                required
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Publication Date</label>
              <input
                type="date"
                required
                value={form.publishedDate}
                onChange={(e) => setForm({ ...form, publishedDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as 'Published' | 'Draft' })
                }
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </select>
            </div>
            <div className="flex items-end gap-4 pb-2">
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="accent-[#3B8BFF]"
                />
                Featured Article
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={form.isOfficialAchievement}
                  onChange={(e) => setForm({ ...form, isOfficialAchievement: e.target.checked })}
                  className="accent-[#3B8BFF]"
                />
                Homepage Achievement
              </label>
            </div>
          </div>

          <MediaInputField
            label="Featured Image"
            value={form.featuredImage}
            onChange={(url) => setForm({ ...form, featuredImage: url })}
          />

          <div>
            <label className="block text-xs font-bold">Short Description *</label>
            <textarea
              rows={2}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold">Full Article Content *</label>
            <textarea
              rows={6}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold">
                Additional Image URLs (one per line)
              </label>
              <textarea
                rows={2}
                value={form.additionalImagesText}
                onChange={(e) => setForm({ ...form, additionalImagesText: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Video URL (Optional)</label>
              <input
                type="url"
                value={form.videoUrl}
                onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                placeholder="https://youtube.com/..."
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
              Save Article
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteNews(deleteTarget.id);
        }}
        title="Delete News Article?"
        description={`Delete "${deleteTarget?.title}" permanently from local browser storage?`}
        confirmLabel="Delete Article"
      />
    </div>
  );
};
