import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  IdCard,
  KeyRound,
  Plus,
  Search,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { Modal } from '../../components/common/Modal';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAppData } from '../../contexts/AppDataContext';
import {
  INTEREST_SUGGESTIONS,
  JJU_COLLEGES_AND_DEPARTMENTS,
  MEMBERSHIP_GUIDE,
  RULES_AND_REGULATIONS,
  SKILL_SUGGESTIONS,
} from '../../data/proposalContent';
import type { AcademicYear, MembershipApplication } from '../../types';
import { formatDateTime } from '../../utils/date';
import {
  getPasswordValidationError,
  isValidEmail,
  isValidPhone,
} from '../../utils/validation';

const ACADEMIC_YEARS: AcademicYear[] = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Graduate / MSc',
];

const COLLEGES = Object.keys(JJU_COLLEGES_AND_DEPARTMENTS);

export const MembershipPage: React.FC = () => {
  const { submitApplication, lookupApplication, studentSession } = useAppData();

  const [activeTab, setActiveTab] = useState<'apply' | 'status' | 'guide'>('apply');
  const [rulesModalOpen, setRulesModalOpen] = useState(false);

  // Registration Form State
  const [fullName, setFullName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Prefer not to say' | ''>('');
  const [universityEmail, setUniversityEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState(COLLEGES[0]);
  const [department, setDepartment] = useState(JJU_COLLEGES_AND_DEPARTMENTS[COLLEGES[0]][0]);
  const [customDepartment, setCustomDepartment] = useState('');
  const [academicYear, setAcademicYear] = useState<AcademicYear>('2nd Year');
  const [technicalSkills, setTechnicalSkills] = useState<string[]>([]);
  const [customSkill, setCustomSkill] = useState('');
  const [technologyInterests, setTechnologyInterests] = useState<string[]>([]);
  const [customInterest, setCustomInterest] = useState('');
  const [previousExperience, setPreviousExperience] = useState('');
  const [motivation, setMotivation] = useState('');
  const [contribution, setContribution] = useState('');
  const [agreedToRules, setAgreedToRules] = useState(false);

  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<MembershipApplication | null>(null);

  // Status Check State
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupSearched, setLookupSearched] = useState(false);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<MembershipApplication | null>(null);

  const availableDepartments = useMemo(
    () => JJU_COLLEGES_AND_DEPARTMENTS[college] ?? ['Other / Interdisciplinary'],
    [college]
  );

  const handleCollegeChange = (nextCollege: string) => {
    setCollege(nextCollege);
    const deps = JJU_COLLEGES_AND_DEPARTMENTS[nextCollege] ?? ['Other / Interdisciplinary'];
    setDepartment(deps[0]);
  };

  const toggleItem = (list: string[], setList: (next: string[]) => void, value: string) => {
    if (list.includes(value)) {
      setList(list.filter((item) => item !== value));
    } else {
      setList([...list, value]);
    }
  };

  const addCustomTag = (
    rawValue: string,
    setRaw: (v: string) => void,
    list: string[],
    setList: (next: string[]) => void
  ) => {
    const clean = rawValue.trim();
    if (!clean) return;
    if (!list.includes(clean)) {
      setList([...list, clean]);
    }
    setRaw('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const finalDepartment =
      department === 'Other / Interdisciplinary' && customDepartment.trim()
        ? customDepartment.trim()
        : department;

    if (fullName.trim().length < 3) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!studentId.trim()) {
      setFormError('Student ID is required.');
      return;
    }
    if (!isValidEmail(universityEmail)) {
      setFormError('Please enter a valid university email address.');
      return;
    }
    const passwordError = getPasswordValidationError(password, universityEmail);
    if (passwordError) {
      setFormError(passwordError);
      return;
    }
    if (password !== confirmPassword) {
      setFormError('The two passwords do not match.');
      return;
    }
    if (!isValidPhone(phone)) {
      setFormError('Please enter a valid phone number (e.g., +2519...).');
      return;
    }
    if (!finalDepartment.trim()) {
      setFormError('Please select or specify your department.');
      return;
    }
    if (technicalSkills.length === 0) {
      setFormError('Please select or add at least one technical skill (or "Beginner / Learning").');
      return;
    }
    if (technologyInterests.length === 0) {
      setFormError('Please select or add at least one technology interest.');
      return;
    }
    if (motivation.trim().length < 15) {
      setFormError('Please explain briefly why you want to join JJUTEXA (at least 15 characters).');
      return;
    }
    if (contribution.trim().length < 10) {
      setFormError('Please describe what contribution you can make to JJUTEXA.');
      return;
    }
    if (!agreedToRules) {
      setFormError('You must confirm agreement to follow JJUTEXA rules and regulations.');
      return;
    }

    setSubmitting(true);
    const res = await submitApplication({
      fullName,
      studentId,
      gender,
      universityEmail,
      password,
      phone,
      college,
      department: finalDepartment,
      academicYear,
      technicalSkills,
      technologyInterests,
      previousExperience,
      motivation,
      contribution,
      agreedToRules,
    });
    setSubmitting(false);

    if (!res.ok) {
      setFormError(res.error);
      return;
    }

    setSubmittedApp(res.application);
    setFullName('');
    setStudentId('');
    setGender('');
    setUniversityEmail('');
    setPassword('');
    setConfirmPassword('');
    setPhone('');
    setTechnicalSkills([]);
    setTechnologyInterests([]);
    setPreviousExperience('');
    setMotivation('');
    setContribution('');
    setAgreedToRules(false);
    setCustomDepartment('');
  };

  const handleStatusSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupSearched(true);
    setLookupLoading(true);
    try {
      setLookupResult(await lookupApplication(lookupQuery));
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="bg-white overflow-x-hidden">
      <section className="relative overflow-hidden bg-[#08172C] py-16 text-white sm:py-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_75%_20%,rgba(59,139,255,0.26),transparent_60%)]" />
        <div className="bg-tech-grid absolute inset-0 opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#3B8BFF]/30 bg-[#3B8BFF]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-[#8BC2FF]">
            Join the Community
          </span>
          <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight sm:text-5xl">
            JJUTEXA Student Membership
          </h1>
          <p className="mt-4 max-w-3xl text-base text-slate-300">
            Open to undergraduate and graduate students in the Institute of Technology and interested
            students across Jigjiga University colleges.
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {/* Interactive Tabs */}
          <div className="mb-8 flex flex-wrap gap-2 border-b border-neutral-200 pb-4">
            <button
              type="button"
              onClick={() => setActiveTab('apply')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === 'apply'
                  ? 'bg-[#3B8BFF] text-white'
                  : 'bg-[#F6F8FB] text-[#0B1F3B] hover:bg-neutral-200'
              }`}
            >
              <UserPlus className="h-4 w-4" />
              Apply for Membership
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('status')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === 'status'
                  ? 'bg-[#3B8BFF] text-white'
                  : 'bg-[#F6F8FB] text-[#0B1F3B] hover:bg-neutral-200'
              }`}
            >
              <ClipboardCheck className="h-4 w-4" />
              Check Application Status
            </button>
            <Link
              to="/get-your-id"
              className="group inline-flex items-center gap-2 rounded-xl border border-[#3B8BFF]/30 bg-[#EEF5FF] px-4 py-2.5 text-sm font-bold text-[#1E5AA8] transition hover:border-[#3B8BFF] hover:bg-[#3B8BFF] hover:text-white"
            >
              <IdCard className="h-4 w-4" />
              Get Your ID
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${
                activeTab === 'guide'
                  ? 'bg-[#3B8BFF] text-white'
                  : 'bg-[#F6F8FB] text-[#0B1F3B] hover:bg-neutral-200'
              }`}
            >
              <FileText className="h-4 w-4" />
              Eligibility &amp; Rules
            </button>
          </div>

          {/* TAB 1: APPLICATION FORM */}
          {activeTab === 'apply' && (
            <div>
              {submittedApp ? (
                <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 shadow-card">
                  <div className="flex items-center gap-3 text-emerald-800">
                    <CheckCircle2 className="h-8 w-8 shrink-0" />
                    <div>
                      <h2 className="text-2xl font-extrabold">Membership Application Submitted!</h2>
                      <p className="text-sm text-emerald-700">
                        Your application has been submitted with Pending status and is awaiting
                        Executive Committee review.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 rounded-2xl border border-emerald-200 bg-white p-5 sm:grid-cols-3">
                    <div>
                      <p className="text-xs font-semibold text-[#5B6B7F]">Reference Number</p>
                      <p className="mt-1 font-display text-lg font-extrabold text-[#3B8BFF]">
                        {submittedApp.referenceNumber}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#5B6B7F]">Student ID</p>
                      <p className="mt-1 font-bold text-[#0B1F3B]">{submittedApp.studentId}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#5B6B7F]">Current Status</p>
                      <div className="mt-1">
                        <StatusBadge status={submittedApp.status} />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setLookupQuery(submittedApp.referenceNumber);
                        setLookupResult(submittedApp);
                        setLookupSearched(true);
                        setActiveTab('status');
                      }}
                      className="rounded-xl bg-[#0B1F3B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B8BFF]"
                    >
                      Verify Status Now
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmittedApp(null)}
                      className="rounded-xl border border-neutral-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0B1F3B] hover:bg-[#F6F8FB]"
                    >
                      Submit Another Application
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-6 rounded-3xl border border-neutral-200 bg-white p-6 shadow-card sm:p-8"
                >
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#0B1F3B]">
                      Student Membership Application Form
                    </h2>
                    <p className="mt-1 text-sm text-[#5B6B7F]">
                      Applications are reviewed by the Executive Committee. Duplicate applications
                      for the same Student ID are automatically blocked.
                    </p>
                  </div>

                  {formError && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* Personal & Academic Info */}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        1. Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your full name"
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        2. Student ID *
                      </label>
                      <input
                        type="text"
                        required
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        placeholder="e.g., JJU/0452/16"
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        3. Gender <span className="font-normal text-[#5B6B7F]">(Optional)</span>
                      </label>
                      <select
                        value={gender}
                        onChange={(e) =>
                          setGender(e.target.value as 'Male' | 'Female' | 'Prefer not to say' | '')
                        }
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none"
                      >
                        <option value="">Prefer not to specify</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Prefer not to say">Prefer not to say</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        4. University Email *
                      </label>
                      <input
                        type="email"
                        required
                        value={universityEmail}
                        onChange={(e) => setUniversityEmail(e.target.value)}
                        placeholder="your.name@jju.edu.et"
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        5. Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+251 9..."
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        6. College / Institute *
                      </label>
                      <select
                        value={college}
                        onChange={(e) => handleCollegeChange(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none"
                      >
                        {COLLEGES.map((col) => (
                          <option key={col} value={col}>
                            {col}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        7. Department *
                      </label>
                      <select
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none"
                      >
                        {availableDepartments.map((dep) => (
                          <option key={dep} value={dep}>
                            {dep}
                          </option>
                        ))}
                      </select>
                      {department === 'Other / Interdisciplinary' && (
                        <input
                          type="text"
                          value={customDepartment}
                          onChange={(e) => setCustomDepartment(e.target.value)}
                          placeholder="Specify your department"
                          className="mt-2 w-full rounded-xl border border-neutral-300 px-3.5 py-2 text-sm focus:border-[#3B8BFF] focus:outline-none"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        8. Academic Year *
                      </label>
                      <select
                        value={academicYear}
                        onChange={(e) => setAcademicYear(e.target.value as AcademicYear)}
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none"
                      >
                        {ACADEMIC_YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Student login password */}
                  <div className="rounded-2xl border border-[#3B8BFF]/20 bg-[#EEF5FF]/60 p-4">
                    <div className="flex items-start gap-2.5">
                      <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#3B8BFF] shadow-sm">
                        <KeyRound className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#0B1F3B]">
                          Create your Student Login password *
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#51657B]">
                          You will use your university email and this password to log in to your
                          Student Dashboard once your application is approved. Use at least 8
                          characters with letters and numbers.
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="application-password"
                          className="block text-xs font-semibold text-[#0B1F3B]"
                        >
                          Password *
                        </label>
                        <input
                          id="application-password"
                          type="password"
                          required
                          minLength={8}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="At least 8 characters"
                          autoComplete="new-password"
                          className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="application-confirm-password"
                          className="block text-xs font-semibold text-[#0B1F3B]"
                        >
                          Confirm password *
                        </label>
                        <input
                          id="application-confirm-password"
                          type="password"
                          required
                          minLength={8}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Repeat your password"
                          autoComplete="new-password"
                          className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 9. Technical Skills */}
                  <div className="border-t border-neutral-100 pt-5">
                    <label className="block text-sm font-semibold text-[#0B1F3B]">
                      9. Technical Skills *{' '}
                      <span className="text-xs font-normal text-[#5B6B7F]">
                        (Select existing or add your own)
                      </span>
                    </label>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {['Beginner / Eager to Learn', ...SKILL_SUGGESTIONS].map((skill) => {
                        const active = technicalSkills.includes(skill);
                        return (
                          <button
                            key={skill}
                            type="button"
                            onClick={() =>
                              toggleItem(technicalSkills, setTechnicalSkills, skill)
                            }
                            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                              active
                                ? 'border-[#3B8BFF] bg-[#3B8BFF] text-white'
                                : 'border-neutral-200 bg-[#F6F8FB] text-[#0B1F3B] hover:border-[#3B8BFF]'
                            }`}
                          >
                            {skill}
                          </button>
                        );
                      })}
                      {technicalSkills
                        .filter(
                          (s) =>
                            s !== 'Beginner / Eager to Learn' && !SKILL_SUGGESTIONS.includes(s)
                        )
                        .map((custom) => (
                          <button
                            key={custom}
                            type="button"
                            onClick={() =>
                              toggleItem(technicalSkills, setTechnicalSkills, custom)
                            }
                            className="rounded-lg border border-[#3B8BFF] bg-[#3B8BFF] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            {custom} ×
                          </button>
                        ))}
                    </div>
                    <div className="mt-2.5 flex max-w-sm gap-2">
                      <input
                        type="text"
                        value={customSkill}
                        onChange={(e) => setCustomSkill(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCustomTag(
                              customSkill,
                              setCustomSkill,
                              technicalSkills,
                              setTechnicalSkills
                            );
                          }
                        }}
                        placeholder="Add another skill..."
                        className="w-full rounded-lg border border-neutral-300 px-3 py-1.5 text-xs focus:border-[#3B8BFF] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          addCustomTag(
                            customSkill,
                            setCustomSkill,
                            technicalSkills,
                            setTechnicalSkills
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F3B] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>
                  </div>

                  {/* 10. Technology Interests */}
                  <div className="border-t border-neutral-100 pt-5">
                    <label className="block text-sm font-semibold text-[#0B1F3B]">
                      10. Technology Interests *
                    </label>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {INTEREST_SUGGESTIONS.map((interest) => {
                        const active = technologyInterests.includes(interest);
                        return (
                          <button
                            key={interest}
                            type="button"
                            onClick={() =>
                              toggleItem(technologyInterests, setTechnologyInterests, interest)
                            }
                            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                              active
                                ? 'border-[#0B1F3B] bg-[#0B1F3B] text-white'
                                : 'border-neutral-200 bg-[#F6F8FB] text-[#0B1F3B] hover:border-[#0B1F3B]'
                            }`}
                          >
                            {interest}
                          </button>
                        );
                      })}
                      {technologyInterests
                        .filter((i) => !INTEREST_SUGGESTIONS.includes(i))
                        .map((custom) => (
                          <button
                            key={custom}
                            type="button"
                            onClick={() =>
                              toggleItem(technologyInterests, setTechnologyInterests, custom)
                            }
                            className="rounded-lg border border-[#0B1F3B] bg-[#0B1F3B] px-3 py-1.5 text-xs font-semibold text-white"
                          >
                            {custom} ×
                          </button>
                        ))}
                    </div>
                    <div className="mt-2.5 flex max-w-sm gap-2">
                      <input
                        type="text"
                        value={customInterest}
                        onChange={(e) => setCustomInterest(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addCustomTag(
                              customInterest,
                              setCustomInterest,
                              technologyInterests,
                              setTechnologyInterests
                            );
                          }
                        }}
                        placeholder="Add another interest..."
                        className="w-full rounded-lg border border-neutral-300 px-3 py-1.5 text-xs focus:border-[#3B8BFF] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          addCustomTag(
                            customInterest,
                            setCustomInterest,
                            technologyInterests,
                            setTechnologyInterests
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F3B] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Add
                      </button>
                    </div>
                  </div>

                  {/* Narrative Fields */}
                  <div className="space-y-4 border-t border-neutral-100 pt-5">
                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        11. Previous Experience{' '}
                        <span className="font-normal text-[#5B6B7F]">(Projects, clubs, coursework)</span>
                      </label>
                      <textarea
                        rows={3}
                        value={previousExperience}
                        onChange={(e) => setPreviousExperience(e.target.value)}
                        placeholder="Share any prior coding, hardware, design, or volunteer experiences (optional for beginners)..."
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        12. Why do you want to join JJUTEXA? *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={motivation}
                        onChange={(e) => setMotivation(e.target.value)}
                        placeholder="Explain your goals and what motivates you to join..."
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#0B1F3B]">
                        13. What contribution can you make? *
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={contribution}
                        onChange={(e) => setContribution(e.target.value)}
                        placeholder="How would you support JJUTEXA projects, events, workshops, or outreach?"
                        className="mt-1.5 w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                      />
                    </div>
                  </div>

                  {/* 14. Rules Agreement */}
                  <div className="rounded-2xl border border-neutral-200 bg-[#F6F8FB] p-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={agreedToRules}
                        onChange={(e) => setAgreedToRules(e.target.checked)}
                        className="mt-1 h-4 w-4 rounded border-neutral-300 accent-[#3B8BFF]"
                      />
                      <span className="text-sm leading-relaxed text-[#0B1F3B]">
                        14. I have read and agree to follow JJUTEXA&apos;s{' '}
                        <button
                          type="button"
                          onClick={() => setRulesModalOpen(true)}
                          className="font-bold text-[#3B8BFF] underline"
                        >
                          Rules, Code of Conduct, and Participation Expectations
                        </button>
                        , including regular meeting attendance and participating in at least one
                        initiative per semester. *
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#3B8BFF] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#2F74DB] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    <UserPlus className="h-4 w-4" />
                    {submitting ? 'Submitting Application…' : 'Submit Membership Application'}
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: STATUS CHECKER */}
          {activeTab === 'status' && (
            <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-card sm:p-8">
              <h2 className="text-2xl font-extrabold text-[#0B1F3B]">
                Check Application Status
              </h2>
              <p className="mt-1 text-sm text-[#5B6B7F]">
                Enter your Student ID (e.g., <code className="text-[#3B8BFF]">JJU/0101/16</code>) or
                Application Reference Number (<code className="text-[#3B8BFF]">JJUTEXA-2026-...</code>).
              </p>

              <form onSubmit={handleStatusSearch} className="mt-5 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6B7F]" />
                  <input
                    type="text"
                    required
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    placeholder="Enter Student ID or Reference Number..."
                    className="w-full rounded-xl border border-neutral-300 py-2.5 pl-10 pr-4 text-sm focus:border-[#3B8BFF] focus:outline-none focus:ring-2 focus:ring-[#3B8BFF]/20"
                  />
                </div>
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="rounded-xl bg-[#0B1F3B] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#3B8BFF] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {lookupLoading ? 'Checking…' : 'Check Status'}
                </button>
              </form>

              {lookupSearched && (
                <div className="mt-6">
                  {!lookupResult ? (
                    <div className="rounded-xl border border-neutral-200 bg-[#F6F8FB] p-5 text-sm text-[#5B6B7F]">
                      No membership application matched <strong>&ldquo;{lookupQuery}&rdquo;</strong>.
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-neutral-200 bg-[#F6F8FB]/60 p-6">
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-200 pb-4">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-[#3B8BFF]">
                            {lookupResult.referenceNumber}
                          </span>
                          <h3 className="mt-1 text-xl font-extrabold text-[#0B1F3B]">
                            {lookupResult.fullName}
                          </h3>
                          <p className="text-sm text-[#5B6B7F]">
                            {lookupResult.studentId} • {lookupResult.department} (
                            {lookupResult.academicYear})
                          </p>
                        </div>
                        <div className="flex flex-col items-end gap-1.5">
                          <StatusBadge status={lookupResult.status} />
                          {lookupResult.status === 'Approved' && (
                            <StatusBadge status={lookupResult.membershipTier} />
                          )}
                        </div>
                      </div>

                      <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-xs font-semibold text-[#5B6B7F]">Submitted At</dt>
                          <dd className="mt-0.5 font-medium text-[#0B1F3B]">
                            {formatDateTime(lookupResult.submittedAt)}
                          </dd>
                        </div>
                        {lookupResult.reviewedAt && (
                          <div>
                            <dt className="text-xs font-semibold text-[#5B6B7F]">Last Reviewed</dt>
                            <dd className="mt-0.5 font-medium text-[#0B1F3B]">
                              {formatDateTime(lookupResult.reviewedAt)}
                            </dd>
                          </div>
                        )}
                      </dl>

                      {lookupResult.adminNotes && (
                        <div className="mt-4 rounded-xl border border-neutral-200 bg-white p-4 text-sm">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#5B6B7F]">
                            Executive Review Notes
                          </p>
                          <p className="mt-1 text-[#0B1F3B]">{lookupResult.adminNotes}</p>
                        </div>
                      )}

                      {lookupResult.status === 'Approved' && (
                        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#3B8BFF]/25 bg-[#EEF5FF] p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#3B8BFF] shadow-sm">
                              <IdCard className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[#0B1F3B]">
                                Your digital ID card is available
                              </p>
                              <p className="mt-0.5 text-xs text-[#51657B]">
                                Your standard digital ID was issued automatically on approval.
                                Log in with your university email and password to open your Student
                                Dashboard and download it.
                              </p>
                            </div>
                          </div>
                          <Link
                            to={
                              studentSession?.isAuthenticated
                                ? '/student/dashboard'
                                : '/student/login'
                            }
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0B1F3B] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[#132B4D]"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            {studentSession?.isAuthenticated
                              ? 'Open Dashboard'
                              : 'Student Login'}
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      )}

                      {lookupResult.status !== 'Approved' && (
                        <div
                          className={`mt-4 flex items-start gap-2.5 rounded-xl border p-4 text-xs leading-relaxed ${
                            lookupResult.status === 'Pending'
                              ? 'border-amber-200 bg-amber-50 text-amber-900'
                              : 'border-red-200 bg-red-50 text-red-800'
                          }`}
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <p>
                            {lookupResult.status === 'Pending'
                              ? 'Your application is still waiting for admin approval. Get Your ID becomes available automatically as soon as your registration is approved, and your standard digital ID is issued at that moment.'
                              : 'This application was not approved, so a digital ID cannot be issued. Please contact the Executive Committee if you believe this is a mistake.'}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: GUIDE */}
          {activeTab === 'guide' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
                <h2 className="text-xl font-bold text-[#0B1F3B]">Eligibility (Proposal-Based)</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5B6B7F]">
                  {MEMBERSHIP_GUIDE.eligibility}
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
                  <h3 className="text-lg font-bold text-[#0B1F3B]">General Members</h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#5B6B7F]">
                    {MEMBERSHIP_GUIDE.generalMembers.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-[#3B8BFF]/30 bg-[#EEF5FF]/50 p-6 shadow-card">
                  <h3 className="text-lg font-bold text-[#0B1F3B]">Active Members</h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#5B6B7F]">
                    {MEMBERSHIP_GUIDE.activeMembers.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B8BFF]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-card">
                <h3 className="text-lg font-bold text-[#0B1F3B]">Application &amp; Renewal</h3>
                <ul className="mt-3 space-y-2 text-sm text-[#5B6B7F]">
                  {MEMBERSHIP_GUIDE.applicationAndRenewal.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3B8BFF]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      <Modal
        open={rulesModalOpen}
        onClose={() => setRulesModalOpen(false)}
        title="JJUTEXA Rules & Code of Conduct"
        subtitle="Summary extracted from the JJUTEXA establishment proposal"
      >
        <div className="space-y-5 text-sm">
          <div>
            <h4 className="flex items-center gap-2 font-bold text-[#0B1F3B]">
              <ShieldCheck className="h-4 w-4 text-[#3B8BFF]" />
              Code of Conduct
            </h4>
            <ul className="mt-2 space-y-2 text-[#5B6B7F]">
              {RULES_AND_REGULATIONS.codeOfConduct.map((rule) => (
                <li key={rule.title}>
                  <strong className="text-[#0B1F3B]">{rule.title}:</strong> {rule.detail}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-[#0B1F3B]">Event Participation</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[#5B6B7F]">
              {RULES_AND_REGULATIONS.eventParticipation.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-[#0B1F3B]">Conflict Resolution</h4>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-[#5B6B7F]">
              {RULES_AND_REGULATIONS.conflictResolution.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>
        </div>
      </Modal>
    </div>
  );
};
