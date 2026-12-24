import crypto from 'node:crypto';
import { asc, desc, eq, sql } from 'drizzle-orm';
import { db } from '../db/client.js';
import {
  clubEvents,
  contactMessages,
  courseEnrollments,
  courses,
  eventRegistrations,
  galleryItems,
  leadershipMembers,
  newsArticles,
  projects,
  siteSettings,
} from '../db/schema.js';
import {
  SEED_CONTACT_MESSAGES,
  SEED_COURSES,
  SEED_ENROLLMENTS,
  SEED_EVENTS,
  SEED_EVENT_REGISTRATIONS,
  SEED_GALLERY,
  SEED_LEADERSHIP,
  SEED_NEWS,
  SEED_PROJECTS,
  SEED_SETTINGS,
} from '../../src/data/seedData.js';
import type {
  ClubEvent,
  ContactMessage,
  Course,
  CourseEnrollment,
  EventRegistration,
  GalleryItem,
  LeadershipMember,
  NewsArticle,
  Project,
  WebsiteSettings,
} from '../../src/types/models.js';
import { generateReferenceNumber, slugify } from '../../src/utils/id.js';
import {
  isValidEmail,
  isValidPhone,
  normalizeEmail,
  normalizePhone,
  normalizeStudentId,
} from '../../src/utils/validation.js';

export const CONTENT_COLLECTIONS = [
  'leadership',
  'news',
  'courses',
  'events',
  'projects',
  'gallery',
] as const;

export type ContentCollection = (typeof CONTENT_COLLECTIONS)[number];

export const ACADEMIC_YEARS = [
  '1st Year',
  '2nd Year',
  '3rd Year',
  '4th Year',
  '5th Year',
  'Graduate / MSc',
  'Graduate',
];

const SETTINGS_ID = 'default';
const CONTENT_SEED_LOCK_ID = 728394652;

export class ContentError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 422) {
    super(message);
    this.name = 'ContentError';
    this.statusCode = statusCode;
  }
}

type Payload = Record<string, unknown>;

