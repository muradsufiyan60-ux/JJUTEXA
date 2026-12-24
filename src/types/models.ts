export type AcademicYear =
  | '1st Year'
  | '2nd Year'
  | '3rd Year'
  | '4th Year'
  | '5th Year'
  | 'Graduate / MSc';

export type ApplicationStatus = 'Pending' | 'Approved' | 'Rejected';
export type MembershipTier = 'General Member' | 'Active Member';

export interface SocialLinks {
  telegram: string;
  youtube: string;
  tiktok: string;
  linkedin: string;
  facebook: string;
  github: string;
}

export interface WebsiteSettings {
  associationName: string;
  abbreviation: string;
  slogan: string;
  logoUrl: string;
  heroBadge: string;
  heroHeading: string;
  heroSubtext: string;
  aboutOverview: string;
  mission: string;
  vision: string;
  visionStatus: 'draft' | 'approved';
  contactEmail: string;
  contactEmailPlaceholder: string;
  phone: string;
  location: string;
  officeHours: string;
  socialLinks: SocialLinks;
  footerDescription: string;
  copyrightText: string;
  updatedAt: string;
}

export interface MembershipApplication {
  id: string;
  referenceNumber: string;
  fullName: string;
  studentId: string;
  /** Permanent JJUTEXA membership ID, assigned once on approval (`TEXA/0001/26`). */
  membershipId?: string;
  gender?: 'Male' | 'Female' | 'Prefer not to say' | '';
  universityEmail: string;
  phone: string;
  college: string;
  department: string;
  academicYear: AcademicYear;
  technicalSkills: string[];
  technologyInterests: string[];
  previousExperience: string;
  motivation: string;
  contribution: string;
  agreedToRules: boolean;
  status: ApplicationStatus;
  membershipTier: MembershipTier;
  adminNotes: string;
  submittedAt: string;
  reviewedAt?: string;
  isDemoRecord?: boolean;
}

export type LeadershipGroup = 'Executive Committee' | 'Working Team Heads';
export type ConfirmationStatus = 'Confirmed' | 'Pending Confirmation' | 'To Be Appointed';

export interface LeadershipSocialLinks {
  linkedin?: string;
  telegram?: string;
  facebook?: string;
  github?: string;
  other?: string;
}

export interface LeadershipMember {
  id: string;
  fullName: string;
  position: string;
  group: LeadershipGroup;
  photoUrl: string;
  bio: string;
  duties: string[];
  department: string;
  academicYear: string;
  skills: string[];
  confirmationStatus: ConfirmationStatus;
  isPublished?: boolean;
  socialLinks: LeadershipSocialLinks;
  displayOrder: number;
}

export type NewsCategory =
  | 'Announcements'
  | 'Achievements'
  | 'Hackathons'
  | 'Competitions'
  | 'Workshops'
  | 'Events'
  | 'Technology News'
  | 'Club Activities';

