import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  GraduationCap,
  IdCard,
  Loader2,
  Phone,
  UserRound,
} from 'lucide-react';
import { JJU_COLLEGES_AND_DEPARTMENTS } from '../../data/proposalContent';
import { memberApi } from '../../services/memberService';
import type { StudentGender } from '../../types';
import { formatEthiopianPhone, isValidEthiopianPhone } from '../../utils/validation';
import { MediaImage } from '../common/MediaImage';

export interface ProfileFormValues {
  fullName: string;
  gender: StudentGender | '';
  department: string;
  phone: string;
  course: string;
  photoUrl: string;
}

interface ProfileCompletionFormProps {
  membershipId: string;
  initialValues: ProfileFormValues;
  courseOptions: string[];
  submitting?: boolean;
  error?: string;
  mode?: 'create' | 'edit';
  /** Single-column fields for the narrower edit panel. */
  compact?: boolean;
  onSubmit: (values: ProfileFormValues) => void;
}

const GENDERS: StudentGender[] = ['Male', 'Female', 'Prefer not to say'];

const fieldClass =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0B1F3B] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[#3B8BFF] focus:ring-4 focus:ring-[#3B8BFF]/10';

export const ProfileCompletionForm: React.FC<ProfileCompletionFormProps> = ({
  membershipId,
  initialValues,
  courseOptions,
  submitting = false,
  error,
  mode = 'create',
  compact = false,
  onSubmit,
}) => {
  const [photoUrl, setPhotoUrl] = useState(initialValues.photoUrl);
  const [fullName, setFullName] = useState(initialValues.fullName);
  const [gender, setGender] = useState<StudentGender | ''>(initialValues.gender);
  const [department, setDepartment] = useState(initialValues.department);
  const [phoneNational, setPhoneNational] = useState(
    initialValues.phone.replace(/\D/g, '').replace(/^251/, '')
  );
  const [course, setCourse] = useState(initialValues.course || courseOptions[0] || '');
  const [customCourse, setCustomCourse] = useState('');
  const [useCustomCourse, setUseCustomCourse] = useState(
    Boolean(initialValues.course) && !courseOptions.includes(initialValues.course)
  );
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const departmentGroups = useMemo(
    () =>
      Object.entries(JJU_COLLEGES_AND_DEPARTMENTS).map(([college, departments]) => ({
        college,
        departments,
      })),
    []
  );

  const handlePhoto = async (file?: File) => {
    if (!file) return;
    setPhotoError('');
    if (!file.type.startsWith('image/')) {
      setPhotoError('Please choose an image file (JPG or PNG).');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setPhotoError('That image is larger than 4 MB. Please choose a smaller photo.');
      return;
    }
    setUploading(true);
    try {
      const url = await memberApi.uploadPhoto(file);
      setPhotoUrl(url);
      setErrors((prev) => ({ ...prev, photoUrl: '' }));
    } catch (err) {
      setPhotoError(
        err instanceof Error
          ? err.message
          : 'We could not save that photo. Please try another image.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const finalCourse = useCustomCourse ? customCourse.trim() : course.trim();

    if (!photoUrl) nextErrors.photoUrl = 'A profile photo is required for your ID card.';
    if (fullName.trim().length < 3) nextErrors.fullName = 'Enter your full name as registered.';
    if (!gender) nextErrors.gender = 'Select your gender.';
    if (!department.trim()) nextErrors.department = 'Select your department.';
    if (!isValidEthiopianPhone(`251${phoneNational}`)) {
      nextErrors.phone = 'Enter a valid Ethiopian mobile number (9 digits).';
    }
    if (!finalCourse) nextErrors.course = 'Select or type the course you are taking.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0];
      document.getElementById(`profile-field-${firstKey}`)?.focus();
      return;
    }

    onSubmit({
      fullName: fullName.trim(),
      gender: gender as StudentGender,
      department: department.trim(),
      phone: `+251${phoneNational}`,
      course: finalCourse,
      photoUrl,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#3B8BFF]/15 bg-[#F2F7FF] px-4 py-3">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#0B1F3B]">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#3B8BFF] shadow-sm">
            <IdCard className="h-4 w-4" />
          </span>
          Membership ID
          <span className="rounded-lg bg-white px-2 py-1 font-mono text-[13px] tracking-tight text-[#0B1F3B] shadow-sm">
            {membershipId || 'Generated on approval'}
          </span>
        </div>
        <p className="text-xs font-medium text-[#51657B]">
          Auto-generated — permanent for your account.
        </p>
      </div>

      {/* Photo */}
      <div className="grid gap-5 sm:grid-cols-[auto,1fr] sm:items-center">
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            id="profile-field-photoUrl"
            onClick={() => fileInputRef.current?.click()}
            className={`group relative aspect-[3/4] w-28 overflow-hidden rounded-2xl border-2 border-dashed bg-[#F6F8FB] transition ${
              errors.photoUrl
                ? 'border-red-300'
                : 'border-slate-300 hover:border-[#3B8BFF] hover:bg-[#F2F7FF]'
            }`}
            aria-label="Upload profile photo"
          >
            {photoUrl ? (
              <>
                <MediaImage src={photoUrl} alt="Your profile preview" className="h-full w-full object-cover" />
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-1.5 bg-[#0B1F3B]/80 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white">
                  <Camera className="h-3 w-3" /> Change
                </span>
              </>
            ) : (
              <span className="flex h-full flex-col items-center justify-center gap-2 px-2 text-center text-[#51657B]">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                </span>
                <span className="text-[11px] font-semibold leading-tight">Upload photo</span>
                <span className="text-[10px] leading-tight text-slate-400">JPG or PNG, max 4MB</span>
              </span>
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              void handlePhoto(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          {photoUrl && (
            <button
              type="button"
              onClick={() => setPhotoUrl('')}
              className="text-[11px] font-semibold text-[#51657B] underline-offset-2 hover:text-[#0B1F3B] hover:underline"
            >
              Remove
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <p className="text-sm font-bold text-[#0B1F3B]">Profile photo</p>
          <p className="text-xs leading-relaxed text-[#51657B]">
            A clear, front-facing portrait is required. It appears on your digital ID card and in the
            membership verification QR flow. Use a plain background and good lighting.
          </p>
          {photoError && <p className="text-xs font-semibold text-red-600">{photoError}</p>}
          {errors.photoUrl && (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
              <AlertCircle className="h-3.5 w-3.5" /> {errors.photoUrl}
            </p>
          )}
        </div>
      </div>

      <div className={`grid gap-5 ${compact ? '' : 'sm:grid-cols-2'}`}>
        {/* Full name */}
        <div className={compact ? '' : 'sm:col-span-2'}>
          <label htmlFor="profile-field-fullName" className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#0B1F3B]">
            <UserRound className="h-4 w-4 text-[#3B8BFF]" /> Full name
          </label>
          <input
            id="profile-field-fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={fieldClass}
            placeholder="e.g. Abdi Hassan Farah"
            autoComplete="name"
          />
          {errors.fullName && <p className="mt-1 text-xs font-semibold text-red-600">{errors.fullName}</p>}
        </div>

        {/* Gender */}
        <div>
          <span className="mb-1.5 block text-sm font-bold text-[#0B1F3B]">Gender</span>
          <div
            id="profile-field-gender"
            role="radiogroup"
            aria-label="Gender"
            tabIndex={-1}
            className="grid grid-cols-3 gap-1.5"
          >
            {GENDERS.map((option) => {
              const active = gender === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setGender(option);
                    setErrors((prev) => ({ ...prev, gender: '' }));
                  }}
                  className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-[11px] font-semibold leading-tight transition sm:text-xs ${
                    active
                      ? 'border-[#3B8BFF] bg-[#3B8BFF] text-white shadow-[0_10px_24px_-12px_rgba(59,139,255,0.9)]'
                      : 'border-slate-200 bg-white text-[#51657B] hover:border-[#3B8BFF]/40 hover:text-[#0B1F3B]'
                  }`}
                >
                  {active && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                  {option}
                </button>
              );
            })}
          </div>
          {errors.gender && <p className="mt-1 text-xs font-semibold text-red-600">{errors.gender}</p>}
        </div>

        {/* Department */}
        <div>
          <label htmlFor="profile-field-department" className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#0B1F3B]">
            <GraduationCap className="h-4 w-4 text-[#3B8BFF]" /> Department
          </label>
          <select
            id="profile-field-department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className={fieldClass}
          >
            <option value="">Select your department</option>
            {departmentGroups.map((group) => (
              <optgroup key={group.college} label={group.college}>
                {group.departments.map((dep) => (
                  <option key={dep} value={dep}>
                    {dep}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {errors.department && <p className="mt-1 text-xs font-semibold text-red-600">{errors.department}</p>}
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="profile-field-phone" className="mb-1.5 flex items-center gap-1.5 text-sm font-bold text-[#0B1F3B]">
            <Phone className="h-4 w-4 text-[#3B8BFF]" /> Ethiopian phone number
          </label>
          <div
            className={`flex items-stretch overflow-hidden rounded-xl border bg-white shadow-sm transition focus-within:ring-4 focus-within:ring-[#3B8BFF]/10 ${
              errors.phone ? 'border-red-300' : 'border-slate-200 focus-within:border-[#3B8BFF]'
            }`}
          >
            <span className="flex items-center gap-1.5 border-r border-slate-200 bg-[#F6F8FB] px-3 text-sm font-bold text-[#0B1F3B]">
              <Phone className="h-3.5 w-3.5 text-[#3B8BFF]" />
              +251
            </span>
            <input
              id="profile-field-phone"
              type="tel"
              inputMode="numeric"
              value={phoneNational}
              onChange={(e) => setPhoneNational(e.target.value.replace(/\D/g, '').slice(0, 9))}
              className="w-full px-3.5 py-2.5 text-sm font-medium tracking-wide text-[#0B1F3B] outline-none placeholder:text-slate-400"
              placeholder="91 100 0001"
              autoComplete="tel-national"
            />
          </div>
          <p className="mt-1 text-[11px] text-[#7A8A9C]">
            {phoneNational.length === 9 && isValidEthiopianPhone(`251${phoneNational}`)
              ? `Saved as ${formatEthiopianPhone(`251${phoneNational}`)}`
              : 'Enter the 9 digits after +251.'}
          </p>
          {errors.phone && <p className="mt-1 text-xs font-semibold text-red-600">{errors.phone}</p>}
        </div>

        {/* Course */}
        <div>
          <label htmlFor="profile-field-course" className="mb-1.5 block text-sm font-bold text-[#0B1F3B]">
            Course you are taking
          </label>
          {!useCustomCourse ? (
            <select
              id="profile-field-course"
              value={course}
              onChange={(e) => {
                if (e.target.value === '__custom__') {
                  setUseCustomCourse(true);
                  setCustomCourse('');
                  return;
                }
                setCourse(e.target.value);
              }}
              className={fieldClass}
            >
              <option value="">Select a course</option>
              {courseOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
              <option value="__custom__">Other — type my own</option>
            </select>
          ) : (
            <div className="flex gap-2">
              <input
                id="profile-field-course"
                type="text"
                value={customCourse}
                onChange={(e) => setCustomCourse(e.target.value)}
                className={fieldClass}
                placeholder="Type your course name"
              />
              <button
                type="button"
                onClick={() => {
                  setUseCustomCourse(false);
                  setCustomCourse('');
                }}
                className="shrink-0 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-[#51657B] transition hover:border-slate-300 hover:text-[#0B1F3B]"
              >
                List
              </button>
            </div>
          )}
          {errors.course && <p className="mt-1 text-xs font-semibold text-red-600">{errors.course}</p>}
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || uploading}
        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B1F3B] px-5 py-3.5 text-sm font-bold text-white shadow-[0_16px_34px_-16px_rgba(11,31,59,0.9)] transition-all hover:-translate-y-0.5 hover:bg-[#132B4D] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {mode === 'create' ? 'Generating your ID card…' : 'Updating your card…'}
          </>
        ) : (
          <>
            <IdCard className="h-4 w-4" />
            {mode === 'create' ? 'Generate my digital ID card' : 'Save changes'}
          </>
        )}
      </button>

      <p className="text-center text-[11px] leading-relaxed text-[#7A8A9C]">
        Your details are stored on the JJUTEXA membership server and are used only to produce your
        digital membership credential.
      </p>
    </form>
  );
};