function iso(value: Date | string | null | undefined): string {
  if (!value) return new Date().toISOString();
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function asPayload(value: unknown): Payload {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? ({ ...(value as Payload) } as Payload)
    : {};
}

function withId(payload: Payload, id: string): Payload {
  return { ...payload, id };
}

function isCollection(value: string): value is ContentCollection {
  return (CONTENT_COLLECTIONS as readonly string[]).includes(value);
}

export function assertCollection(value: string): ContentCollection {
  if (!isCollection(value)) {
    throw new ContentError('Unknown content collection.', 404);
  }
  return value;
}

function normalizeSettings(raw: unknown): WebsiteSettings {
  const payload = asPayload(raw);
  const social = asPayload(payload.socialLinks);
  return {
    ...SEED_SETTINGS,
    ...(payload as Partial<WebsiteSettings>),
    socialLinks: {
      ...SEED_SETTINGS.socialLinks,
      ...(social as Partial<WebsiteSettings['socialLinks']>),
    },
    updatedAt:
      typeof payload.updatedAt === 'string' ? payload.updatedAt : SEED_SETTINGS.updatedAt,
  };
}

function newId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

/**
 * Seeds default public website content once for brand-new databases. Runs
 * under a transaction-scoped advisory lock so concurrent serverless cold
 * starts cannot insert duplicates.
 */
export async function ensureContentSeeded(): Promise<boolean> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${CONTENT_SEED_LOCK_ID})`);
    const [existing] = await tx
      .select({ id: siteSettings.id })
      .from(siteSettings)
      .where(eq(siteSettings.id, SETTINGS_ID))
      .limit(1);
    if (existing) return false;

    const now = new Date();
    await tx.insert(siteSettings).values({
      id: SETTINGS_ID,
      payload: SEED_SETTINGS as unknown as Payload,
      updatedAt: now,
    });

    await tx
      .insert(leadershipMembers)
      .values(
        SEED_LEADERSHIP.map((member, index) => ({
          id: member.id,
          sortOrder: index,
          displayOrder: Number.isFinite(member.displayOrder) ? member.displayOrder : index,
          isPublished: member.isPublished !== false,
          payload: member as unknown as Payload,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing();

    await tx
      .insert(newsArticles)
      .values(
        SEED_NEWS.map((article, index) => ({
          id: article.id,
          slug: article.slug || slugify(article.title) || article.id,
          status: article.status,
          publishedDate: article.publishedDate || '',
          sortOrder: index,
          payload: article as unknown as Payload,
          createdAt: new Date(article.createdAt || now),
          updatedAt: new Date(article.updatedAt || now),
        }))
      )
      .onConflictDoNothing();

    await tx
      .insert(courses)
      .values(
        SEED_COURSES.map((course, index) => ({
          id: course.id,
          sortOrder: index,
          isPublished: course.isPublished !== false,
          payload: course as unknown as Payload,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing();

    await tx
      .insert(clubEvents)
      .values(
        SEED_EVENTS.map((event, index) => ({
          id: event.id,
          sortOrder: index,
          eventStatus: event.eventStatus,
          payload: event as unknown as Payload,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing();

    await tx
      .insert(projects)
      .values(
        SEED_PROJECTS.map((project, index) => ({
          id: project.id,
          sortOrder: index,
          payload: project as unknown as Payload,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing();

    await tx
      .insert(galleryItems)
      .values(
        SEED_GALLERY.map((item, index) => ({
          id: item.id,
          sortOrder: index,
          payload: item as unknown as Payload,
          updatedAt: now,
        }))
      )
      .onConflictDoNothing();

    await tx
      .insert(courseEnrollments)
      .values(
        SEED_ENROLLMENTS.map((enrollment) => ({
          id: enrollment.id,
          referenceNumber: enrollment.referenceNumber,
          courseId: enrollment.courseId,
          status: enrollment.status,
          payload: enrollment as unknown as Payload,
          enrolledAt: new Date(enrollment.enrolledAt),
        }))
      )
      .onConflictDoNothing();

    await tx
      .insert(eventRegistrations)
      .values(
        SEED_EVENT_REGISTRATIONS.map((registration) => ({
          id: registration.id,
          referenceNumber: registration.referenceNumber,
          eventId: registration.eventId,
          status: registration.status,
          payload: registration as unknown as Payload,
          registeredAt: new Date(registration.registeredAt),
        }))
      )
      .onConflictDoNothing();

    await tx
      .insert(contactMessages)
      .values(
        SEED_CONTACT_MESSAGES.map((message) => ({
          id: message.id,
          status: message.status,
          payload: message as unknown as Payload,
          submittedAt: new Date(message.submittedAt),
        }))
      )
      .onConflictDoNothing();

    return true;
  });
}

export async function getSettings(): Promise<WebsiteSettings> {
  const [row] = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.id, SETTINGS_ID))
    .limit(1);
  if (!row) return normalizeSettings(SEED_SETTINGS);
  return normalizeSettings(row.payload);
}

async function readPublicCollections() {
  const [leadershipRows, newsRows, courseRows, eventRows, projectRows, galleryRows] =
    await Promise.all([
      db
        .select()
        .from(leadershipMembers)
        .orderBy(asc(leadershipMembers.displayOrder), asc(leadershipMembers.sortOrder)),
      db.select().from(newsArticles).orderBy(asc(newsArticles.sortOrder)),
      db.select().from(courses).orderBy(asc(courses.sortOrder)),
      db.select().from(clubEvents).orderBy(asc(clubEvents.sortOrder)),
      db.select().from(projects).orderBy(asc(projects.sortOrder)),
      db.select().from(galleryItems).orderBy(asc(galleryItems.sortOrder)),
    ]);

  const leadership = leadershipRows
    .filter((row) => row.isPublished)
    .map((row) => withId(row.payload, row.id) as unknown as LeadershipMember);

  const news = newsRows
    .filter((row) => row.status === 'Published')
    .map((row) => withId(row.payload, row.id) as unknown as NewsArticle);

  const coursesList = courseRows
    .filter((row) => row.isPublished)
    .map((row) => withId(row.payload, row.id) as unknown as Course);

  const events = eventRows
    .filter((row) => row.eventStatus === 'Published')
    .map((row) => withId(row.payload, row.id) as unknown as ClubEvent);

  const projectsList = projectRows.map(
    (row) => withId(row.payload, row.id) as unknown as Project
  );
  const gallery = galleryRows.map(
    (row) => withId(row.payload, row.id) as unknown as GalleryItem
  );

  return { leadership, news, courses: coursesList, events, projects: projectsList, gallery };
}

async function readCounts() {
  const [enrollmentRows, registrationRows] = await Promise.all([
    db
      .select({ courseId: courseEnrollments.courseId, status: courseEnrollments.status })
      .from(courseEnrollments),
    db
      .select({ eventId: eventRegistrations.eventId, status: eventRegistrations.status })
      .from(eventRegistrations),
  ]);
  const courseCounts: Record<string, number> = {};
  for (const row of enrollmentRows) {
    if (row.status === 'Cancelled') continue;
    courseCounts[row.courseId] = (courseCounts[row.courseId] ?? 0) + 1;
  }
  const eventCounts: Record<string, number> = {};
  for (const row of registrationRows) {
    if (row.status === 'Cancelled') continue;
    eventCounts[row.eventId] = (eventCounts[row.eventId] ?? 0) + 1;
  }
  return { courseCounts, eventCounts };
}

async function readEnrollmentRecords() {
  const rows = await db
    .select()
    .from(courseEnrollments)
    .orderBy(desc(courseEnrollments.enrolledAt));
  return rows.map(
    (row) => withId(row.payload, row.id) as unknown as CourseEnrollment
  );
}

async function readEventRegistrationRecords() {
  const rows = await db
    .select()
    .from(eventRegistrations)
    .orderBy(desc(eventRegistrations.registeredAt));
  return rows.map(
    (row) => withId(row.payload, row.id) as unknown as EventRegistration
  );
}

async function readContactMessageRecords() {
  const rows = await db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.submittedAt));
  return rows.map(
    (row) => withId(row.payload, row.id) as unknown as ContactMessage
  );
}

/**
 * Public website payload. This deployment intentionally exposes the current
 * enrollment/registration records so existing public status-check forms can
 * look them up, while unpublished/draft content is still hidden.
 */
export async function getPublicContent() {
  const [settings, collections, enrollments, registrations, messages, counts] =
    await Promise.all([
      getSettings(),
      readPublicCollections(),
      readEnrollmentRecords(),
      readEventRegistrationRecords(),
      readContactMessageRecords(),
      readCounts(),
    ]);
  return {
    settings,
    ...collections,
    enrollments,
    eventRegistrations: registrations,
    contactMessages: messages,
    ...counts,
  };
}

/** Administrator payload: all content including drafts and private records. */
export async function getAdminContent() {
  const [
    settings,
    leadershipRows,
    newsRows,
    courseRows,
    eventRows,
    projectRows,
    galleryRows,
    enrollmentRows,
    registrationRows,
    messageRows,
    counts,
  ] = await Promise.all([
    getSettings(),
    db
      .select()
      .from(leadershipMembers)
      .orderBy(asc(leadershipMembers.displayOrder), asc(leadershipMembers.sortOrder)),
    db.select().from(newsArticles).orderBy(asc(newsArticles.sortOrder)),
    db.select().from(courses).orderBy(asc(courses.sortOrder)),
    db.select().from(clubEvents).orderBy(asc(clubEvents.sortOrder)),
    db.select().from(projects).orderBy(asc(projects.sortOrder)),
    db.select().from(galleryItems).orderBy(asc(galleryItems.sortOrder)),
    db.select().from(courseEnrollments).orderBy(desc(courseEnrollments.enrolledAt)),
    db.select().from(eventRegistrations).orderBy(desc(eventRegistrations.registeredAt)),
    db.select().from(contactMessages).orderBy(desc(contactMessages.submittedAt)),
    readCounts(),
  ]);

  return {
    settings,
    leadership: leadershipRows.map(
      (row) => withId(row.payload, row.id) as unknown as LeadershipMember
    ),
    news: newsRows.map((row) => withId(row.payload, row.id) as unknown as NewsArticle),
    courses: courseRows.map((row) => withId(row.payload, row.id) as unknown as Course),
    events: eventRows.map((row) => withId(row.payload, row.id) as unknown as ClubEvent),
    projects: projectRows.map((row) => withId(row.payload, row.id) as unknown as Project),
    gallery: galleryRows.map((row) => withId(row.payload, row.id) as unknown as GalleryItem),
    enrollments: enrollmentRows.map(
      (row) => withId(row.payload, row.id) as unknown as CourseEnrollment
    ),
    eventRegistrations: registrationRows.map(
      (row) => withId(row.payload, row.id) as unknown as EventRegistration
    ),
    contactMessages: messageRows.map(
      (row) => withId(row.payload, row.id) as unknown as ContactMessage
    ),
    ...counts,
  };
}

export async function saveSettings(body: unknown): Promise<WebsiteSettings> {
  const incoming = asPayload(body);
  delete incoming.id;
  const current = await getSettings();
  const merged = normalizeSettings({
    ...current,
    ...incoming,
    socialLinks: {
      ...current.socialLinks,
      ...asPayload(incoming.socialLinks),
    },
    updatedAt: new Date().toISOString(),
  });
  await db
    .insert(siteSettings)
    .values({
      id: SETTINGS_ID,
      payload: merged as unknown as Payload,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: siteSettings.id,
      set: { payload: merged as unknown as Payload, updatedAt: new Date() },
    });
  return merged;
}

async function nextSortOrder(
  rows: Array<{ sortOrder: number }>
): Promise<number> {
  if (rows.length === 0) return 0;
  return Math.min(...rows.map((row) => row.sortOrder)) - 1;
}

function validateCollectionPayload(
  collection: ContentCollection,
  incoming: Payload
): Payload {
  const payload = { ...incoming };
  if (collection === 'news') {
    if (typeof payload.title !== 'string' || payload.title.trim().length < 3) {
      throw new ContentError('Enter a news article title.');
    }
    if (typeof payload.status !== 'string' || !['Published', 'Draft'].includes(payload.status)) {
      throw new ContentError('Choose a valid publication status.');
    }
  }
  if (collection === 'leadership') {
    if (typeof payload.fullName !== 'string' || payload.fullName.trim().length < 2) {
      throw new ContentError('Enter the leader’s full name.');
    }
    if (typeof payload.position !== 'string' || payload.position.trim().length < 2) {
      throw new ContentError('Enter the leader’s position.');
    }
  }
  if (collection === 'courses') {
    if (typeof payload.title !== 'string' || payload.title.trim().length < 3) {
      throw new ContentError('Enter a course title.');
    }
  }
  if (collection === 'events') {
    if (typeof payload.title !== 'string' || payload.title.trim().length < 3) {
      throw new ContentError('Enter an event title.');
    }
    if (typeof payload.eventStatus !== 'string' || !['Published', 'Draft'].includes(payload.eventStatus)) {
      throw new ContentError('Choose a valid event publication status.');
    }
  }
  if (collection === 'projects') {
    if (typeof payload.title !== 'string' || payload.title.trim().length < 3) {
      throw new ContentError('Enter a project title.');
    }
  }
  if (collection === 'gallery') {
    if (typeof payload.title !== 'string' || payload.title.trim().length < 2) {
      throw new ContentError('Enter a gallery title.');
    }
  }
  return payload;
}

export async function createContentItem(
  collection: ContentCollection,
  body: unknown
): Promise<unknown> {
  const incoming = asPayload(body);
  delete incoming.id;
  const payload = validateCollectionPayload(collection, incoming);
  const now = new Date();

  switch (collection) {
    case 'leadership': {
      const rows = await db
        .select({ sortOrder: leadershipMembers.sortOrder })
        .from(leadershipMembers);
      const id = newId('lead');
      const displayOrder =
        typeof payload.displayOrder === 'number'
          ? payload.displayOrder
          : rows.length + 1;
      const item = { ...payload, id, displayOrder, isPublished: payload.isPublished !== false };
      await db.insert(leadershipMembers).values({
        id,
        sortOrder: await nextSortOrder(rows),
        displayOrder,
        isPublished: item.isPublished,
        payload: item as Payload,
        updatedAt: now,
      });
      return item;
    }
    case 'news': {
      const rows = await db.select({ sortOrder: newsArticles.sortOrder }).from(newsArticles);
      const id = newId('news');
      const item: Payload = {
        ...payload,
        id,
        slug:
          typeof payload.slug === 'string' && payload.slug.trim()
            ? slugify(payload.slug)
            : slugify(String(payload.title)) || id,
        createdAt: iso(payload.createdAt as string | Date | undefined),
        updatedAt: now.toISOString(),
      };
      await db.insert(newsArticles).values({
        id,
        slug: String(item.slug),
        status: String(item.status),
        publishedDate: String(item.publishedDate ?? ''),
        sortOrder: await nextSortOrder(rows),
        payload: item,
        createdAt: new Date((item.createdAt as string | Date | undefined) ?? now),
        updatedAt: now,
      });
      return item;
    }
    case 'courses': {
      const rows = await db.select({ sortOrder: courses.sortOrder }).from(courses);
      const id = newId('course');
      const item = { ...payload, id, isPublished: payload.isPublished !== false };
      await db.insert(courses).values({
        id,
        sortOrder: await nextSortOrder(rows),
        isPublished: item.isPublished,
        payload: item as Payload,
        updatedAt: now,
      });
      return item;
    }
    case 'events': {
      const rows = await db.select({ sortOrder: clubEvents.sortOrder }).from(clubEvents);
      const id = newId('evt');
      const item = { ...payload, id };
      await db.insert(clubEvents).values({
        id,
        sortOrder: await nextSortOrder(rows),
        eventStatus: String((item as { eventStatus?: unknown }).eventStatus ?? ''),
        payload: item,
        updatedAt: now,
      });
      return item;
    }
    case 'projects': {
      const rows = await db.select({ sortOrder: projects.sortOrder }).from(projects);
      const id = newId('proj');
      const item = { ...payload, id };
      await db.insert(projects).values({
        id,
        sortOrder: await nextSortOrder(rows),
        payload: item,
        updatedAt: now,
      });
      return item;
    }
    case 'gallery': {
      const rows = await db.select({ sortOrder: galleryItems.sortOrder }).from(galleryItems);
      const id = newId('gal');
      const item = { ...payload, id };
      await db.insert(galleryItems).values({
        id,
        sortOrder: await nextSortOrder(rows),
        payload: item,
        updatedAt: now,
      });
      return item;
    }
  }
}

export async function updateContentItem(
  collection: ContentCollection,
  id: string,
  body: unknown
): Promise<unknown> {
  const incoming = asPayload(body);
  delete incoming.id;
  const now = new Date();

  switch (collection) {
    case 'leadership': {
      const [existing] = await db
        .select()
        .from(leadershipMembers)
        .where(eq(leadershipMembers.id, id))
        .limit(1);
      if (!existing) throw new ContentError('Leadership profile not found.', 404);
      const payload = validateCollectionPayload(collection, {
        ...asPayload(existing.payload),
        ...incoming,
      });
      const item = {
        ...payload,
        id,
        displayOrder:
          typeof payload.displayOrder === 'number' ? payload.displayOrder : existing.displayOrder,
        isPublished: payload.isPublished !== false,
      };
      await db
        .update(leadershipMembers)
        .set({
          displayOrder: Number(item.displayOrder) || 0,
          isPublished: Boolean(item.isPublished),
          payload: item as Payload,
          updatedAt: now,
        })
        .where(eq(leadershipMembers.id, id));
      return item;
    }
    case 'news': {
      const [existing] = await db
        .select()
        .from(newsArticles)
        .where(eq(newsArticles.id, id))
        .limit(1);
      if (!existing) throw new ContentError('News article not found.', 404);
      const previous = asPayload(existing.payload);
      const payload = validateCollectionPayload(collection, { ...previous, ...incoming });
      const item: Payload = {
        ...payload,
        id,
        slug: slugify(String(payload.title)) || existing.slug || id,
        createdAt: previous.createdAt ?? existing.createdAt.toISOString(),
        updatedAt: now.toISOString(),
      };
      await db
        .update(newsArticles)
        .set({
          slug: String(item.slug),
          status: String(item.status),
          publishedDate: String(item.publishedDate ?? ''),
          payload: item,
          updatedAt: now,
        })
        .where(eq(newsArticles.id, id));
      return item;
    }
    case 'courses': {
      const [existing] = await db
        .select()
        .from(courses)
        .where(eq(courses.id, id))
        .limit(1);
      if (!existing) throw new ContentError('Course not found.', 404);
      const payload = validateCollectionPayload(collection, {
        ...asPayload(existing.payload),
        ...incoming,
      });
      const item = { ...payload, id, isPublished: payload.isPublished !== false };
      await db
        .update(courses)
        .set({
          isPublished: Boolean(item.isPublished),
          payload: item as Payload,
          updatedAt: now,
        })
        .where(eq(courses.id, id));
      return item;
    }
    case 'events': {
      const [existing] = await db
        .select()
        .from(clubEvents)
        .where(eq(clubEvents.id, id))
        .limit(1);
      if (!existing) throw new ContentError('Event not found.', 404);
      const payload = validateCollectionPayload(collection, {
        ...asPayload(existing.payload),
        ...incoming,
      });
      const item = { ...payload, id };
      await db
        .update(clubEvents)
        .set({
          eventStatus: String((item as { eventStatus?: unknown }).eventStatus ?? ''),
          payload: item as Payload,
          updatedAt: now,
        })
        .where(eq(clubEvents.id, id));
      return item;
    }
    case 'projects': {
      const [existing] = await db
        .select()
        .from(projects)
        .where(eq(projects.id, id))
        .limit(1);
      if (!existing) throw new ContentError('Project not found.', 404);
      const payload = validateCollectionPayload(collection, {
        ...asPayload(existing.payload),
        ...incoming,
      });
      const item = { ...payload, id };
      await db
        .update(projects)
        .set({ payload: item as Payload, updatedAt: now })
        .where(eq(projects.id, id));
      return item;
    }
    case 'gallery': {
      const [existing] = await db
        .select()
        .from(galleryItems)
        .where(eq(galleryItems.id, id))
        .limit(1);
      if (!existing) throw new ContentError('Gallery item not found.', 404);
      const payload = validateCollectionPayload(collection, {
        ...asPayload(existing.payload),
        ...incoming,
      });
      const item = { ...payload, id };
      await db
        .update(galleryItems)
        .set({ payload: item as Payload, updatedAt: now })
        .where(eq(galleryItems.id, id));
      return item;
    }
  }
}

export async function deleteContentItem(
  collection: ContentCollection,
  id: string
): Promise<void> {
  switch (collection) {
    case 'leadership': {
      const deleted = await db
        .delete(leadershipMembers)
        .where(eq(leadershipMembers.id, id))
        .returning({ id: leadershipMembers.id });
      if (deleted.length === 0) throw new ContentError('Leadership profile not found.', 404);
      return;
    }
    case 'news': {
      const deleted = await db
        .delete(newsArticles)
        .where(eq(newsArticles.id, id))
        .returning({ id: newsArticles.id });
      if (deleted.length === 0) throw new ContentError('News article not found.', 404);
      return;
    }
    case 'courses': {
      const deleted = await db
        .delete(courses)
        .where(eq(courses.id, id))
        .returning({ id: courses.id });
      if (deleted.length === 0) throw new ContentError('Course not found.', 404);
      return;
    }
    case 'events': {
      const deleted = await db
        .delete(clubEvents)
        .where(eq(clubEvents.id, id))
        .returning({ id: clubEvents.id });
      if (deleted.length === 0) throw new ContentError('Event not found.', 404);
      return;
    }
    case 'projects': {
      const deleted = await db
        .delete(projects)
        .where(eq(projects.id, id))
        .returning({ id: projects.id });
      if (deleted.length === 0) throw new ContentError('Project not found.', 404);
      return;
    }
    case 'gallery': {
      const deleted = await db
        .delete(galleryItems)
        .where(eq(galleryItems.id, id))
        .returning({ id: galleryItems.id });
      if (deleted.length === 0) throw new ContentError('Gallery item not found.', 404);
      return;
    }
  }
}

async function uniqueReference(prefix: string, table: 'enrollments' | 'registrations') {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidate = generateReferenceNumber(prefix);
    const existing =
      table === 'enrollments'
        ? await db
            .select({ id: courseEnrollments.id })
            .from(courseEnrollments)
            .where(eq(courseEnrollments.referenceNumber, candidate))
            .limit(1)
        : await db
            .select({ id: eventRegistrations.id })
            .from(eventRegistrations)
            .where(eq(eventRegistrations.referenceNumber, candidate))
            .limit(1);
    if (existing.length === 0) return candidate;
  }
  return `${prefix}-${Date.now()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
}

