import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  authService,
  contactService,
  coursesService,
  enrollmentsService,
  eventRegistrationsService,
  eventsService,
  galleryService,
  initializeStoreIfNeeded,
  leadershipService,
  membershipService,
  newsService,
  projectsService,
  resetDemoDataStore,
  settingsService,
} from '../services/dataService';
import { deleteMediaFile } from '../services/mediaDb';
import type {
  AdminSession,
  ApplicationStatus,
  ClubEvent,
  ContactMessage,
  Course,
  CourseEnrollment,
  EventRegistration,
  GalleryItem,
  LeadershipMember,
  MembershipApplication,
  MembershipTier,
  NewsArticle,
  Project,
  ToastNotification,
  WebsiteSettings,
} from '../types';
import { generateId, generateReferenceNumber, slugify } from '../utils/id';
import { normalizeEmail, normalizePhone, normalizeStudentId } from '../utils/validation';

interface SubmitApplicationInput {
  fullName: string;
  studentId: string;
  gender?: 'Male' | 'Female' | 'Prefer not to say' | '';
  universityEmail: string;
  phone: string;
  college: string;
  department: string;
  academicYear: MembershipApplication['academicYear'];
  technicalSkills: string[];
  technologyInterests: string[];
  previousExperience: string;
  motivation: string;
  contribution: string;
  agreedToRules: boolean;
}

interface SubmitCourseEnrollmentInput {
  courseId: string;
  studentName: string;
  studentId: string;
  email: string;
  phone: string;
  department: string;
  academicYear: CourseEnrollment['academicYear'];
  experienceLevel: string;
  motivation: string;
}

interface SubmitEventRegistrationInput {
  eventId: string;
  studentName: string;
  studentId: string;
  email: string;
  phone: string;
  department: string;
  academicYear: EventRegistration['academicYear'];
  notes: string;
}

interface AppDataContextValue {
  settings: WebsiteSettings;
  applications: MembershipApplication[];
  leadership: LeadershipMember[];
  news: NewsArticle[];
  courses: Course[];
  enrollments: CourseEnrollment[];
  events: ClubEvent[];
  eventRegistrations: EventRegistration[];
  projects: Project[];
  gallery: GalleryItem[];
  contactMessages: ContactMessage[];
  adminSession: AdminSession | null;
  toasts: ToastNotification[];

