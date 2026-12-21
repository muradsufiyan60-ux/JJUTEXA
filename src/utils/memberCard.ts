import { normalizeStudentId } from './validation';
import type { StudentGender } from '../types';

/** Course label used on the standard ID issued automatically on approval. */
export const STANDARD_ID_COURSE = 'General Technology Program';

/** Neutral portrait shown until the member uploads their own photo. */
export const STANDARD_ID_PHOTO = '/images/member-avatar-placeholder.svg';

/** Text embedded in a member's QR code. */
export function buildQrPayload(input: {
  studentId: string;
  gender: StudentGender;
  course: string;
  membershipId?: string;
}): string {
  return [
    'JJUTEXA Member',
    ...(input.membershipId ? [`Membership ID: ${input.membershipId}`] : []),
    `Gender: ${input.gender}`,
    `Course: ${input.course}`,
    `ID: ${normalizeStudentId(input.studentId)}`,
  ].join('\n');
}