function safeEnrollment(item: CourseEnrollment): Partial<CourseEnrollment> {
  return {
    id: item.id,
    referenceNumber: item.referenceNumber,
    courseId: item.courseId,
    courseTitle: item.courseTitle,
    studentName: item.studentName,
    studentId: item.studentId,
    status: item.status,
    enrolledAt: item.enrolledAt,
  };
}

function safeRegistration(item: EventRegistration): Partial<EventRegistration> {
  return {
    id: item.id,
    referenceNumber: item.referenceNumber,
    eventId: item.eventId,
    eventTitle: item.eventTitle,
    studentName: item.studentName,
    studentId: item.studentId,
    status: item.status,
    registeredAt: item.registeredAt,
  };
}

export async function lookupEnrollments(query: string) {
  const qId = normalizeStudentId(query);
  const qEmail = normalizeEmail(query);
  const qRef = query.trim().toUpperCase();
  if (!qId && !qEmail && !qRef) return [];
  const rows = await db.select().from(courseEnrollments);
  return rows
    .map((row) => withId(row.payload, row.id) as unknown as CourseEnrollment)
    .filter(
      (item) =>
        normalizeStudentId(item.studentId || '') === qId ||
        normalizeEmail(item.email || '') === qEmail ||
        item.referenceNumber.trim().toUpperCase() === qRef
    )
    .slice(0, 20)
    .map(safeEnrollment);
}

