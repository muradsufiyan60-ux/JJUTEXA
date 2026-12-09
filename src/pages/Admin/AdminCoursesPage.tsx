import React, { useMemo, useState } from 'react';
import { Edit3, Eye, EyeOff, Plus, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaInputField } from '../../components/common/MediaInputField';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import { PROPOSED_COURSE_CATEGORIES } from '../../data/proposalContent';
import type { Course, CourseCategory, CourseLevel, CourseStatus } from '../../types';

const STATUSES: CourseStatus[] = [
  'Registration Open',
  'Upcoming',
  'Ongoing',
  'Completed',
  'Coming Soon',
];

const LEVELS: CourseLevel[] = ['Beginner', 'Intermediate', 'Advanced', 'All Levels'];
const PAGE_SIZE = 6;

interface CourseForm {
  id?: string;
  title: string;
  category: CourseCategory;
  image: string;
  shortDescription: string;
  overview: string;
  objectivesText: string;
  topicsText: string;
  instructorName: string;
  instructorRole: string;
  instructorBio: string;
  level: CourseLevel;
  duration: string;
  schedule: string;
  deliveryLocation: string;
  eligibility: string;
  startDate: string;
  registrationDeadline: string;
  status: CourseStatus;
  isPublished: boolean;
  capacity: number;
}

const emptyForm = (): CourseForm => ({
  title: '',
  category: 'Full-Stack Web Development',
  image: '/images/hackathon-lab.jpg',
  shortDescription: '',
  overview: '',
  objectivesText: '',
  topicsText: '',
  instructorName: 'JJUTEXA Skill Development Team',
  instructorRole: 'Peer Technical Facilitators',
  instructorBio: 'Confirmed by Executive Committee prior to cohort start.',
  level: 'Beginner',
  duration: '4 Weeks',
  schedule: 'To Be Confirmed',
  deliveryLocation: 'Institute of Technology, Jigjiga University',
  eligibility: 'Open to JJUTEXA members and interested JJU students',
  startDate: 'Upcoming',
  registrationDeadline: 'Upcoming',
  status: 'Upcoming',
  isPublished: true,
  capacity: 40,
});

