import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const membershipApplications = pgTable(
  'membership_applications',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    fullName: text('full_name').notNull(),
    studentId: text('student_id').notNull(),
    studentIdKey: text('student_id_key').notNull().unique(),
    /**
     * Permanent JJUTEXA membership credential (e.g. `TEXA/0001/26`).
     * Allocated once on approval and never reassigned. Null until approval.
     */
    membershipId: text('membership_id').unique(),
    gender: text('gender').notNull().default(''),
    universityEmail: text('university_email').notNull().default(''),
    phone: text('phone').notNull().default(''),
    college: text('college').notNull().default(''),
    department: text('department').notNull().default(''),
    academicYear: text('academic_year').notNull(),
    passwordHash: text('password_hash').notNull().default(''),
    passwordUpdatedAt: timestamp('password_updated_at', { withTimezone: true }),
    technicalSkills: jsonb('technical_skills').$type<string[]>().notNull().default([]),
    technologyInterests: jsonb('technology_interests').$type<string[]>().notNull().default([]),
    previousExperience: text('previous_experience').notNull().default(''),
    motivation: text('motivation').notNull().default(''),
    contribution: text('contribution').notNull().default(''),
    agreedToRules: boolean('agreed_to_rules').notNull().default(true),
    status: text('status').notNull().default('Pending'),
    membershipTier: text('membership_tier').notNull().default('General Member'),
    adminNotes: text('admin_notes').notNull().default(''),
    submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull().defaultNow(),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    isDemoRecord: boolean('is_demo_record').notNull().default(false),
  },
  (table) => [index('membership_applications_status_idx').on(table.status)]
);

export const studentCards = pgTable('student_cards', {
  id: text('id').primaryKey(),
  /** Canonical credential number printed on the card (`TEXA/####/YY`). */
  cardNumber: text('card_number').notNull().unique(),
  /** Permanent JJUTEXA membership credential (same value as `cardNumber`). */
  membershipId: text('membership_id').unique(),
  studentId: text('student_id').notNull(),
  studentIdKey: text('student_id_key').notNull().unique(),
  fullName: text('full_name').notNull(),
  gender: text('gender').notNull(),
  department: text('department').notNull(),
  course: text('course').notNull(),
  phone: text('phone').notNull(),
  photoUrl: text('photo_url').notNull(),
  qrPayload: text('qr_payload').notNull(),
  qrImage: text('qr_image').notNull(),
  status: text('status').notNull().default('Active'),
  issuedAt: timestamp('issued_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const studentSessions = pgTable(
  'student_sessions',
  {
    id: text('id').primaryKey(),
    tokenHash: text('token_hash').notNull().unique(),
    studentIdKey: text('student_id_key').notNull(),
    issuedAt: timestamp('issued_at', { withTimezone: true }).notNull().defaultNow(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    revokedAt: timestamp('revoked_at', { withTimezone: true }),
  },
  (table) => [index('student_sessions_student_idx').on(table.studentIdKey)]
);

export const adminSessions = pgTable('admin_sessions', {
  id: text('id').primaryKey(),
  tokenHash: text('token_hash').notNull().unique(),
  identifier: text('identifier').notNull(),
  displayName: text('display_name').notNull(),
  role: text('role').notNull(),
  issuedAt: timestamp('issued_at', { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true }),
});

/**
 * Database-backed administrator accounts.
 *
 * Passwords are stored only as bcrypt hashes. The initial account is
 * bootstrapped from server-side environment variables and must change its
 * password on first login before any administrative API is available.
 */
export const adminAccounts = pgTable(
  'admin_accounts',
  {
    id: text('id').primaryKey(),
    /** Normalized lowercase email; the unique login identifier. */
    email: text('email').notNull().unique(),
    displayName: text('display_name').notNull(),
    role: text('role').notNull().default('admin'),
    passwordHash: text('password_hash').notNull(),
    mustChangePassword: boolean('must_change_password').notNull().default(true),
    isActive: boolean('is_active').notNull().default(true),
    passwordUpdatedAt: timestamp('password_updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('admin_accounts_role_idx').on(table.role)]
);

export const loginAttempts = pgTable('login_attempts', {
  studentIdKey: text('student_id_key').primaryKey(),
  fails: integer('fails').notNull().default(0),
  lockedUntil: timestamp('locked_until', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Per-year monotonic counter backing membership ID allocation.
 * Each calendar year has its own row so the numeric part resets every year.
 */
export const membershipIdCounters = pgTable('membership_id_counters', {
  year: integer('year').primaryKey(),
  lastValue: integer('last_value').notNull().default(0),
});

/**
 * Member profile photos stored in the database (base64-encoded) instead of
 * the local disk, so uploads survive serverless deployments such as Vercel
 * where the filesystem is read-only and ephemeral.
 */
export const memberPhotos = pgTable('member_photos', {
  id: text('id').primaryKey(),
  mimeType: text('mime_type').notNull(),
  dataBase64: text('data_base64').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Server-persisted public website content.
 *
 * These tables replace the previous browser-only localStorage store so that
 * administrator edits, media URLs, course enrollments, event registrations and
 * contact messages are shared across devices and survive deployments.
 */
export const siteSettings = pgTable('site_settings', {
  id: text('id').primaryKey(),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const leadershipMembers = pgTable(
  'leadership_members',
  {
    id: text('id').primaryKey(),
    sortOrder: integer('sort_order').notNull().default(0),
    displayOrder: integer('display_order').notNull().default(0),
    isPublished: boolean('is_published').notNull().default(true),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('leadership_members_order_idx').on(table.displayOrder, table.sortOrder)]
);

export const newsArticles = pgTable(
  'news_articles',
  {
    id: text('id').primaryKey(),
    slug: text('slug').notNull(),
    status: text('status').notNull().default('Draft'),
    publishedDate: text('published_date').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('news_articles_status_idx').on(table.status)]
);

export const courses = pgTable(
  'courses',
  {
    id: text('id').primaryKey(),
    sortOrder: integer('sort_order').notNull().default(0),
    isPublished: boolean('is_published').notNull().default(true),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('courses_published_idx').on(table.isPublished)]
);

export const courseEnrollments = pgTable(
  'course_enrollments',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    courseId: text('course_id').notNull(),
    status: text('status').notNull().default('Enrolled'),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    enrolledAt: timestamp('enrolled_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('course_enrollments_course_idx').on(table.courseId)]
);

export const clubEvents = pgTable(
  'club_events',
  {
    id: text('id').primaryKey(),
    sortOrder: integer('sort_order').notNull().default(0),
    eventStatus: text('event_status').notNull().default('Published'),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('club_events_status_idx').on(table.eventStatus)]
);

export const eventRegistrations = pgTable(
  'event_registrations',
  {
    id: text('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    eventId: text('event_id').notNull(),
    status: text('status').notNull().default('Confirmed'),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    registeredAt: timestamp('registered_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('event_registrations_event_idx').on(table.eventId)]
);

export const projects = pgTable('projects', {
  id: text('id').primaryKey(),
  sortOrder: integer('sort_order').notNull().default(0),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const galleryItems = pgTable('gallery_items', {
  id: text('id').primaryKey(),
  sortOrder: integer('sort_order').notNull().default(0),
  payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const contactMessages = pgTable(
  'contact_messages',
  {
    id: text('id').primaryKey(),
    status: text('status').notNull().default('Unread'),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('contact_messages_status_idx').on(table.status)]
);

export type MembershipApplicationRow = typeof membershipApplications.$inferSelect;
export type StudentCardRow = typeof studentCards.$inferSelect;
export type AdminAccountRow = typeof adminAccounts.$inferSelect;