export async function lookupEventRegistrations(query: string) {
  const qId = normalizeStudentId(query);
  const qRef = query.trim().toUpperCase();
  if (!qId && !qRef) return [];
  const rows = await db.select().from(eventRegistrations);
  return rows
    .map((row) => withId(row.payload, row.id) as unknown as EventRegistration)
    .filter(
      (item) =>
        normalizeStudentId(item.studentId || '') === qId ||
        item.referenceNumber.trim().toUpperCase() === qRef
    )
    .slice(0, 20)
    .map(safeRegistration);
}

export async function createCourseEnrollment(body: unknown): Promise<CourseEnrollment> {
  const input = asPayload(body);
  const courseId = typeof input.courseId === 'string' ? input.courseId.trim() : '';
  const studentName =
    typeof input.studentName === 'string' ? input.studentName.trim() : '';
  const studentId = typeof input.studentId === 'string' ? input.studentId.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
  const department =
    typeof input.department === 'string' ? input.department.trim() : '';
  const academicYear =
    typeof input.academicYear === 'string' ? input.academicYear.trim() : '';
  const experienceLevel =
    typeof input.experienceLevel === 'string' ? input.experienceLevel.trim() : 'Beginner';
  const motivation = typeof input.motivation === 'string' ? input.motivation.trim() : '';

  if (!studentName || !studentId) {
    throw new ContentError('Full name and Student ID are required.');
  }
  if (!isValidEmail(email)) {
    throw new ContentError('Please enter a valid university or personal email address.');
  }
  if (!isValidPhone(phone)) {
    throw new ContentError('Please enter a valid phone number (e.g., +2519...).');
  }
  if (!department) {
    throw new ContentError('Please select your department.');
  }
  if (!ACADEMIC_YEARS.includes(academicYear)) {
    throw new ContentError('Please select your academic year.');
  }

  const [courseRow] = await db
    .select()
    .from(courses)
    .where(eq(courses.id, courseId))
    .limit(1);
  if (!courseRow || !courseRow.isPublished) {
    throw new ContentError('The selected course is not available for registration.', 404);
  }
  const course = withId(courseRow.payload, courseRow.id) as unknown as Course;
  if (!['Registration Open', 'Upcoming', 'Ongoing'].includes(course.status)) {
    throw new ContentError('Registration is not open for this course.', 422);
  }

  const existingRows = await db
    .select()
    .from(courseEnrollments)
    .where(eq(courseEnrollments.courseId, courseId));
  const active = existingRows
    .map((row) => withId(row.payload, row.id) as unknown as CourseEnrollment)
    .filter((item) => item.status !== 'Cancelled');

  const studentIdKey = normalizeStudentId(studentId);
  const emailKey = normalizeEmail(email);
  const phoneKey = normalizePhone(phone);
  if (active.some((item) => normalizeStudentId(item.studentId || '') === studentIdKey)) {
    throw new ContentError(
      `Student ID "${studentId}" is already registered for this course.`,
      409
    );
  }
  if (active.some((item) => normalizeEmail(item.email || '') === emailKey)) {
    throw new ContentError('That email address is already registered for this course.', 409);
  }
  if (active.some((item) => normalizePhone(item.phone || '') === phoneKey)) {
    throw new ContentError('That phone number is already registered for this course.', 409);
  }

  const status: CourseEnrollment['status'] =
    active.length >= Number(course.capacity || 0) && Number(course.capacity || 0) > 0
      ? 'Waitlisted'
      : 'Enrolled';
  const id = newId('enr');
  const referenceNumber = await uniqueReference('ENR', 'enrollments');
  const now = new Date();
  const enrollment: CourseEnrollment = {
    id,
    referenceNumber,
    courseId,
    courseTitle: course.title,
    studentName,
    studentId,
    email,
    phone,
    department,
    academicYear: academicYear as CourseEnrollment['academicYear'],
    experienceLevel,
    motivation,
    status,
    enrolledAt: now.toISOString(),
  };

  await db.insert(courseEnrollments).values({
    id,
    referenceNumber,
    courseId,
    status,
    payload: enrollment as unknown as Payload,
    enrolledAt: now,
  });
  return enrollment;
}

