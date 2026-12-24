import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState';
import { MediaImage } from '../../components/common/MediaImage';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import { JJU_COLLEGES_AND_DEPARTMENTS } from '../../data/proposalContent';
import type { AcademicYear, CourseEnrollment } from '../../types';
import {
  isValidEmail,
  isValidPhone,
  normalizeEmail,
  normalizePhone,
  normalizeStudentId,
} from '../../utils/validation';

const ACADEMIC_YEARS: AcademicYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Graduate / MSc',
];

const ALL_DEPARTMENTS = Array.from(
  new Set(Object.values(JJU_COLLEGES_AND_DEPARTMENTS).flat())
);

export const CourseDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { courses, enrollments, enrollInCourse } = useAppData();

  const course = courses.find((c) => c.id === id && c.isPublished !== false);

  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Software Engineering');
  const [academicYear, setAcademicYear] = useState<AcademicYear>('2nd Year');
  const [experienceLevel, setExperienceLevel] = useState('Beginner');
  const [motivation, setMotivation] = useState('');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<CourseEnrollment | null>(null);

  if (!course) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20">
        <EmptyState
          title="Course not found"
          description="The requested training track could not be located."
          action={
            <Link
              to="/courses"
              className="rounded-lg bg-[#3B8BFF] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Back to Courses
            </Link>
          }
        />
      </div>
    );
  }

  const courseEnrollments = enrollments.filter(
    (e) => e.courseId === course.id && e.status !== 'Cancelled'
  );

  const isDuplicateId =
    Boolean(studentId.trim()) &&
    courseEnrollments.some(
      (e) => normalizeStudentId(e.studentId) === normalizeStudentId(studentId)
    );
  const isDuplicateEmail =
    Boolean(email.trim()) &&
    courseEnrollments.some((e) => normalizeEmail(e.email) === normalizeEmail(email));
  const isDuplicatePhone =
    Boolean(normalizePhone(phone)) &&
    courseEnrollments.some((e) => normalizePhone(e.phone) === normalizePhone(phone));

  const canEnroll =
    course.status === 'Registration Open' ||
    course.status === 'Upcoming' ||
    course.status === 'Ongoing';

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!studentName.trim() || !studentId.trim()) {
      setError('Full name and Student ID are required.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid university or personal email address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid phone number (e.g., +2519...).');
      return;
    }

    const result = await enrollInCourse({
      courseId: course.id,
      studentName,
      studentId,
      email,
      phone,
      department,
      academicYear,
      experienceLevel,
      motivation,
    });

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setReceipt(result.enrollment);
    setStudentName('');
    setStudentId('');
    setEmail('');
    setPhone('');
    setMotivation('');
  };

  return (
    <div className="bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B8BFF] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Courses &amp; Training
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          {/* Course Details */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={course.status} />
              <span className="rounded-full bg-[#0B1F3B] px-3 py-0.5 text-xs font-semibold text-white">
                {course.category}
              </span>
              <span className="rounded-full bg-[#F6F8FB] px-3 py-0.5 text-xs font-semibold text-[#0B1F3B]">
                {course.level}
              </span>
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold text-[#0B1F3B] sm:text-4xl">
              {course.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#5B6B7F]">
              {course.shortDescription}
            </p>

            <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-[#0B1F3B]">
              <MediaImage
                src={course.image}
                alt={course.title}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>

            <div className="mt-8 grid gap-4 rounded-2xl border border-neutral-200 bg-[#F6F8FB] p-5 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 text-sm">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                <div>
                  <p className="text-xs font-semibold text-[#5B6B7F]">Duration</p>
                  <p className="font-bold text-[#0B1F3B]">{course.duration}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                <div>
                  <p className="text-xs font-semibold text-[#5B6B7F]">Schedule / Start</p>
                  <p className="font-bold text-[#0B1F3B]">
                    {course.schedule} ({course.startDate})
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                <div>
                  <p className="text-xs font-semibold text-[#5B6B7F]">Location</p>
                  <p className="font-bold text-[#0B1F3B]">{course.deliveryLocation}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-sm">
                <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                <div>
                  <p className="text-xs font-semibold text-[#5B6B7F]">Capacity</p>
                  <p className="font-bold text-[#0B1F3B]">
                    {courseEnrollments.length} / {course.capacity} Enrolled
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-[#0B1F3B]">Course Overview</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5B6B7F]">{course.overview}</p>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#0B1F3B]">Learning Objectives</h2>
                <ul className="mt-3 space-y-2 text-sm text-[#5B6B7F]">
                  {course.learningObjectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h2 className="text-xl font-bold text-[#0B1F3B]">Topics Covered</h2>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {course.topicsCovered.map((topic, idx) => (
                    <div
                      key={topic}
                      className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm font-medium text-[#0B1F3B]"
                    >
                      <span className="mr-2 font-bold text-[#3B8BFF]">0{idx + 1}.</span>
                      {topic}
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-[#0B1F3B] p-6 text-white">
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <GraduationCap className="h-5 w-5 text-[#3B8BFF]" />
                  Instructor &amp; Facilitation
                </h2>
                <p className="mt-2 text-base font-bold text-[#3B8BFF]">{course.instructorName}</p>
                <p className="text-xs text-neutral-400">{course.instructorRole}</p>
                <p className="mt-2 text-sm text-slate-300">{course.instructorBio}</p>
                <p className="mt-3 border-t border-neutral-800 pt-3 text-xs text-neutral-400">
                  <strong>Eligibility:</strong> {course.eligibility} •{' '}
                  <strong>Deadline:</strong> {course.registrationDeadline}
                </p>
              </div>
            </div>
          </div>

          {/* Enrollment Sidebar */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
              <h2 className="text-xl font-extrabold text-[#0B1F3B]">Enroll in This Course</h2>
              <p className="mt-1 text-sm text-[#5B6B7F]">
                Submit your details below to register. Each Student ID, email address, and phone
                number can register once per course.
              </p>

              {receipt ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    <h3 className="font-bold">Registration Recorded!</h3>
                  </div>
                  <p className="mt-2 text-sm text-emerald-900">
                    Reference Number: <strong>{receipt.referenceNumber}</strong>
                  </p>
                  <p className="mt-1 text-xs text-emerald-800">
                    Status: <strong>{receipt.status}</strong> • Student ID: {receipt.studentId}
                  </p>
                  <button
                    type="button"
                    onClick={() => setReceipt(null)}
                    className="mt-4 rounded-lg bg-[#0B1F3B] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Register Another Student
                  </button>
                </div>
              ) : !canEnroll ? (
                <div className="mt-5 rounded-xl border border-neutral-200 bg-[#F6F8FB] p-5 text-sm text-[#5B6B7F]">
                  Enrollment is currently unavailable because this course status is{' '}
                  <strong className="text-[#0B1F3B]">{course.status}</strong>. Check back when the
                  Skill Development Team opens registration.
                </div>
              ) : (
                <form onSubmit={handleEnroll} className="mt-5 space-y-4">
                  {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                      {error}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3B]">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g., Abdi Hassan"
                      className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1F3B]">
                        Student ID *
                      </label>
                      <input
                        type="text"
                        required
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="e.g., TEXA/0001/26"
                        className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
                          isDuplicateId
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-neutral-300 focus:border-[#3B8BFF]'
                        }`}
                      />
                      {isDuplicateId && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">
                          Already registered in this course.
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1F3B]">
                        Academic Year *
                      </label>
                      <select
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value as AcademicYear)}
                        className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                      >
                        {ACADEMIC_YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1F3B]">Email *</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="student@jju.edu.et"
                        className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
                          isDuplicateEmail
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-neutral-300 focus:border-[#3B8BFF]'
                        }`}
                      />
                      {isDuplicateEmail && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">
                          This email is already enrolled in this course.
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1F3B]">Phone *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+2519..."
                        className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${
                          isDuplicatePhone
                            ? 'border-red-400 focus:border-red-500'
                            : 'border-neutral-300 focus:border-[#3B8BFF]'
                        }`}
                      />
                      {isDuplicatePhone && (
                        <p className="mt-1 text-[11px] font-medium text-red-600">
                          This phone number is already enrolled in this course.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1F3B]">
                        Department *
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                      >
                        {ALL_DEPARTMENTS.map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#0B1F3B]">
                        Experience Level
                      </label>
                      <select
                        value={experienceLevel}
                        onChange={(e) => setExperienceLevel(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                      >
                        <option value="Beginner">Beginner</option>
                        <option value="Intermediate">Intermediate</option>
                        <option value="Advanced">Advanced</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#0B1F3B]">
                      Learning Goal (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={motivation}
                      onChange={(e) => setMotivation(e.target.value)}
                      placeholder="What do you hope to build or learn?"
                      className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#3B8BFF] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#2F74DB]"
                  >
                    Submit Course Registration
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
