import React, { useMemo, useState } from 'react';
import { BookOpen, Info, Search } from 'lucide-react';
import { CourseCard } from '../../components/cards/CourseCard';
import { EmptyState } from '../../components/common/EmptyState';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import { PROPOSED_COURSE_CATEGORIES } from '../../data/proposalContent';
import type { CourseCategory, CourseStatus } from '../../types';
import { formatDateTime } from '../../utils/date';
import { normalizeStudentId } from '../../utils/validation';

const COURSE_STATUSES: Array<'All' | CourseStatus> = [
  'All',
  'Registration Open',
  'Upcoming',
  'Ongoing',
  'Completed',
  'Coming Soon',
];

export const CoursesPage: React.FC = () => {
  const { courses, enrollments } = useAppData();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | CourseCategory>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | CourseStatus>('All');
  const [lookupQuery, setLookupQuery] = useState('');

  const visibleCourses = useMemo(
    () => courses.filter((course) => course.isPublished !== false),
    [courses]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleCourses.filter((course) => {
      const catOk = selectedCategory === 'All' || course.category === selectedCategory;
      const statusOk = selectedStatus === 'All' || course.status === selectedStatus;
      const searchOk =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.shortDescription.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q) ||
        course.instructorName.toLowerCase().includes(q);
      return catOk && statusOk && searchOk;
    });
  }, [search, selectedCategory, selectedStatus, visibleCourses]);

  const currentOpenCourses = useMemo(
    () =>
      filtered.filter(
        (c) => c.status === 'Registration Open' || c.status === 'Ongoing'
      ),
    [filtered]
  );

  const upcomingDigitalCourses = useMemo(
    () =>
      filtered.filter(
        (c) => c.status !== 'Registration Open' && c.status !== 'Ongoing'
      ),
    [filtered]
  );

  const matchingEnrollments = useMemo(() => {
    const q = lookupQuery.trim().toUpperCase().replace(/\s+/g, '');
    if (!q) return [];
    return enrollments.filter(
      (e) =>
        normalizeStudentId(e.studentId) === q ||
        e.referenceNumber.trim().toUpperCase() === q ||
        e.email.trim().toUpperCase() === q
    );
  }, [enrollments, lookupQuery]);

  return (
    <div className="bg-white">
      <section className="bg-[#111111] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#F06427]">
            Skill Development &amp; Training
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-5xl">
            Courses &amp; Training Tracks
          </h1>
          <p className="mt-4 max-w-3xl text-base text-neutral-300">
            Browse JJUTEXA&apos;s currently open cohorts and upcoming digital skill tracks. Explore
            full syllabi, review prerequisites, and register directly below.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Editorial Clarity Banner */}
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-[#111111]">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#F06427]" />
            <div>
              <p className="font-semibold">Current Cohorts &amp; Upcoming Digital Skills</p>
              <p className="mt-0.5 text-xs leading-relaxed text-[#6B7280] sm:text-sm">
                Registration is currently open for <strong>Full-Stack Web Development</strong> and{' '}
                <strong>AI Automation</strong>. Additional digital skill tracks listed below are
                scheduled as <strong>Upcoming</strong> cohorts and open for registration as each
                intake launches.
              </p>
            </div>
          </div>

          {/* Proposed Categories Quick Filter */}
          <div className="mb-8 rounded-2xl border border-neutral-200 bg-[#F5F5F5]/70 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#111111]">
                <BookOpen className="h-4 w-4 text-[#F06427]" />
                Digital Skill Categories ({PROPOSED_COURSE_CATEGORIES.length} Focus Areas)
              </h2>
              {selectedCategory !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('All')}
                  className="text-xs font-semibold text-[#F06427] hover:underline"
                >
                  Show All Categories
                </button>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === 'All'
                    ? 'border-[#F06427] bg-[#F06427] text-white'
                    : 'border-neutral-200 bg-white text-[#111111] hover:border-[#F06427]'
                }`}
              >
                All Topics
              </button>
              {PROPOSED_COURSE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    selectedCategory === cat
                      ? 'border-[#F06427] bg-[#F06427] text-white'
                      : 'border-neutral-200 bg-white text-[#111111] hover:border-[#F06427]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Search & Status Filters */}
          <div className="mb-8 flex flex-col gap-4 border-b border-neutral-200 pb-6 md:flex-row md:items-center md:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B7280]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses, skills, instructors..."
                className="w-full rounded-xl border border-neutral-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#F06427] focus:outline-none focus:ring-2 focus:ring-[#F06427]/20"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {COURSE_STATUSES.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSelectedStatus(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    selectedStatus === st
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#F5F5F5] text-[#6B7280] hover:text-[#111111]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              title="No courses match this filter"
              description="Try clearing your search or selecting another digital skill category."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setSelectedCategory('All');
                    setSelectedStatus('All');
                  }}
                  className="rounded-lg bg-[#F06427] px-4 py-2 text-xs font-semibold text-white"
                >
                  Clear Filters
                </button>
              }
            />
          ) : selectedCategory === 'All' && selectedStatus === 'All' && !search.trim() ? (
            <div className="space-y-12">
              {currentOpenCourses.length > 0 && (
                <div>
                  <div className="mb-5 flex items-center justify-between border-b border-neutral-200 pb-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#F06427]">
                        Active Intake
                      </span>
                      <h2 className="text-2xl font-extrabold text-[#111111]">
                        Currently Open Courses ({currentOpenCourses.length})
                      </h2>
                    </div>
                  </div>
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {currentOpenCourses.map((course) => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        enrolledCount={
                          enrollments.filter(
                            (e) => e.courseId === course.id && e.status !== 'Cancelled'
                          ).length
                        }
                      />
                    ))}
                  </div>
                </div>
              )}

              {upcomingDigitalCourses.length > 0 && (
                <div>
                  <div className="mb-5 flex items-center justify-between border-b border-neutral-200 pb-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#6B7280]">
                        Future Digital Skills Curriculum
                      </span>
                      <h2 className="text-2xl font-extrabold text-[#111111]">
                        Upcoming Digital Skill Courses ({upcomingDigitalCourses.length})
                      </h2>
                    </div>
                  </div>
                  <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {upcomingDigitalCourses.map((course) => (
                      <CourseCard
                        key={course.id}
                        course={course}
                        enrolledCount={
                          enrollments.filter(
                            (e) => e.courseId === course.id && e.status !== 'Cancelled'
                          ).length
                        }
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  enrolledCount={
                    enrollments.filter((e) => e.courseId === course.id && e.status !== 'Cancelled')
                      .length
                  }
                />
              ))}
            </div>
          )}

          {/* Enrollment Status Checker */}
          <div className="mt-14 rounded-2xl border border-neutral-200 bg-[#111111] p-6 text-white sm:p-8">
            <h2 className="text-xl font-bold">Check Your Course Enrollment Status</h2>
            <p className="mt-1 text-sm text-neutral-300">
              Enter your Student ID, Email, or Enrollment Reference Number (
              <code className="text-[#F06427]">ENR-...</code>) to view your registered courses.
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                placeholder="Student ID, Email, or ENR-2026-XXXX"
                className="w-full max-w-md rounded-xl border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm text-white placeholder:text-neutral-500 focus:border-[#F06427] focus:outline-none"
              />
            </div>

            {lookupQuery.trim() && (
              <div className="mt-5">
                {matchingEnrollments.length === 0 ? (
                  <p className="text-sm text-neutral-400">
                    No course enrollments found for &ldquo;{lookupQuery}&rdquo;.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {matchingEnrollments.map((enr) => (
                      <div
                        key={enr.id}
                        className="rounded-xl border border-neutral-800 bg-white/5 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#F06427]">
                            {enr.referenceNumber}
                          </span>
                          <StatusBadge status={enr.status} />
                        </div>
                        <p className="mt-1.5 text-sm font-bold text-white">{enr.courseTitle}</p>
                        <p className="mt-1 text-xs text-neutral-400">
                          {enr.studentName} ({enr.studentId}) • {formatDateTime(enr.enrolledAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