export async function createEventRegistration(body: unknown): Promise<EventRegistration> {
  const input = asPayload(body);
  const eventId = typeof input.eventId === 'string' ? input.eventId.trim() : '';
  const studentName =
    typeof input.studentName === 'string' ? input.studentName.trim() : '';
  const studentId = typeof input.studentId === 'string' ? input.studentId.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const phone = typeof input.phone === 'string' ? input.phone.trim() : '';
  const department =
    typeof input.department === 'string' ? input.department.trim() : '';
  const academicYear =
    typeof input.academicYear === 'string' ? input.academicYear.trim() : '';
  const notes = typeof input.notes === 'string' ? input.notes.trim() : '';

  if (!studentName || !studentId) {
    throw new ContentError('Full name and Student ID are required.');
  }
  if (!isValidEmail(email)) {
    throw new ContentError('Please enter a valid email address.');
  }
  if (!isValidPhone(phone)) {
    throw new ContentError('Please enter a valid phone number.');
  }
  if (!department) {
    throw new ContentError('Please select your department.');
  }
  if (!ACADEMIC_YEARS.includes(academicYear)) {
    throw new ContentError('Please select your academic year.');
  }

  const [eventRow] = await db
    .select()
    .from(clubEvents)
    .where(eq(clubEvents.id, eventId))
    .limit(1);
  if (!eventRow || eventRow.eventStatus !== 'Published') {
    throw new ContentError('The selected event could not be found.', 404);
  }
  const event = withId(eventRow.payload, eventRow.id) as unknown as ClubEvent;
  if (event.registrationStatus !== 'Open') {
    throw new ContentError('Registration is currently closed for this event.');
  }

  const existingRows = await db
    .select()
    .from(eventRegistrations)
    .where(eq(eventRegistrations.eventId, eventId));
  const active = existingRows
    .map((row) => withId(row.payload, row.id) as unknown as EventRegistration)
    .filter((item) => item.status !== 'Cancelled');

  const studentIdKey = normalizeStudentId(studentId);
  if (active.some((item) => normalizeStudentId(item.studentId || '') === studentIdKey)) {
    throw new ContentError(
      `Student ID "${studentId}" is already registered for this event.`,
      409
    );
  }
  const capacity = Number(event.capacity || 0);
  if (capacity > 0 && active.length >= capacity) {
    throw new ContentError('This event has reached full capacity.');
  }

  const id = newId('evreg');
  const referenceNumber = await uniqueReference('EVT', 'registrations');
  const now = new Date();
  const registration: EventRegistration = {
    id,
    referenceNumber,
    eventId,
    eventTitle: event.title,
    studentName,
    studentId,
    email,
    phone,
    department,
    academicYear: academicYear as EventRegistration['academicYear'],
    notes,
    status: 'Confirmed',
    registeredAt: now.toISOString(),
  };

  await db.insert(eventRegistrations).values({
    id,
    referenceNumber,
    eventId,
    status: 'Confirmed',
    payload: registration as unknown as Payload,
    registeredAt: now,
  });
  return registration;
}

