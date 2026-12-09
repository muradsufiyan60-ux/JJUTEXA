import {
  SEED_APPLICATIONS,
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
} from '../data/seedData';
import type {
  AdminSession,
  ClubEvent,
  ContactMessage,
  Course,
  CourseEnrollment,
  EventRegistration,
  GalleryItem,
  LeadershipMember,
  MembershipApplication,
  NewsArticle,
  Project,
  WebsiteSettings,
} from '../types';
import { normalizeStudentId } from '../utils/validation';
import { clearAllMediaFiles } from './mediaDb';
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from './storage';

// Frontend-only prototype administrator accounts configured for local dashboard access.
// NOT production-secure authentication; replace with server-side auth before production launch.
export interface AdminAccountConfig {
  username: string;
  email: string;
  password: string;
  displayName: string;
  role: string;
}

export const ADMIN_ACCOUNTS: AdminAccountConfig[] = [
  {
    username: 'abdurehmankamal6',
    email: 'abdurehmankamal6@gmail.com',
    password: 'jjutexa6',
    displayName: 'Abdurehman Kemal SH. Juneydi',
    role: 'President (Frontend Admin)',
  },
  {
    username: 'muradsufiyan6',
    email: 'muradsufiyan6@gmail.com',
    password: 'jjutexa6',
    displayName: 'Murad Sufiyan Muhammed',
    role: 'Secretary (Frontend Admin)',
  },
];

export function initializeStoreIfNeeded(): void {
  const alreadyInitialized = window.localStorage.getItem(STORAGE_KEYS.INITIALIZED);
  if (alreadyInitialized === 'true') {
    // Ensure any missing individual keys are safely defaulted without touching existing edits
    if (!window.localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      writeStorage(STORAGE_KEYS.SETTINGS, SEED_SETTINGS);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.LEADERSHIP)) {
      writeStorage(STORAGE_KEYS.LEADERSHIP, SEED_LEADERSHIP);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.NEWS)) {
      writeStorage(STORAGE_KEYS.NEWS, SEED_NEWS);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.COURSES)) {
      writeStorage(STORAGE_KEYS.COURSES, SEED_COURSES);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.ENROLLMENTS)) {
      writeStorage(STORAGE_KEYS.ENROLLMENTS, SEED_ENROLLMENTS);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.EVENTS)) {
      writeStorage(STORAGE_KEYS.EVENTS, SEED_EVENTS);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.EVENT_REGISTRATIONS)) {
      writeStorage(STORAGE_KEYS.EVENT_REGISTRATIONS, SEED_EVENT_REGISTRATIONS);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.PROJECTS)) {
      writeStorage(STORAGE_KEYS.PROJECTS, SEED_PROJECTS);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.GALLERY)) {
      writeStorage(STORAGE_KEYS.GALLERY, SEED_GALLERY);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.APPLICATIONS)) {
      writeStorage(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
    }
    if (!window.localStorage.getItem(STORAGE_KEYS.CONTACT_MESSAGES)) {
      writeStorage(STORAGE_KEYS.CONTACT_MESSAGES, SEED_CONTACT_MESSAGES);
    }
    return;
  }

  // Carry over any non-seed applications or messages if migrating from v1
  const v1Apps = readStorage<MembershipApplication[]>('jjutexa_v1_applications', []);
  const customApps = v1Apps.filter((a) => !a.isDemoRecord);
  const v1Messages = readStorage<ContactMessage[]>('jjutexa_v1_contact_messages', []);
  const customMessages = v1Messages.filter((m) => m.id !== 'msg-demo-1');

  writeStorage(STORAGE_KEYS.SETTINGS, SEED_SETTINGS);
  writeStorage(STORAGE_KEYS.APPLICATIONS, [...customApps, ...SEED_APPLICATIONS]);
  writeStorage(STORAGE_KEYS.LEADERSHIP, SEED_LEADERSHIP);
  writeStorage(STORAGE_KEYS.NEWS, SEED_NEWS);
  writeStorage(STORAGE_KEYS.COURSES, SEED_COURSES);
  writeStorage(STORAGE_KEYS.ENROLLMENTS, SEED_ENROLLMENTS);
  writeStorage(STORAGE_KEYS.EVENTS, SEED_EVENTS);
  writeStorage(STORAGE_KEYS.EVENT_REGISTRATIONS, SEED_EVENT_REGISTRATIONS);
  writeStorage(STORAGE_KEYS.PROJECTS, SEED_PROJECTS);
  writeStorage(STORAGE_KEYS.GALLERY, SEED_GALLERY);
  writeStorage(STORAGE_KEYS.CONTACT_MESSAGES, [...customMessages, ...SEED_CONTACT_MESSAGES]);
  window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
}

export async function resetDemoDataStore(): Promise<void> {
  await clearAllMediaFiles();
  writeStorage(STORAGE_KEYS.SETTINGS, SEED_SETTINGS);
  writeStorage(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS);
  writeStorage(STORAGE_KEYS.LEADERSHIP, SEED_LEADERSHIP);
  writeStorage(STORAGE_KEYS.NEWS, SEED_NEWS);
  writeStorage(STORAGE_KEYS.COURSES, SEED_COURSES);
  writeStorage(STORAGE_KEYS.ENROLLMENTS, SEED_ENROLLMENTS);
  writeStorage(STORAGE_KEYS.EVENTS, SEED_EVENTS);
  writeStorage(STORAGE_KEYS.EVENT_REGISTRATIONS, SEED_EVENT_REGISTRATIONS);
  writeStorage(STORAGE_KEYS.PROJECTS, SEED_PROJECTS);
  writeStorage(STORAGE_KEYS.GALLERY, SEED_GALLERY);
  writeStorage(STORAGE_KEYS.CONTACT_MESSAGES, SEED_CONTACT_MESSAGES);
  window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
}