  notify: (toast: Omit<ToastNotification, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Settings & System
  updateSettings: (next: WebsiteSettings) => void;
  resetDemoData: () => Promise<void>;

  // Auth
  loginAdmin: (identifier: string, password: string) => boolean;
  logoutAdmin: () => void;

  // Membership
  submitApplication: (
    input: SubmitApplicationInput
  ) => { ok: true; application: MembershipApplication } | { ok: false; error: string };
  updateApplication: (id: string, patch: Partial<MembershipApplication>) => void;
  setApplicationStatus: (
    id: string,
    status: ApplicationStatus,
    adminNotes?: string,
    tier?: MembershipTier
  ) => void;
  deleteApplication: (id: string) => void;
  lookupApplication: (query: string) => MembershipApplication | undefined;

  // Leadership
  upsertLeadership: (member: Omit<LeadershipMember, 'id'> & { id?: string }) => void;
  toggleLeadershipVisibility: (id: string) => void;
  deleteLeadership: (id: string) => void;

  // News
  upsertNews: (article: Omit<NewsArticle, 'id' | 'slug' | 'createdAt' | 'updatedAt'> & { id?: string }) => void;
  toggleNewsStatus: (id: string) => void;
  deleteNews: (id: string) => void;

  // Courses & Enrollments
  upsertCourse: (course: Omit<Course, 'id'> & { id?: string }) => void;
  toggleCourseVisibility: (id: string) => void;
  deleteCourse: (id: string) => void;
  enrollInCourse: (
    input: SubmitCourseEnrollmentInput
  ) => { ok: true; enrollment: CourseEnrollment } | { ok: false; error: string };
  updateEnrollmentStatus: (id: string, status: CourseEnrollment['status']) => void;
  deleteEnrollment: (id: string) => void;

  // Events & Registrations
  upsertEvent: (event: Omit<ClubEvent, 'id'> & { id?: string }) => void;
  deleteEvent: (id: string) => void;
  registerForEvent: (
    input: SubmitEventRegistrationInput
  ) => { ok: true; registration: EventRegistration } | { ok: false; error: string };
  updateEventRegistrationStatus: (id: string, status: EventRegistration['status']) => void;
  deleteEventRegistration: (id: string) => void;

  // Projects
  upsertProject: (project: Omit<Project, 'id'> & { id?: string }) => void;
  deleteProject: (id: string) => void;

  // Gallery
  upsertGalleryItem: (item: Omit<GalleryItem, 'id'> & { id?: string }) => void;
  deleteGalleryItem: (id: string) => void;

  // Contact Messages
  submitContactMessage: (input: Omit<ContactMessage, 'id' | 'status' | 'submittedAt'>) => ContactMessage;
  updateContactStatus: (id: string, status: ContactMessage['status']) => void;
  deleteContactMessage: (id: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize localStorage once before reading initial states
  useState(() => {
    initializeStoreIfNeeded();
  });

  const [settings, setSettings] = useState<WebsiteSettings>(() => settingsService.get());
  const [applications, setApplications] = useState<MembershipApplication[]>(() =>
    membershipService.getAll()
  );
  const [leadership, setLeadership] = useState<LeadershipMember[]>(() => leadershipService.getAll());
  const [news, setNews] = useState<NewsArticle[]>(() => newsService.getAll());
  const [courses, setCourses] = useState<Course[]>(() => coursesService.getAll());
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>(() =>
    enrollmentsService.getAll()
  );
  const [events, setEvents] = useState<ClubEvent[]>(() => eventsService.getAll());
  const [eventRegistrations, setEventRegistrations] = useState<EventRegistration[]>(() =>
    eventRegistrationsService.getAll()
  );
  const [projects, setProjects] = useState<Project[]>(() => projectsService.getAll());
  const [gallery, setGallery] = useState<GalleryItem[]>(() => galleryService.getAll());
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    contactService.getAll()
  );
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() =>
    authService.getSession()
  );
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (toast: Omit<ToastNotification, 'id'>) => {
      const id = generateId('toast');
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  // Sync across tabs if localStorage changes in another tab
  useEffect(() => {
    const onStorage = () => {
      setSettings(settingsService.get());
      setApplications(membershipService.getAll());
      setLeadership(leadershipService.getAll());
      setNews(newsService.getAll());
      setCourses(coursesService.getAll());
      setEnrollments(enrollmentsService.getAll());
      setEvents(eventsService.getAll());
      setEventRegistrations(eventRegistrationsService.getAll());
      setProjects(projectsService.getAll());
      setGallery(galleryService.getAll());
      setContactMessages(contactService.getAll());
      setAdminSession(authService.getSession());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const updateSettings = useCallback(
    (next: WebsiteSettings) => {
      const saved = settingsService.save(next);
      setSettings(saved);
      notify({
        type: 'success',
        title: 'Website Settings Saved',
        message: 'Public pages now reflect your updated configuration.',
      });
    },
    [notify]
  );

  const resetDemoData = useCallback(async () => {
    await resetDemoDataStore();
    setSettings(settingsService.get());
    setApplications(membershipService.getAll());
    setLeadership(leadershipService.getAll());
    setNews(newsService.getAll());
    setCourses(coursesService.getAll());
    setEnrollments(enrollmentsService.getAll());
    setEvents(eventsService.getAll());
    setEventRegistrations(eventRegistrationsService.getAll());
    setProjects(projectsService.getAll());
    setGallery(galleryService.getAll());
    setContactMessages(contactService.getAll());
    notify({
      type: 'info',
      title: 'Default Records Restored',
      message: 'All data has been reset to initial JJUTEXA records.',
    });
  }, [notify]);

  const loginAdmin = useCallback(
    (identifier: string, password: string): boolean => {
      const session = authService.login(identifier, password);
      if (!session) return false;
      setAdminSession(session);
      notify({
        type: 'success',
        title: 'Welcome to JJUTEXA Admin',
        message: `Signed in as ${session.displayName}.`,
      });
      return true;
    },
    [notify]
  );

  const logoutAdmin = useCallback(() => {
    authService.logout();
    setAdminSession(null);
    notify({
      type: 'info',
      title: 'Signed Out',
      message: 'You have been logged out of the Admin Dashboard.',
    });
  }, [notify]);

  // Membership
  const submitApplication = useCallback(
    (input: SubmitApplicationInput) => {
      const normalized = normalizeStudentId(input.studentId);
      const duplicate = applications.some(
        (app) => normalizeStudentId(app.studentId) === normalized
      );
      if (duplicate) {
        return {
          ok: false as const,
          error: `An application with Student ID "${input.studentId.trim()}" already exists.`,
        };
      }

      const application: MembershipApplication = {
        id: generateId('app'),
        referenceNumber: generateReferenceNumber('JJUTEXA'),
        fullName: input.fullName.trim(),
        studentId: input.studentId.trim(),
        gender: input.gender || '',
        universityEmail: input.universityEmail.trim(),
        phone: input.phone.trim(),
        college: input.college.trim(),
        department: input.department.trim(),
        academicYear: input.academicYear,
        technicalSkills: input.technicalSkills,
        technologyInterests: input.technologyInterests,
        previousExperience: input.previousExperience.trim(),
        motivation: input.motivation.trim(),
        contribution: input.contribution.trim(),
        agreedToRules: input.agreedToRules,
        status: 'Pending',
        membershipTier: 'General Member',
        adminNotes: '',
        submittedAt: new Date().toISOString(),
        isDemoRecord: false,
      };

      const updated = [application, ...applications];
      membershipService.saveAll(updated);
      setApplications(updated);
      notify({
        type: 'success',
        title: 'Application Submitted',
        message: `Reference ${application.referenceNumber} recorded with Pending status.`,
      });
      return { ok: true as const, application };
    },
    [applications, notify]
  );

  const updateApplication = useCallback(
    (id: string, patch: Partial<MembershipApplication>) => {
      const updated = applications.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      );
      membershipService.saveAll(updated);
      setApplications(updated);
      notify({ type: 'success', title: 'Application Updated' });
    },
    [applications, notify]
  );

  const setApplicationStatus = useCallback(
    (
      id: string,
      status: ApplicationStatus,
      adminNotes?: string,
      tier?: MembershipTier
    ) => {
      const updated = applications.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              membershipTier: tier ?? item.membershipTier,
              adminNotes: adminNotes !== undefined ? adminNotes : item.adminNotes,
              reviewedAt: new Date().toISOString(),
            }
          : item
      );
      membershipService.saveAll(updated);
      setApplications(updated);
      notify({
        type: 'success',
        title: `Application ${status}`,
        message: `Applicant status updated to ${status}.`,
      });
    },
    [applications, notify]
  );

  const deleteApplication = useCallback(
    (id: string) => {
      const updated = applications.filter((item) => item.id !== id);
      membershipService.saveAll(updated);
      setApplications(updated);
      notify({ type: 'info', title: 'Application Record Deleted' });
    },
    [applications, notify]
  );

  const lookupApplication = useCallback(
    (query: string) => {
      const q = query.trim().toUpperCase().replace(/\s+/g, '');
      if (!q) return undefined;
      return applications.find(
        (app) =>
          normalizeStudentId(app.studentId) === q ||
          app.referenceNumber.trim().toUpperCase() === q
      );
    },
    [applications]
  );

  // Leadership
  const upsertLeadership = useCallback(
    (member: Omit<LeadershipMember, 'id'> & { id?: string }) => {
      let updated: LeadershipMember[];
      if (member.id) {
        updated = leadership.map((item) =>
          item.id === member.id ? { ...item, ...member, id: member.id } : item
        );
      } else {
        const created: LeadershipMember = { ...member, id: generateId('lead') };
        updated = [...leadership, created];
      }
      updated.sort((a, b) => a.displayOrder - b.displayOrder);
      leadershipService.saveAll(updated);
      setLeadership(updated);
      notify({
        type: 'success',
        title: member.id ? 'Leadership Profile Updated' : 'Leadership Profile Added',
      });
    },
    [leadership, notify]
  );

  const deleteLeadership = useCallback(
    (id: string) => {
      const target = leadership.find((l) => l.id === id);
      if (target?.photoUrl) void deleteMediaFile(target.photoUrl);
      const updated = leadership.filter((item) => item.id !== id);
      leadershipService.saveAll(updated);
      setLeadership(updated);
      notify({ type: 'info', title: 'Leadership Profile Removed' });
    },
    [leadership, notify]
  );

  const toggleLeadershipVisibility = useCallback(
    (id: string) => {
      const updated = leadership.map((item) =>
        item.id === id ? { ...item, isPublished: item.isPublished === false } : item
      );
      leadershipService.saveAll(updated);
      setLeadership(updated);
      const changed = updated.find((item) => item.id === id);
      notify({
        type: 'success',
        title: changed?.isPublished ? 'Leader Published to Website' : 'Leader Hidden from Website',
      });
    },
    [leadership, notify]
  );

  // News
  const upsertNews = useCallback(
    (
      article: Omit<NewsArticle, 'id' | 'slug' | 'createdAt' | 'updatedAt'> & { id?: string }
    ) => {
      const now = new Date().toISOString();
      let updated: NewsArticle[];
      if (article.id) {
        updated = news.map((item) =>
          item.id === article.id
            ? {
                ...item,
                ...article,
                id: article.id,
                slug: slugify(article.title) || item.slug,
                updatedAt: now,
              }
            : item
        );
      } else {
        const created: NewsArticle = {
          ...article,
          id: generateId('news'),
          slug: slugify(article.title) || generateId('article'),
          createdAt: now,
          updatedAt: now,
        };
        updated = [created, ...news];
      }
      newsService.saveAll(updated);
      setNews(updated);
      notify({
        type: 'success',
        title: article.id ? 'News Article Updated' : 'News Article Created',
      });
    },
    [news, notify]
  );

  const toggleNewsStatus = useCallback(
    (id: string) => {
      const updated = news.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'Published' ? ('Draft' as const) : ('Published' as const),
              updatedAt: new Date().toISOString(),
            }
          : item
      );
      newsService.saveAll(updated);
      setNews(updated);
      notify({ type: 'success', title: 'Publication Status Updated' });
    },
    [news, notify]
  );

  const deleteNews = useCallback(
    (id: string) => {
      const target = news.find((n) => n.id === id);
      if (target?.featuredImage) void deleteMediaFile(target.featuredImage);
      const updated = news.filter((item) => item.id !== id);
      newsService.saveAll(updated);
      setNews(updated);
      notify({ type: 'info', title: 'News Article Deleted' });
    },
    [news, notify]
  );

  // Courses & Enrollments
  const upsertCourse = useCallback(
    (course: Omit<Course, 'id'> & { id?: string }) => {
      let updated: Course[];
      if (course.id) {
        updated = courses.map((item) =>
          item.id === course.id ? { ...item, ...course, id: course.id } : item
        );
      } else {
        updated = [{ ...course, id: generateId('course') }, ...courses];
      }
      coursesService.saveAll(updated);
      setCourses(updated);
      notify({
        type: 'success',
        title: course.id ? 'Course Updated' : 'Course Added',
      });
    },
    [courses, notify]
  );

  const deleteCourse = useCallback(
    (id: string) => {
      const target = courses.find((c) => c.id === id);
      if (target?.image) void deleteMediaFile(target.image);
      const updated = courses.filter((item) => item.id !== id);
      coursesService.saveAll(updated);
      setCourses(updated);
      notify({ type: 'info', title: 'Course Removed' });
    },
    [courses, notify]
  );

  const toggleCourseVisibility = useCallback(
    (id: string) => {
      const updated = courses.map((item) =>
        item.id === id ? { ...item, isPublished: item.isPublished === false } : item
      );
      coursesService.saveAll(updated);
      setCourses(updated);
      const changed = updated.find((item) => item.id === id);
      notify({
        type: 'success',
        title: changed?.isPublished ? 'Course Published to Website' : 'Course Hidden from Website',
      });
    },
    [courses, notify]
  );

  const enrollInCourse = useCallback(
    (input: SubmitCourseEnrollmentInput) => {
      const course = courses.find((c) => c.id === input.courseId);
      if (!course) {
        return { ok: false as const, error: 'Selected course could not be found.' };
      }
      const normId = normalizeStudentId(input.studentId);
      const normEmail = normalizeEmail(input.email);
      const normPhone = normalizePhone(input.phone);

      const courseRegistrations = enrollments.filter(
        (e) => e.courseId === input.courseId && e.status !== 'Cancelled'
      );

      if (courseRegistrations.some((e) => normalizeStudentId(e.studentId) === normId)) {
        return {
          ok: false as const,
          error: `Student ID "${input.studentId.trim()}" is already registered for "${course.title}".`,
        };
      }
      if (courseRegistrations.some((e) => normalizeEmail(e.email) === normEmail)) {
        return {
          ok: false as const,
          error: `Email "${input.email.trim()}" is already registered for "${course.title}". Only one registration per email is allowed for each course.`,
        };
      }
      if (normPhone && courseRegistrations.some((e) => normalizePhone(e.phone) === normPhone)) {
        return {
          ok: false as const,
          error: `Phone number "${input.phone.trim()}" is already registered for "${course.title}". Only one registration per phone number is allowed for each course.`,
        };
      }

      const activeCount = enrollments.filter(
        (e) => e.courseId === course.id && e.status === 'Enrolled'
      ).length;

      const enrollment: CourseEnrollment = {
        id: generateId('enr'),
        referenceNumber: generateReferenceNumber('ENR'),
        courseId: course.id,
        courseTitle: course.title,
        studentName: input.studentName.trim(),
        studentId: input.studentId.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        department: input.department.trim(),
        academicYear: input.academicYear,
        experienceLevel: input.experienceLevel,
        motivation: input.motivation.trim(),
        status: activeCount >= course.capacity ? 'Waitlisted' : 'Enrolled',
        enrolledAt: new Date().toISOString(),
      };

      const updated = [enrollment, ...enrollments];
      enrollmentsService.saveAll(updated);
      setEnrollments(updated);
      notify({
        type: 'success',
        title: 'Course Enrollment Recorded',
        message: `Reference ${enrollment.referenceNumber} (${enrollment.status}).`,
      });
      return { ok: true as const, enrollment };
    },
    [courses, enrollments, notify]
  );

  const updateEnrollmentStatus = useCallback(
    (id: string, status: CourseEnrollment['status']) => {
      const updated = enrollments.map((e) => (e.id === id ? { ...e, status } : e));
      enrollmentsService.saveAll(updated);
      setEnrollments(updated);
      notify({ type: 'success', title: `Enrollment marked ${status}` });
    },
    [enrollments, notify]
  );

  const deleteEnrollment = useCallback(
    (id: string) => {
      const updated = enrollments.filter((e) => e.id !== id);
      enrollmentsService.saveAll(updated);
      setEnrollments(updated);
      notify({ type: 'info', title: 'Enrollment Record Deleted' });
    },
    [enrollments, notify]
  );

  // Events & Registrations
  const upsertEvent = useCallback(
    (event: Omit<ClubEvent, 'id'> & { id?: string }) => {
      let updated: ClubEvent[];
      if (event.id) {
        updated = events.map((item) =>
          item.id === event.id ? { ...item, ...event, id: event.id } : item
        );
      } else {
        updated = [{ ...event, id: generateId('evt') }, ...events];
      }
      eventsService.saveAll(updated);
      setEvents(updated);
      notify({
        type: 'success',
        title: event.id ? 'Event Updated' : 'Event Created',
      });
    },
    [events, notify]
  );

  const deleteEvent = useCallback(
    (id: string) => {
      const target = events.find((e) => e.id === id);
      if (target?.image) void deleteMediaFile(target.image);
      const updated = events.filter((item) => item.id !== id);
      eventsService.saveAll(updated);
      setEvents(updated);
      notify({ type: 'info', title: 'Event Deleted' });
    },
    [events, notify]
  );

  const registerForEvent = useCallback(
    (input: SubmitEventRegistrationInput) => {
      const event = events.find((e) => e.id === input.eventId);
      if (!event) {
        return { ok: false as const, error: 'Selected event could not be found.' };
      }
      if (event.registrationStatus !== 'Open') {
        return { ok: false as const, error: 'Registration is currently closed for this event.' };
      }
      const normId = normalizeStudentId(input.studentId);
      const duplicate = eventRegistrations.some(
        (r) =>
          r.eventId === input.eventId &&
          normalizeStudentId(r.studentId) === normId &&
          r.status !== 'Cancelled'
      );
      if (duplicate) {
        return {
          ok: false as const,
          error: `Student ID "${input.studentId.trim()}" is already registered for this event.`,
        };
      }

      const activeCount = eventRegistrations.filter(
        (r) => r.eventId === event.id && r.status !== 'Cancelled'
      ).length;
      if (activeCount >= event.capacity) {
        return { ok: false as const, error: 'This event has reached full capacity.' };
      }

      const registration: EventRegistration = {
        id: generateId('evreg'),
        referenceNumber: generateReferenceNumber('EVT'),
        eventId: event.id,
        eventTitle: event.title,
        studentName: input.studentName.trim(),
        studentId: input.studentId.trim(),
        email: input.email.trim(),
        phone: input.phone.trim(),
        department: input.department.trim(),
        academicYear: input.academicYear,
        notes: input.notes.trim(),
        status: 'Confirmed',
        registeredAt: new Date().toISOString(),
      };

      const updated = [registration, ...eventRegistrations];
      eventRegistrationsService.saveAll(updated);
      setEventRegistrations(updated);
      notify({
        type: 'success',
        title: 'Event Registration Confirmed',
        message: `Reference ${registration.referenceNumber} confirmed.`,
      });
      return { ok: true as const, registration };
    },
    [eventRegistrations, events, notify]
  );

  const updateEventRegistrationStatus = useCallback(
    (id: string, status: EventRegistration['status']) => {
      const updated = eventRegistrations.map((r) => (r.id === id ? { ...r, status } : r));
      eventRegistrationsService.saveAll(updated);
      setEventRegistrations(updated);
      notify({ type: 'success', title: `Registration marked ${status}` });
    },
    [eventRegistrations, notify]
  );

  const deleteEventRegistration = useCallback(
    (id: string) => {
      const updated = eventRegistrations.filter((r) => r.id !== id);
      eventRegistrationsService.saveAll(updated);
      setEventRegistrations(updated);
      notify({ type: 'info', title: 'Event Registration Deleted' });
    },
    [eventRegistrations, notify]
  );

  // Projects
  const upsertProject = useCallback(
    (project: Omit<Project, 'id'> & { id?: string }) => {
      let updated: Project[];
      if (project.id) {
        updated = projects.map((item) =>
          item.id === project.id ? { ...item, ...project, id: project.id } : item
        );
      } else {
        updated = [{ ...project, id: generateId('proj') }, ...projects];
      }
      projectsService.saveAll(updated);
      setProjects(updated);
      notify({
        type: 'success',
        title: project.id ? 'Project Updated' : 'Project Added',
      });
    },
    [notify, projects]
  );

  const deleteProject = useCallback(
    (id: string) => {
      const target = projects.find((p) => p.id === id);
      if (target?.image) void deleteMediaFile(target.image);
      const updated = projects.filter((item) => item.id !== id);
      projectsService.saveAll(updated);
      setProjects(updated);
      notify({ type: 'info', title: 'Project Deleted' });
    },
    [notify, projects]
  );

  // Gallery
  const upsertGalleryItem = useCallback(
    (item: Omit<GalleryItem, 'id'> & { id?: string }) => {
      let updated: GalleryItem[];
      if (item.id) {
        updated = gallery.map((g) => (g.id === item.id ? { ...g, ...item, id: item.id } : g));
      } else {
        updated = [{ ...item, id: generateId('gal') }, ...gallery];
      }
      galleryService.saveAll(updated);
      setGallery(updated);
      notify({
        type: 'success',
        title: item.id ? 'Gallery Item Updated' : 'Gallery Item Added',
      });
    },
    [gallery, notify]
  );

  const deleteGalleryItem = useCallback(
    (id: string) => {
      const target = gallery.find((g) => g.id === id);
      if (target?.mediaUrl) void deleteMediaFile(target.mediaUrl);
      if (target?.thumbnailUrl) void deleteMediaFile(target.thumbnailUrl);
      const updated = gallery.filter((g) => g.id !== id);
      galleryService.saveAll(updated);
      setGallery(updated);
      notify({ type: 'info', title: 'Gallery Item Removed' });
    },
    [gallery, notify]
  );

  // Contact Messages
  const submitContactMessage = useCallback(
    (input: Omit<ContactMessage, 'id' | 'status' | 'submittedAt'>) => {
      const message: ContactMessage = {
        ...input,
        id: generateId('msg'),
        status: 'Unread',
        submittedAt: new Date().toISOString(),
      };
      const updated = [message, ...contactMessages];
      contactService.saveAll(updated);
      setContactMessages(updated);
      notify({
        type: 'success',
        title: 'Message Sent',
        message: 'Your inquiry has been submitted for JJUTEXA administrators to review.',
      });
      return message;
    },
    [contactMessages, notify]
  );

  const updateContactStatus = useCallback(
    (id: string, status: ContactMessage['status']) => {
      const updated = contactMessages.map((m) => (m.id === id ? { ...m, status } : m));
      contactService.saveAll(updated);
      setContactMessages(updated);
    },
    [contactMessages]
  );

  const deleteContactMessage = useCallback(
    (id: string) => {
      const updated = contactMessages.filter((m) => m.id !== id);
      contactService.saveAll(updated);
      setContactMessages(updated);
      notify({ type: 'info', title: 'Contact Message Deleted' });
    },
    [contactMessages, notify]
  );

  const value = useMemo<AppDataContextValue>(
    () => ({
      settings,
      applications,
      leadership,
      news,
      courses,
      enrollments,
      events,
      eventRegistrations,
      projects,
      gallery,
      contactMessages,
      adminSession,
      toasts,
      notify,
      dismissToast,
      updateSettings,
      resetDemoData,
      loginAdmin,
      logoutAdmin,
      submitApplication,
      updateApplication,
      setApplicationStatus,
      deleteApplication,
      lookupApplication,
      upsertLeadership,
      toggleLeadershipVisibility,
      deleteLeadership,
      upsertNews,
      toggleNewsStatus,
      deleteNews,
      upsertCourse,
      toggleCourseVisibility,
      deleteCourse,
      enrollInCourse,
      updateEnrollmentStatus,
      deleteEnrollment,
      upsertEvent,
      deleteEvent,
      registerForEvent,
      updateEventRegistrationStatus,
      deleteEventRegistration,
      upsertProject,
      deleteProject,
      upsertGalleryItem,
      deleteGalleryItem,
      submitContactMessage,
      updateContactStatus,
      deleteContactMessage,
    }),
    [
      settings,
      applications,
      leadership,
      news,
      courses,
      enrollments,
      events,
      eventRegistrations,
      projects,
      gallery,
      contactMessages,
      adminSession,
      toasts,
      notify,
      dismissToast,
      updateSettings,
      resetDemoData,
      loginAdmin,
      logoutAdmin,
      submitApplication,
      updateApplication,
      setApplicationStatus,
      deleteApplication,
      lookupApplication,
      upsertLeadership,
      toggleLeadershipVisibility,
      deleteLeadership,
      upsertNews,
      toggleNewsStatus,
      deleteNews,
      upsertCourse,
      toggleCourseVisibility,
      deleteCourse,
      enrollInCourse,
      updateEnrollmentStatus,
      deleteEnrollment,
      upsertEvent,
      deleteEvent,
      registerForEvent,
      updateEventRegistrationStatus,
      deleteEventRegistration,
      upsertProject,
      deleteProject,
      upsertGalleryItem,
      deleteGalleryItem,
      submitContactMessage,
      updateContactStatus,
      deleteContactMessage,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
};

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used inside AppDataProvider');
  }
  return ctx;
}
