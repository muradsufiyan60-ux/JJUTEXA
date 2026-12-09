import React, { useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import type { CourseEnrollment, EnrollmentStatus } from '../../types';
import { exportToCsv } from '../../utils/csv';
import { formatDateTime } from '../../utils/date';

const PAGE_SIZE = 8;

export const AdminEnrollmentsPage: React.FC = () => {
  const { courses, enrollments, updateEnrollmentStatus, deleteEnrollment } = useAppData();
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | EnrollmentStatus>('All');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<CourseEnrollment | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrollments
      .filter((e) => {
        const cOk = courseFilter === 'All' || e.courseId === courseFilter;
        const sOk = statusFilter === 'All' || e.status === statusFilter;
        const qOk =
          !q ||
          e.studentName.toLowerCase().includes(q) ||
          e.studentId.toLowerCase().includes(q) ||
          e.referenceNumber.toLowerCase().includes(q) ||
          e.courseTitle.toLowerCase().includes(q);
        return cOk && sOk && qOk;
      })
      .sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt));
  }, [courseFilter, enrollments, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleExport = () => {
    exportToCsv(
      'jjutexa-course-enrollments',
      [
        'Reference',
        'Course',
        'Student Name',
        'Student ID',
        'Email',
        'Phone',
        'Department',
        'Academic Year',
        'Experience Level',
        'Status',
        'Enrolled At',
      ],
      filtered.map((e) => [
        e.referenceNumber,
        e.courseTitle,
        e.studentName,
        e.studentId,
        e.email,
        e.phone,
        e.department,
        e.academicYear,
        e.experienceLevel,
        e.status,
        e.enrolledAt,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111111]">
            Course Enrollments
          </h1>
          <p className="text-sm text-[#6B7280]">
            Track enrolled students, update statuses, and export enrollment rosters to CSV.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 rounded-xl bg-[#111111] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#F06427]"
        >
          <Download className="h-4 w-4" />
          Export Enrollments CSV ({filtered.length})
        </button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-neutral-200 bg-white p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search student, ID, course, or reference..."
            className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={courseFilter}
          onChange={(e) => {
            setCourseFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="All">All Courses</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as 'All' | EnrollmentStatus);
            setPage(1);
          }}
          className="rounded-lg border border-neutral-300 px-3 py-2 text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="Enrolled">Enrolled</option>
          <option value="Waitlisted">Waitlisted</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No enrollment records found"
              description="Student enrollments submitted on course detail pages appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F5F5F5] text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                <tr>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Department / Year</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Enrolled</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginated.map((enr) => (
                  <tr key={enr.id} className="hover:bg-[#F5F5F5]/50">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#111111]">{enr.studentName}</p>
                      <p className="text-xs text-[#6B7280]">
                        {enr.studentId} • {enr.referenceNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="font-medium text-[#111111] line-clamp-1">{enr.courseTitle}</p>
                      <p className="text-xs text-[#6B7280]">{enr.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-[#111111]">{enr.department}</p>
                      <p className="text-[#6B7280]">{enr.academicYear}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={enr.status} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#6B7280]">
                      {formatDateTime(enr.enrolledAt)}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <select
                          value={enr.status}
                          onChange={(e) =>
                            updateEnrollmentStatus(enr.id, e.target.value as EnrollmentStatus)
                          }
                          aria-label="Update enrollment status"
                          className="rounded-lg border border-neutral-300 px-2 py-1 text-xs"
                        >
                          <option value="Enrolled">Enrolled</option>
                          <option value="Waitlisted">Waitlisted</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(enr)}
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
          if (deleteTarget) deleteEnrollment(deleteTarget.id);
        }}
        title="Delete Enrollment Record?"
        description={`Remove enrollment "${deleteTarget?.referenceNumber}" for ${deleteTarget?.studentName}?`}
        confirmLabel="Delete"
      />
    </div>
  );
};