export async function createContactMessage(body: unknown): Promise<ContactMessage> {
  const input = asPayload(body);
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim() : '';
  const subject = typeof input.subject === 'string' ? input.subject.trim() : '';
  const message = typeof input.message === 'string' ? input.message.trim() : '';

  if (name.length < 2) throw new ContentError('Please enter your full name.');
  if (!isValidEmail(email)) throw new ContentError('Please enter a valid email address.');
  if (subject.length < 3) throw new ContentError('Please enter a message subject.');
  if (message.length < 10) throw new ContentError('Please enter at least 10 characters in your message.');

  const id = newId('msg');
  const now = new Date();
  const entry: ContactMessage = {
    id,
    name,
    email,
    subject,
    message,
    status: 'Unread',
    submittedAt: now.toISOString(),
  };
  await db.insert(contactMessages).values({
    id,
    status: 'Unread',
    payload: entry as unknown as Payload,
    submittedAt: now,
  });
  return entry;
}

export async function updateEnrollmentStatus(id: string, status: string) {
  if (!['Enrolled', 'Waitlisted', 'Completed', 'Cancelled'].includes(status)) {
    throw new ContentError('Choose a valid enrollment status.');
  }
  const [existing] = await db
    .select()
    .from(courseEnrollments)
    .where(eq(courseEnrollments.id, id))
    .limit(1);
  if (!existing) throw new ContentError('Course enrollment not found.', 404);
  const payload = { ...asPayload(existing.payload), id, status };
  await db
    .update(courseEnrollments)
    .set({ status, payload: payload as Payload })
    .where(eq(courseEnrollments.id, id));
  return payload as unknown as CourseEnrollment;
}