export const AdminCoursesPage: React.FC = () => {
  const { courses, enrollments, upsertCourse, toggleCourseVisibility, deleteCourse } =
    useAppData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | CourseStatus>('All');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<CourseForm>(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((c) => {
      const sOk = statusFilter === 'All' || c.status === statusFilter;
      const qOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.instructorName.toLowerCase().includes(q);
      return sOk && qOk;
    });
  }, [courses, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openNew = () => {
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (c: Course) => {
    setForm({
      id: c.id,
      title: c.title,
      category: c.category,
      image: c.image,
      shortDescription: c.shortDescription,
      overview: c.overview,
      objectivesText: c.learningObjectives.join('\n'),
      topicsText: c.topicsCovered.join('\n'),
      instructorName: c.instructorName,
      instructorRole: c.instructorRole,
      instructorBio: c.instructorBio,
      level: c.level,
      duration: c.duration,
      schedule: c.schedule,
      deliveryLocation: c.deliveryLocation,
      eligibility: c.eligibility,
      startDate: c.startDate,
      registrationDeadline: c.registrationDeadline,
      status: c.status,
      isPublished: c.isPublished !== false,
      capacity: c.capacity,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    upsertCourse({
      id: form.id,
      title: form.title.trim(),
      category: form.category,
      image: form.image.trim(),
      shortDescription: form.shortDescription.trim(),
      overview: form.overview.trim(),
      learningObjectives: form.objectivesText
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean),
      topicsCovered: form.topicsText
        .split('\n')
        .map((x) => x.trim())
        .filter(Boolean),
      instructorName: form.instructorName.trim(),
      instructorRole: form.instructorRole.trim(),
      instructorBio: form.instructorBio.trim(),
      level: form.level,
      duration: form.duration.trim(),
      schedule: form.schedule.trim(),
      deliveryLocation: form.deliveryLocation.trim(),
      eligibility: form.eligibility.trim(),
      startDate: form.startDate.trim(),
      registrationDeadline: form.registrationDeadline.trim(),
      status: form.status,
      isPublished: form.isPublished,
      capacity: Number(form.capacity) || 30,
      isDemoCourse: false,
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111111]">
            Courses &amp; Training Management
          </h1>
          <p className="text-sm text-[#6B7280]">
            Add courses across the 12 proposed categories, manage instructors, and update statuses.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-[#F06427] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#D9541C]"
        >
          <Plus className="h-4 w-4" />
          Add Course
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
            placeholder="Search courses, instructors..."
            className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'All' | CourseStatus);
            setPage(1);
          }}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState title="No matching courses" description="Create a course above." />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F5F5F5] text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                <tr>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Instructor / Level</th>
                  <th className="px-4 py-3">Enrolled</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginated.map((course) => {
                  const enrolled = enrollments.filter(
                    (e) => e.courseId === course.id && e.status !== 'Cancelled'
                  ).length;
                  const isPub = course.isPublished !== false;
                  return (
                    <tr key={course.id} className="hover:bg-[#F5F5F5]/50">
                      <td className="px-4 py-3.5 max-w-sm">
                        <p className="font-bold text-[#111111] line-clamp-1">{course.title}</p>
                        <p className="text-xs text-[#F06427] font-medium">{course.category}</p>
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <p className="font-semibold text-[#111111]">{course.instructorName}</p>
                        <p className="text-[#6B7280]">
                          {course.level} • {course.duration}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-bold text-[#111111]">
                        {enrolled} / {course.capacity}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={course.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={isPub ? 'Published' : 'Hidden'} />
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => toggleCourseVisibility(course.id)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold transition ${
                              isPub
                                ? 'bg-neutral-100 text-[#111111] hover:bg-amber-50 hover:text-amber-800'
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
                            onClick={() => openEdit(course)}
                            className="rounded-lg p-1.5 text-[#6B7280] hover:bg-neutral-100 hover:text-[#111111]"
                            title="Edit Course"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(course)}
                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                            title="Delete Course"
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
        title={form.id ? 'Edit Course' : 'Add New Course'}
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-4 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold">Course Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as CourseCategory })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                {PROPOSED_COURSE_CATEGORIES.map((c) => (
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
                onChange={(e) => setForm({ ...form, status: e.target.value as CourseStatus })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold">Level</label>
                <select
                  value={form.level}
                  onChange={(e) => setForm({ ...form, level: e.target.value as CourseLevel })}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold">Capacity</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={form.capacity}
                  onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold">Instructor Name *</label>
              <input
                type="text"
                required
                value={form.instructorName}
                onChange={(e) => setForm({ ...form, instructorName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Instructor Role</label>
              <input
                type="text"
                value={form.instructorRole}
                onChange={(e) => setForm({ ...form, instructorRole: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Duration</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Start Date</label>
              <input
                type="text"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Schedule</label>
              <input
                type="text"
                value={form.schedule}
                onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Registration Deadline</label>
              <input
                type="text"
                value={form.registrationDeadline}
                onChange={(e) => setForm({ ...form, registrationDeadline: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold">Delivery Location</label>
              <input
                type="text"
                value={form.deliveryLocation}
                onChange={(e) => setForm({ ...form, deliveryLocation: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Eligibility</label>
              <input
                type="text"
                value={form.eligibility}
                onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
          </div>

          <MediaInputField
            label="Course Cover Image"
            value={form.image}
            onChange={(url) => setForm({ ...form, image: url })}
          />

          <label className="flex items-center gap-2.5 rounded-xl border border-neutral-200 bg-[#F5F5F5] px-3.5 py-2.5 text-xs font-semibold text-[#111111]">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              className="h-4 w-4 accent-[#F06427]"
            />
            Publish on Public Website (uncheck to hide from public courses page)
          </label>

          <div>
            <label className="block text-xs font-bold">Short Description *</label>
            <textarea
              rows={2}
              required
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>

          <div>
            <label className="block text-xs font-bold">Full Overview *</label>
            <textarea
              rows={3}
              required
              value={form.overview}
              onChange={(e) => setForm({ ...form, overview: e.target.value })}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold">
                Learning Objectives (one per line)
              </label>
              <textarea
                rows={3}
                value={form.objectivesText}
                onChange={(e) => setForm({ ...form, objectivesText: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-xs font-bold">Topics Covered (one per line)</label>
              <textarea
                rows={3}
                value={form.topicsText}
                onChange={(e) => setForm({ ...form, topicsText: e.target.value })}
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
              className="rounded-lg bg-[#F06427] px-5 py-2 text-xs font-bold text-white"
            >
              Save Course
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCourse(deleteTarget.id);
        }}
        title="Delete Course?"
        description={`Delete "${deleteTarget?.title}" permanently from local storage?`}
        confirmLabel="Delete Course"
      />
    </div>
  );
};