export interface NewsArticle {
  id: string;
  slug: string;
  title: string;
  featuredImage: string;
  additionalImages: string[];
  videoUrl?: string;
  description: string;
  content: string;
  category: NewsCategory;
  author: string;
  publishedDate: string;
  status: 'Published' | 'Draft';
  isFeatured: boolean;
  isOfficialAchievement?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type CourseCategory =
  | 'Full-Stack Web Development'
  | 'AI Automation'
  | 'Frontend Development'
  | 'Backend Development'
  | 'Mobile Application Development'
  | 'Artificial Intelligence and Machine Learning'
  | 'Cybersecurity and Ethical Hacking'
  | 'UI/UX Design'
  | 'Python Programming'
  | 'JavaScript Programming'
  | 'Database Management'
  | 'Networking'
  | 'Git and GitHub';

export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
export type CourseStatus = 'Upcoming' | 'Registration Open' | 'Ongoing' | 'Completed' | 'Coming Soon';

export interface Course {
  id: string;
  title: string;
  category: CourseCategory;
  image: string;
  shortDescription: string;
  overview: string;
  learningObjectives: string[];
  topicsCovered: string[];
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
  isPublished?: boolean;
  capacity: number;
  isDemoCourse?: boolean;
}

export type EnrollmentStatus = 'Enrolled' | 'Waitlisted' | 'Completed' | 'Cancelled';

export interface CourseEnrollment {
  id: string;
  referenceNumber: string;
  courseId: string;
  courseTitle: string;
  studentName: string;
  studentId: string;
  email: string;
  phone: string;
  department: string;
  academicYear: AcademicYear;
  experienceLevel: string;
  motivation: string;
  status: EnrollmentStatus;
  enrolledAt: string;
}

export type EventCategory =
  | 'Hackathons'
  | 'Workshops'
  | 'Seminars'
  | 'Competitions'
  | 'Training'
  | 'Club Meetings'
  | 'Technology Exhibitions'
  | 'Community Projects';

export interface ClubEvent {
  id: string;
  title: string;
  category: EventCategory;
  description: string;
  image: string;
  date: string;
  time: string;
  location: string;
  organizer: string;
  registrationStatus: 'Open' | 'Closed' | 'Invite Only' | 'Completed';
  capacity: number;
  eventStatus: 'Published' | 'Draft';
  timelineStatus: 'Upcoming' | 'Ongoing' | 'Completed';
}

export interface EventRegistration {
  id: string;
  referenceNumber: string;
  eventId: string;
  eventTitle: string;
  studentName: string;
  studentId: string;
  email: string;
  phone: string;
  department: string;
  academicYear: AcademicYear;
  notes: string;
  status: 'Confirmed' | 'Attended' | 'Cancelled';
  registeredAt: string;
}

export type ProjectCategory =
  | 'Web Development'
  | 'Mobile Development'
  | 'Artificial Intelligence'
  | 'Robotics'
  | 'Networking'
  | 'Software Engineering'
  | 'Community Solutions';

export type ProjectStatus = 'Idea' | 'In Progress' | 'Prototype' | 'Completed';

export interface Project {
  id: string;
  title: string;
  description: string;
  image: string;
  category: ProjectCategory;
  teamMembers: string[];
  technologies: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  status: ProjectStatus;
  featured?: boolean;
  isDemoProject?: boolean;
}

export type GalleryCategory =
  | 'Hackathons'
  | 'Competitions'
  | 'Workshops'
  | 'Training'
  | 'Events'
  | 'Leadership'
  | 'Club Activities'
  | 'Projects';

export interface GalleryItem {
  id: string;
  title: string;
  description: string;
  category: GalleryCategory;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl?: string;
  date: string;
  isAuthentic?: boolean;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'Unread' | 'Read' | 'Resolved';
  submittedAt: string;
}

export interface AdminSession {
  isAuthenticated: boolean;
  username: string;
  displayName: string;
  role: string;
  /** True until the administrator replaces the bootstrap password. */
  mustChangePassword?: boolean;
  loggedInAt: string;
}

export type StudentGender = 'Male' | 'Female' | 'Prefer not to say';

/**
 * A student's permanent digital membership credential.
 * Exactly one card exists per normalized student ID (enforced by the service layer).
 */
export interface StudentIdCard {
  /** Stable internal card id. */
  id: string;
  /** Credential number printed on the card — canonical `TEXA/0001/26` form. */
  cardNumber: string;
  /** Permanent JJUTEXA membership ID printed on the card (`TEXA/0001/26`). */
  membershipId?: string;
  /** Student ID exactly as the student typed it (display value). */
  studentId: string;
  /** Uppercased, whitespace-free student ID used as the unique key. */
  studentIdKey: string;
  fullName: string;
  gender: StudentGender;
  department: string;
  course: string;
  /** International format, e.g. +251911000001. */
  phone: string;
  /** Media reference (IndexedDB or public URL) for the profile photo. */
  photoUrl: string;
  /** Text encoded inside the QR code. */
  qrPayload: string;
  /** Rendered QR image as a data URL so it survives reloads and exports. */
  qrImage: string;
  status: 'Active' | 'Suspended';
  issuedAt: string;
  updatedAt: string;
}

export interface StudentSession {
  isAuthenticated: boolean;
  /** Normalized internal key the session belongs to. */
  studentIdKey: string;
  /** Permanent JJUTEXA Student ID (`TEXA/0001/26`). */
  studentId?: string;
  issuedAt: string;
  expiresAt: string;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  message?: string;
}