export async function deleteEnrollment(id: string): Promise<void> {
  const deleted = await db
    .delete(courseEnrollments)
    .where(eq(courseEnrollments.id, id))
    .returning({ id: courseEnrollments.id });
  if (deleted.length === 0) throw new ContentError('Course enrollment not found.', 404);
}

export async function updateEventRegistrationStatus(id: string, status: string) {
  if (!['Confirmed', 'Attended', 'Cancelled'].includes(status)) {
    throw new ContentError('Choose a valid event registration status.');
  }
  const [existing] = await db
    .select()
    .from(eventRegistrations)
    .where(eq(eventRegistrations.id, id))
    .limit(1);
  if (!existing) throw new ContentError('Event registration not found.', 404);
  const payload = { ...asPayload(existing.payload), id, status };
  await db
    .update(eventRegistrations)
    .set({ status, payload: payload as Payload })
    .where(eq(eventRegistrations.id, id));
  return payload as unknown as EventRegistration;
}

export async function deleteEventRegistration(id: string): Promise<void> {
  const deleted = await db
    .delete(eventRegistrations)
    .where(eq(eventRegistrations.id, id))
    .returning({ id: eventRegistrations.id });
  if (deleted.length === 0) throw new ContentError('Event registration not found.', 404);
}

export async function updateContactMessageStatus(id: string, status: string) {
  if (!['Unread', 'Read', 'Resolved'].includes(status)) {
    throw new ContentError('Choose a valid message status.');
  }
  const [existing] = await db
    .select()
    .from(contactMessages)
    .where(eq(contactMessages.id, id))
    .limit(1);
  if (!existing) throw new ContentError('Contact message not found.', 404);
  const payload = { ...asPayload(existing.payload), id, status };
  await db
    .update(contactMessages)
    .set({ status, payload: payload as Payload })
    .where(eq(contactMessages.id, id));
  return payload as unknown as ContactMessage;
}

