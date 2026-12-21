import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileDown,
  Loader2,
  Search,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { Pagination } from '../../components/common/Pagination';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import type { AcademicYear, ApplicationStatus, MembershipApplication, MembershipTier } from '../../types';
import { downloadApprovedStudentsPdf } from '../../services/approvedStudentsReport';
import { ApiError } from '../../services/memberService';
import { exportToCsv } from '../../utils/csv';
import { formatDateTime } from '../../utils/date';

interface AdminApplicationsPageProps {
  mode: 'all' | 'approved';
}

const PAGE_SIZE = 8;

const YEARS: AcademicYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Graduate / MSc',
];

export const AdminApplicationsPage: React.FC<AdminApplicationsPageProps> = ({ mode }) => {
  const {
    applications,
    settings,
    notify,
    setApplicationStatus,
    updateApplication,
    deleteApplication,
  } = useAppData();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name'>('newest');
  const [page, setPage] = useState(1);
  const [pdfBusy, setPdfBusy] = useState(false);

  const [detailApp, setDetailApp] = useState<MembershipApplication | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [tierInput, setTierInput] = useState<MembershipTier>('General Member');
  const [editApp, setEditApp] = useState<MembershipApplication | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MembershipApplication | null>(null);

  const baseList = useMemo(
    () =>
      mode === 'approved'
        ? applications.filter((a) => a.status === 'Approved')
        : applications,
    [applications, mode]
  );

  const departments = useMemo(
    () => Array.from(new Set(baseList.map((a) => a.department))).sort(),
    [baseList]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = baseList.filter((app) => {
      const matchQ =
        !q ||
        app.fullName.toLowerCase().includes(q) ||
        (app.membershipId ?? '').toLowerCase().includes(q) ||
        app.studentId.toLowerCase().includes(q) ||
        app.referenceNumber.toLowerCase().includes(q);
      const matchDept = deptFilter === 'All' || app.department === deptFilter;
      const matchYear = yearFilter === 'All' || app.academicYear === yearFilter;
      const matchStatus =
        mode === 'approved' || statusFilter === 'All' || app.status === statusFilter;
      return matchQ && matchDept && matchYear && matchStatus;
    });

    return list.sort((a, b) => {
      if (sortBy === 'name') return a.fullName.localeCompare(b.fullName);
      if (sortBy === 'oldest') return a.submittedAt.localeCompare(b.submittedAt);
      return b.submittedAt.localeCompare(a.submittedAt);
    });
  }, [baseList, deptFilter, mode, search, sortBy, statusFilter, yearFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const stats = useMemo(
    () => ({
      total: applications.length,
      approved: applications.filter((a) => a.status === 'Approved').length,
      pending: applications.filter((a) => a.status === 'Pending').length,
      rejected: applications.filter((a) => a.status === 'Rejected').length,
    }),
    [applications]
  );

  const openDetails = (app: MembershipApplication) => {
    setDetailApp(app);
    setNoteInput(app.adminNotes || '');
    setTierInput(app.membershipTier || 'General Member');
  };

  const handleExportCsv = () => {
    exportToCsv(
      mode === 'approved' ? 'jjutexa-approved-members' : 'jjutexa-membership-applications',
      [
        'Reference Number',
        'Full Name',
        'Membership ID',
        'Gender',
        'University Email',
        'Phone',
        'College',
        'Department',
        'Academic Year',
        'Status',
        'Membership Tier',
        'Technical Skills',
        'Interests',
        'Motivation',
        'Contribution',
        'Admin Notes',
        'Submitted At',
      ],
      filtered.map((a) => [
        a.referenceNumber,
        a.fullName,
        a.membershipId ?? '',
        a.gender || '',
        a.universityEmail,
        a.phone,
        a.college,
        a.department,
        a.academicYear,
        a.status,
        a.membershipTier,
        a.technicalSkills.join('; '),
        a.technologyInterests.join('; '),
        a.motivation,
        a.contribution,
        a.adminNotes,
        a.submittedAt,
      ])
    );
  };

  const handleDownloadPdf = async () => {
    if (pdfBusy) return;
    setPdfBusy(true);
    try {
      const result = await downloadApprovedStudentsPdf({
        organizationName: settings.associationName,
        abbreviation: settings.abbreviation,
        logoUrl: settings.logoUrl,
      });
      notify({
        type: 'success',
        title: 'Approved Students PDF ready',
        message: `${result.total} approved student${result.total === 1 ? '' : 's'} included in the report.`,
      });
    } catch (error) {
      notify({
        type: 'error',
        title: 'Could not generate PDF report',
        message:
          error instanceof ApiError
            ? error.message
            : 'Please try again or refresh the page.',
      });
    } finally {
      setPdfBusy(false);
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editApp) return;
    updateApplication(editApp.id, editApp);
    setEditApp(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1F3B]">
            {mode === 'approved' ? 'Approved Members Directory' : 'Membership Applications'}
          </h1>
          <p className="text-sm text-[#5B6B7F]">
            {mode === 'approved'
              ? 'Manage approved General and Active JJUTEXA members.'
              : 'Review incoming applications, update statuses, add notes, and export CSV records.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {mode === 'approved' && (
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={pdfBusy}
              className="inline-flex items-center gap-2 rounded-xl border border-[#0B1F3B]/15 bg-white px-4 py-2.5 text-xs font-bold text-[#0B1F3B] shadow-sm transition hover:border-[#3B8BFF]/50 hover:bg-[#F2F7FF] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pdfBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              {pdfBusy ? 'Preparing PDF…' : 'Download PDF Report'}
            </button>
          )}
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#3B8BFF]"
          >
            <Download className="h-4 w-4" />
            Export CSV ({filtered.length})
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <p className="text-xs font-semibold text-[#5B6B7F]">Total Applicants</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#0B1F3B]">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <p className="text-xs font-semibold text-[#5B6B7F]">Approved Members</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-emerald-600">
            {stats.approved}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <p className="text-xs font-semibold text-[#5B6B7F]">Pending Review</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-[#3B8BFF]">
            {stats.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-neutral-200 bg-white p-4">
          <p className="text-xs font-semibold text-[#5B6B7F]">Rejected</p>
          <p className="mt-1 font-display text-2xl font-extrabold text-red-600">
            {stats.rejected}
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B7F]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, membership ID, or reference..."
              className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-3 text-sm focus:border-[#3B8BFF] focus:outline-none"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
          >
            <option value="All">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={yearFilter}
            onChange={(e) => {
              setYearFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
          >
            <option value="All">All Academic Years</option>
            {YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-2">
            {mode === 'all' && (
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as 'All' | ApplicationStatus);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            )}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest' | 'name')}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              title="No matching records"
              description="Adjust your search or filters to see membership records."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-neutral-200 bg-[#F6F8FB] text-xs font-bold uppercase tracking-wider text-[#5B6B7F]">
                <tr>
                  <th className="px-4 py-3">Applicant</th>
                  <th className="px-4 py-3">Membership ID</th>
                  <th className="px-4 py-3">Department / Year</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Tier</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {paginated.map((app) => (
                  <tr key={app.id} className="hover:bg-[#F6F8FB]/50">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#0B1F3B]">{app.fullName}</p>
                      <p className="text-xs text-[#5B6B7F]">{app.referenceNumber}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-[#0B1F3B]">
                      {app.membershipId ?? '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#0B1F3B]">{app.department}</p>
                      <p className="text-xs text-[#5B6B7F]">{app.academicYear}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={app.membershipTier} />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openDetails(app)}
                          className="rounded-lg p-1.5 text-[#0B1F3B] hover:bg-neutral-100"
                          title="View Details & Review"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {app.status !== 'Approved' && (
                          <button
                            type="button"
                            onClick={() => setApplicationStatus(app.id, 'Approved')}
                            className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50"
                            title="Approve"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                        {app.status !== 'Rejected' && (
                          <button
                            type="button"
                            onClick={() => setApplicationStatus(app.id, 'Rejected')}
                            className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50"
                            title="Reject"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setEditApp(app)}
                          className="rounded-lg p-1.5 text-[#5B6B7F] hover:bg-neutral-100 hover:text-[#0B1F3B]"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(app)}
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

      {/* View & Review Modal */}
      <Modal
        open={Boolean(detailApp)}
        onClose={() => setDetailApp(null)}
        title={detailApp?.fullName ?? ''}
        subtitle={
          detailApp
            ? `${detailApp.referenceNumber} • ${detailApp.membershipId ?? 'Membership ID generated on approval'}`
            : ''
        }
      >
        {detailApp && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={detailApp.status} />
              <StatusBadge status={detailApp.membershipTier} />
              <span className="text-xs text-[#5B6B7F]">
                Submitted {formatDateTime(detailApp.submittedAt)}
              </span>
            </div>

            <div className="grid gap-3 rounded-xl bg-[#F6F8FB] p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-[#5B6B7F]">Email</p>
                <p className="font-semibold">{detailApp.universityEmail}</p>
              </div>
              <div>
                <p className="text-xs text-[#5B6B7F]">Phone</p>
                <p className="font-semibold">{detailApp.phone}</p>
              </div>
              <div>
                <p className="text-xs text-[#5B6B7F]">College / Department</p>
                <p className="font-semibold">
                  {detailApp.college} — {detailApp.department}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5B6B7F]">Academic Year / Gender</p>
                <p className="font-semibold">
                  {detailApp.academicYear} {detailApp.gender ? `• ${detailApp.gender}` : ''}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase text-[#5B6B7F]">Technical Skills</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {detailApp.technicalSkills.map((s) => (
                  <span key={s} className="rounded-md bg-[#F6F8FB] px-2.5 py-1 text-xs font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase text-[#5B6B7F]">Technology Interests</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {detailApp.technologyInterests.map((i) => (
                  <span key={i} className="rounded-md bg-[#EEF5FF] px-2.5 py-1 text-xs font-medium text-[#3B8BFF]">
                    {i}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase text-[#5B6B7F]">Motivation</p>
              <p className="mt-1 text-[#0B1F3B]">{detailApp.motivation}</p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase text-[#5B6B7F]">Planned Contribution</p>
              <p className="mt-1 text-[#0B1F3B]">{detailApp.contribution}</p>
            </div>

            {detailApp.previousExperience && (
              <div>
                <p className="text-xs font-bold uppercase text-[#5B6B7F]">Previous Experience</p>
                <p className="mt-1 text-[#5B6B7F]">{detailApp.previousExperience}</p>
              </div>
            )}

            <div className="space-y-3 border-t border-neutral-200 pt-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-[#0B1F3B]">
                    Membership Tier
                  </label>
                  <select
                    value={tierInput}
                    onChange={(e) => setTierInput(e.target.value as MembershipTier)}
                    className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                  >
                    <option value="General Member">General Member</option>
                    <option value="Active Member">Active Member</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0B1F3B]">
                  Administrative Review Notes
                </label>
                <textarea
                  rows={2}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add notes visible on status verification..."
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setApplicationStatus(detailApp.id, 'Rejected', noteInput, tierInput);
                    setDetailApp(null);
                  }}
                  className="rounded-lg border border-red-300 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
                >
                  Reject Application
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setApplicationStatus(detailApp.id, 'Pending', noteInput, tierInput);
                    setDetailApp(null);
                  }}
                  className="rounded-lg border border-neutral-300 px-4 py-2 text-xs font-bold text-[#0B1F3B] hover:bg-[#F6F8FB]"
                >
                  Save Note (Keep Pending)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setApplicationStatus(detailApp.id, 'Approved', noteInput, tierInput);
                    setDetailApp(null);
                  }}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Approve Member
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        open={Boolean(editApp)}
        onClose={() => setEditApp(null)}
        title="Edit Membership Record"
      >
        {editApp && (
          <form onSubmit={handleSaveEdit} className="space-y-4 text-sm">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold">Full Name</label>
                <input
                  type="text"
                  required
                  value={editApp.fullName}
                  onChange={(e) => setEditApp({ ...editApp, fullName: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Membership ID</label>
                <input
                  type="text"
                  readOnly
                  value={editApp.membershipId ?? 'Generated on approval'}
                  className="mt-1 w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 font-mono text-xs text-[#0B1F3B]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Email</label>
                <input
                  type="email"
                  required
                  value={editApp.universityEmail}
                  onChange={(e) => setEditApp({ ...editApp, universityEmail: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Phone</label>
                <input
                  type="tel"
                  required
                  value={editApp.phone}
                  onChange={(e) => setEditApp({ ...editApp, phone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Department</label>
                <input
                  type="text"
                  required
                  value={editApp.department}
                  onChange={(e) => setEditApp({ ...editApp, department: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Academic Year</label>
                <select
                  value={editApp.academicYear}
                  onChange={(e) =>
                    setEditApp({ ...editApp, academicYear: e.target.value as AcademicYear })
                  }
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold">Status</label>
                <select
                  value={editApp.status}
                  onChange={(e) =>
                    setEditApp({ ...editApp, status: e.target.value as ApplicationStatus })
                  }
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                >
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold">Membership Tier</label>
                <select
                  value={editApp.membershipTier}
                  onChange={(e) =>
                    setEditApp({ ...editApp, membershipTier: e.target.value as MembershipTier })
                  }
                  className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
                >
                  <option value="General Member">General Member</option>
                  <option value="Active Member">Active Member</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold">Admin Notes</label>
              <textarea
                rows={2}
                value={editApp.adminNotes}
                onChange={(e) => setEditApp({ ...editApp, adminNotes: e.target.value })}
                className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditApp(null)}
                className="rounded-lg border border-neutral-300 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#3B8BFF] px-4 py-2 text-xs font-bold text-white"
              >
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteApplication(deleteTarget.id);
        }}
        title="Delete Membership Record?"
        description={`Remove "${deleteTarget?.fullName}" (${deleteTarget?.membershipId ?? deleteTarget?.referenceNumber ?? ''}) permanently from local browser storage?`}
        confirmLabel="Delete Record"
      />
    </div>
  );
};