export const settingsService = {
  get: (): WebsiteSettings => readStorage<WebsiteSettings>(STORAGE_KEYS.SETTINGS, SEED_SETTINGS),
  save: (settings: WebsiteSettings): WebsiteSettings => {
    const updated = { ...settings, updatedAt: new Date().toISOString() };
    writeStorage(STORAGE_KEYS.SETTINGS, updated);
    return updated;
  },
};

export const membershipService = {
  getAll: (): MembershipApplication[] =>
    readStorage<MembershipApplication[]>(STORAGE_KEYS.APPLICATIONS, SEED_APPLICATIONS),
  saveAll: (items: MembershipApplication[]): void => {
    writeStorage(STORAGE_KEYS.APPLICATIONS, items);
  },
  hasDuplicateStudentId: (studentId: string, excludeId?: string): boolean => {
    const normalized = normalizeStudentId(studentId);
    return membershipService
      .getAll()
      .some((app) => app.id !== excludeId && normalizeStudentId(app.studentId) === normalized);
  },
  findByQuery: (query: string): MembershipApplication | undefined => {
    const q = query.trim().toUpperCase().replace(/\s+/g, '');
    if (!q) return undefined;
    return membershipService
      .getAll()
      .find(
        (app) =>
          normalizeStudentId(app.studentId) === q ||
          app.referenceNumber.trim().toUpperCase() === q
      );
  },
};

export const leadershipService = {
  getAll: (): LeadershipMember[] =>
    readStorage<LeadershipMember[]>(STORAGE_KEYS.LEADERSHIP, SEED_LEADERSHIP)
      .map((member) => ({
        ...member,
        isPublished: member.isPublished !== false,
      }))
      .sort((a, b) => a.displayOrder - b.displayOrder),
  saveAll: (items: LeadershipMember[]): void => {
    writeStorage(STORAGE_KEYS.LEADERSHIP, items);
  },
};

export const newsService = {
  getAll: (): NewsArticle[] => readStorage<NewsArticle[]>(STORAGE_KEYS.NEWS, SEED_NEWS),
  saveAll: (items: NewsArticle[]): void => {
    writeStorage(STORAGE_KEYS.NEWS, items);
  },
};

export const coursesService = {
  getAll: (): Course[] =>
    readStorage<Course[]>(STORAGE_KEYS.COURSES, SEED_COURSES).map((course) => ({
      ...course,
      isPublished: course.isPublished !== false,
    })),
  saveAll: (items: Course[]): void => {
    writeStorage(STORAGE_KEYS.COURSES, items);
  },
};

export const enrollmentsService = {
  getAll: (): CourseEnrollment[] =>
    readStorage<CourseEnrollment[]>(STORAGE_KEYS.ENROLLMENTS, SEED_ENROLLMENTS),
  saveAll: (items: CourseEnrollment[]): void => {
    writeStorage(STORAGE_KEYS.ENROLLMENTS, items);
  },
};

export const eventsService = {
  getAll: (): ClubEvent[] => readStorage<ClubEvent[]>(STORAGE_KEYS.EVENTS, SEED_EVENTS),
  saveAll: (items: ClubEvent[]): void => {
    writeStorage(STORAGE_KEYS.EVENTS, items);
  },
};

export const eventRegistrationsService = {
  getAll: (): EventRegistration[] =>
    readStorage<EventRegistration[]>(STORAGE_KEYS.EVENT_REGISTRATIONS, SEED_EVENT_REGISTRATIONS),
  saveAll: (items: EventRegistration[]): void => {
    writeStorage(STORAGE_KEYS.EVENT_REGISTRATIONS, items);
  },
};

export const projectsService = {
  getAll: (): Project[] => readStorage<Project[]>(STORAGE_KEYS.PROJECTS, SEED_PROJECTS),
  saveAll: (items: Project[]): void => {
    writeStorage(STORAGE_KEYS.PROJECTS, items);
  },
};

export const galleryService = {
  getAll: (): GalleryItem[] => readStorage<GalleryItem[]>(STORAGE_KEYS.GALLERY, SEED_GALLERY),
  saveAll: (items: GalleryItem[]): void => {
    writeStorage(STORAGE_KEYS.GALLERY, items);
  },
};

export const contactService = {
  getAll: (): ContactMessage[] =>
    readStorage<ContactMessage[]>(STORAGE_KEYS.CONTACT_MESSAGES, SEED_CONTACT_MESSAGES),
  saveAll: (items: ContactMessage[]): void => {
    writeStorage(STORAGE_KEYS.CONTACT_MESSAGES, items);
  },
};

export const authService = {
  getSession: (): AdminSession | null =>
    readStorage<AdminSession | null>(STORAGE_KEYS.ADMIN_SESSION, null),
  login: (identifier: string, password: string): AdminSession | null => {
    const normalized = identifier.trim().toLowerCase();
    const matchedAccount = ADMIN_ACCOUNTS.find(
      (account) =>
        (account.email.toLowerCase() === normalized ||
          account.username.toLowerCase() === normalized) &&
        account.password === password
    );

    if (!matchedAccount) {
      return null;
    }

    const session: AdminSession = {
      isAuthenticated: true,
      username: matchedAccount.email,
      displayName: matchedAccount.displayName,
      role: matchedAccount.role,
      loggedInAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.ADMIN_SESSION, session);
    return session;
  },
  logout: (): void => {
    removeStorage(STORAGE_KEYS.ADMIN_SESSION);
  },
};