export async function deleteContactMessage(id: string): Promise<void> {
  const deleted = await db
    .delete(contactMessages)
    .where(eq(contactMessages.id, id))
    .returning({ id: contactMessages.id });
  if (deleted.length === 0) throw new ContentError('Contact message not found.', 404);
}

/** Restores all website content to initial seed records and clears submissions. */
export async function resetContentData(): Promise<void> {
  await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${CONTENT_SEED_LOCK_ID})`);
    await tx.delete(courseEnrollments);
    await tx.delete(eventRegistrations);
    await tx.delete(contactMessages);
    await tx.delete(leadershipMembers);
    await tx.delete(newsArticles);
    await tx.delete(courses);
    await tx.delete(clubEvents);
    await tx.delete(projects);
    await tx.delete(galleryItems);
    await tx.delete(siteSettings);

    const now = new Date();
    await tx.insert(siteSettings).values({
      id: SETTINGS_ID,
      payload: SEED_SETTINGS as unknown as Payload,
      updatedAt: now,
    });
    await tx.insert(leadershipMembers).values(
      SEED_LEADERSHIP.map((member, index) => ({
        id: member.id,
        sortOrder: index,
        displayOrder: Number.isFinite(member.displayOrder) ? member.displayOrder : index,
        isPublished: member.isPublished !== false,
        payload: member as unknown as Payload,
        updatedAt: now,
      }))
    );
    await tx.insert(newsArticles).values(
      SEED_NEWS.map((article, index) => ({
        id: article.id,
        slug: article.slug || slugify(article.title) || article.id,
        status: article.status,
        publishedDate: article.publishedDate || '',
        sortOrder: index,
        payload: article as unknown as Payload,
        createdAt: new Date(article.createdAt || now),
        updatedAt: new Date(article.updatedAt || now),
      }))
    );
    await tx.insert(courses).values(
      SEED_COURSES.map((course, index) => ({
        id: course.id,
        sortOrder: index,
        isPublished: course.isPublished !== false,
        payload: course as unknown as Payload,
        updatedAt: now,
      }))
    );
    await tx.insert(clubEvents).values(
      SEED_EVENTS.map((event, index) => ({
        id: event.id,
        sortOrder: index,
        eventStatus: event.eventStatus,
        payload: event as unknown as Payload,
        updatedAt: now,
      }))
    );
    await tx.insert(projects).values(
      SEED_PROJECTS.map((project, index) => ({
        id: project.id,
        sortOrder: index,
        payload: project as unknown as Payload,
        updatedAt: now,
      }))
    );
    await tx.insert(galleryItems).values(
      SEED_GALLERY.map((item, index) => ({
        id: item.id,
        sortOrder: index,
        payload: item as unknown as Payload,
        updatedAt: now,
      }))
    );
    await tx.insert(courseEnrollments).values(
      SEED_ENROLLMENTS.map((enrollment) => ({
        id: enrollment.id,
        referenceNumber: enrollment.referenceNumber,
        courseId: enrollment.courseId,
        status: enrollment.status,
        payload: enrollment as unknown as Payload,
        enrolledAt: new Date(enrollment.enrolledAt),
      }))
    );
    await tx.insert(eventRegistrations).values(
      SEED_EVENT_REGISTRATIONS.map((registration) => ({
        id: registration.id,
        referenceNumber: registration.referenceNumber,
        eventId: registration.eventId,
        status: registration.status,
        payload: registration as unknown as Payload,
        registeredAt: new Date(registration.registeredAt),
      }))
    );
    await tx.insert(contactMessages).values(
      SEED_CONTACT_MESSAGES.map((message) => ({
        id: message.id,
        status: message.status,
        payload: message as unknown as Payload,
        submittedAt: new Date(message.submittedAt),
      }))
    );
  });
}

