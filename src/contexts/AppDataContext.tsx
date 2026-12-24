import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  memberApi,
  membershipApi,
  adminApi,
  authApi,
  ApiError,
  type StudentActivationInput,
  type StudentActivationResult,
  type StudentCardInput,
  type UnifiedLoginResult,
} from '../services/memberService';
import { contentApi } from '../services/contentService';
import { authService } from '../services/dataService';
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
  StudentIdCard,
  StudentSession,
  ToastNotification,
  WebsiteSettings,
} from '../types';
import { SEED_CONTACT_MESSAGES, SEED_SETTINGS } from '../data/seedData';
import {
  SEED_COURSES,
  SEED_EVENTS,
  SEED_ENROLLMENTS,
  SEED_EVENT_REGISTRATIONS,
  SEED_GALLERY,
  SEED_LEADERSHIP,
  SEED_NEWS,
  SEED_PROJECTS,
} from '../data/seedData';

interface SubmitApplicationInput {
  fullName: string;
  studentId?: string;
  gender?: 'Male' | 'Female' | 'Prefer not to say' | '';
  universityEmail: string;
  password: string;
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
  studentSession: StudentSession | null;
  memberCard: StudentIdCard | null;
  memberApplication: MembershipApplication | null;
  memberLoading: boolean;
  approvedMembersCount: number;
  applicationsLoading: boolean;
  toasts: ToastNotification[];

  notify: (toast: Omit<ToastNotification, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Settings & System
  updateSettings: (next: WebsiteSettings) => void;
  resetDemoData: () => Promise<void>;

  // Auth (unified login detects the role server-side)
  login: (identifier: string, password: string) => Promise<UnifiedLoginResult>;
  logoutAdmin: () => Promise<void>;
  changeAdminPassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ ok: true; session: AdminSession } | { ok: false; error: string }>;

  // Student member dashboard
  activateStudentAccount: (input: StudentActivationInput) => Promise<StudentActivationResult>;
  logoutStudent: () => Promise<void>;
  refreshStudentSession: () => Promise<void>;
  issueStudentCard: (input: StudentCardInput) => Promise<StudentIdCard>;

  // Membership
  submitApplication: (
    input: SubmitApplicationInput
  ) => Promise<{ ok: true; application: MembershipApplication } | { ok: false; error: string }>;
  updateApplication: (id: string, patch: Partial<MembershipApplication>) => Promise<void>;
  setApplicationStatus: (
    id: string,
    status: ApplicationStatus,
    adminNotes?: string,
    tier?: MembershipTier
  ) => Promise<void>;
  deleteApplication: (id: string) => Promise<void>;
  lookupApplication: (query: string) => Promise<MembershipApplication | null>;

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
  ) => Promise<{ ok: true; enrollment: CourseEnrollment } | { ok: false; error: string }>;
  updateEnrollmentStatus: (id: string, status: CourseEnrollment['status']) => void;
  deleteEnrollment: (id: string) => void;

  // Events & Registrations
  upsertEvent: (event: Omit<ClubEvent, 'id'> & { id?: string }) => void;
  deleteEvent: (id: string) => void;
  registerForEvent: (
    input: SubmitEventRegistrationInput
  ) => Promise<{ ok: true; registration: EventRegistration } | { ok: false; error: string }>;
  updateEventRegistrationStatus: (id: string, status: EventRegistration['status']) => void;
  deleteEventRegistration: (id: string) => void;

  // Projects
  upsertProject: (project: Omit<Project, 'id'> & { id?: string }) => void;
  deleteProject: (id: string) => void;

  // Gallery
  upsertGalleryItem: (item: Omit<GalleryItem, 'id'> & { id?: string }) => void;
  deleteGalleryItem: (id: string) => void;

  // Contact Messages
  submitContactMessage: (
    input: Omit<ContactMessage, 'id' | 'status' | 'submittedAt'>
  ) => Promise<ContactMessage>;
  updateContactStatus: (id: string, status: ContactMessage['status']) => void;
  deleteContactMessage: (id: string) => void;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<WebsiteSettings>(() => SEED_SETTINGS);
  const [applications, setApplications] = useState<MembershipApplication[]>([]);
  const [applicationsLoading, setApplicationsLoading] = useState(false);
  const [approvedMembersCount, setApprovedMembersCount] = useState(0);
  const [leadership, setLeadership] = useState<LeadershipMember[]>(() => SEED_LEADERSHIP);
  const [news, setNews] = useState<NewsArticle[]>(() => SEED_NEWS);
  const [courses, setCourses] = useState<Course[]>(() => SEED_COURSES);
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>(() => SEED_ENROLLMENTS);
  const [events, setEvents] = useState<ClubEvent[]>(() => SEED_EVENTS);
  const [eventRegistrations, setEventRegistrations] = useState<EventRegistration[]>(
    () => SEED_EVENT_REGISTRATIONS
  );
  const [projects, setProjects] = useState<Project[]>(() => SEED_PROJECTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(() => SEED_GALLERY);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() => SEED_CONTACT_MESSAGES);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() => authService.getSession());
  const [studentSession, setStudentSession] = useState<StudentSession | null>(null);
  const [memberCard, setMemberCard] = useState<StudentIdCard | null>(null);
  const [memberApplication, setMemberApplication] = useState<MembershipApplication | null>(null);
  const [memberLoading, setMemberLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (toast: Omit<ToastNotification, 'id'>) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => dismissToast(id), 4500);
    },
    [dismissToast]
  );

  const handleAdminApiError = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) {
        authService.logout();
        setAdminSession(null);
        setApplications([]);
        notify({
          type: 'error',
          title: 'Admin session expired',
          message: 'Please log in again to manage membership records.',
        });
        return;
      }
      notify({
        type: 'error',
        title: 'Request failed',
        message:
          error instanceof Error ? error.message : 'The membership service could not complete that request.',
      });
    },
    [notify]
  );

  const refreshContent = useCallback(async (adminMode: boolean) => {
    try {
      const data = adminMode ? await contentApi.admin.get() : await contentApi.getPublic();
      setSettings(data.settings);
      setLeadership(data.leadership);
      setNews(data.news);
      setCourses(data.courses);
      setEnrollments(data.enrollments);
      setEvents(data.events);
      setEventRegistrations(data.eventRegistrations);
      setProjects(data.projects);
      setGallery(data.gallery);
      setContactMessages(data.contactMessages);
    } catch {
      /* Public content remains available from seed data if the API is unreachable. */
    }
  }, []);

  const loadApplications = useCallback(async () => {
    setApplicationsLoading(true);
    try {
      const rows = await adminApi.listApplications();
      setApplications(rows);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        authService.logout();
        setAdminSession(null);
      }
    } finally {
      setApplicationsLoading(false);
    }
  }, []);

  const refreshMembershipSummary = useCallback(async () => {
    try {
      const summary = await membershipApi.summary();
      setApprovedMembersCount(summary.approved);
    } catch {
      /* the public site stays usable if the membership API is unreachable */
    }
  }, []);

  const refreshStudentSession = useCallback(async () => {
    try {
      const payload = await memberApi.getSessionOrNull();
      if (!payload) {
        setStudentSession(null);
        setMemberCard(null);
        setMemberApplication(null);
        return;
      }
      setStudentSession(payload.session);
      setMemberCard(payload.card);
      setMemberApplication(payload.application);
    } catch {
      setStudentSession(null);
      setMemberCard(null);
      setMemberApplication(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      await Promise.all([refreshMembershipSummary(), refreshStudentSession()]);
      if (cancelled) return;
      setMemberLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshMembershipSummary, refreshStudentSession]);

  useEffect(() => {
    void refreshContent(Boolean(adminSession?.isAuthenticated));
  }, [refreshContent, adminSession?.isAuthenticated]);

  useEffect(() => {
    if (adminSession?.isAuthenticated) {
      void loadApplications();
    } else {
      setApplications([]);
    }
  }, [adminSession, loadApplications]);

  const updateSettings = useCallback(
    (next: WebsiteSettings) => {
      void (async () => {
        try {
          const saved = await contentApi.admin.updateSettings(next);
          setSettings(saved.settings);
          notify({
            type: 'success',
            title: 'Website Settings Saved',
            message: 'Public pages now reflect your updated configuration.',
          });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const resetDemoData = useCallback(async () => {
    if (adminSession?.isAuthenticated) {
      try {
        await adminApi.resetMembershipData();
        await contentApi.admin.resetContentData();
        await loadApplications();
        await refreshContent(true);
      } catch (error) {
        handleAdminApiError(error);
      }
    } else {
      await refreshContent(false);
    }
    await Promise.all([refreshMembershipSummary(), refreshStudentSession()]);
    notify({
      type: 'info',
      title: 'Default Records Restored',
      message: 'Content and membership records have been reset to the initial JJUTEXA records.',
    });
  }, [
    adminSession,
    handleAdminApiError,
    loadApplications,
    notify,
    refreshContent,
    refreshMembershipSummary,
    refreshStudentSession,
  ]);

  const login = useCallback(
    async (identifier: string, password: string): Promise<UnifiedLoginResult> => {
      try {
        const payload = await authApi.login(identifier, password);
        if (payload.role === 'admin') {
          authService.persist(payload.session);
          setAdminSession(payload.session);
          setStudentSession(null);
          setMemberCard(null);
          setMemberApplication(null);
          await refreshContent(true);
          notify({
            type: 'success',
            title: 'Welcome to JJUTEXA Admin',
            message: `Logged in as ${payload.session.displayName}.`,
          });
        } else {
          authService.logout();
          setAdminSession(null);
          setApplications([]);
          setStudentSession(payload.session);
          setMemberCard(payload.card);
          setMemberApplication(payload.application);
          setMemberLoading(false);
          notify({
            type: 'success',
            title: 'Logged in to your Student Dashboard',
            message: 'Your personalized membership workspace is ready.',
          });
        }
        return {
          ok: true,
          role: payload.role,
          redirectTo: payload.redirectTo,
        };
      } catch (error) {
        return {
          ok: false,
          error:
            error instanceof ApiError ? error.message : 'The authentication service is unavailable. Please try again shortly.',
        };
      }
    },
    [notify, refreshContent]
  );

  const logoutAdmin = useCallback(async () => {
    try {
      await adminApi.logout();
    } catch {
      /* the local session is cleared regardless */
    }
    authService.logout();
    setAdminSession(null);
    setApplications([]);
    notify({
      type: 'info',
      title: 'You have been logged out of the Admin Dashboard.',
    });
  }, [notify]);

  const changeAdminPassword = useCallback(
    async (currentPassword: string, newPassword: string): Promise<{ ok: true; session: AdminSession } | { ok: false; error: string }> => {
      try {
        const payload = await adminApi.changePassword({ currentPassword, newPassword });
        authService.persist(payload.session);
        setAdminSession(payload.session);
        notify({
          type: 'success',
          title: 'Password Updated',
          message: 'Your new administrator password is now active.',
        });
        return { ok: true, session: payload.session };
      } catch (error) {
        return {
          ok: false,
          error:
            error instanceof ApiError ? error.message : 'The authentication service is unavailable. Please try again shortly.',
        };
      }
    },
    [notify]
  );

  const activateStudentAccount = useCallback(
    async (input: StudentActivationInput): Promise<StudentActivationResult> => {
      try {
        const payload = await memberApi.activate(input);
        notify({
          type: 'success',
          title: 'Student Account Activated',
          message: 'Your password is set. Log in with your Student ID to open your dashboard.',
        });
        return { ok: true, email: payload.email, studentId: payload.studentId };
      } catch (error) {
        return {
          ok: false,
          error:
            error instanceof ApiError ? error.message : 'The membership service is unavailable. Please try again shortly.',
        };
      }
    },
    [notify]
  );

  const logoutStudent = useCallback(async () => {
    await memberApi.logout();
    setStudentSession(null);
    setMemberCard(null);
    setMemberApplication(null);
    notify({
      type: 'info',
      title: 'Your member session has ended securely.',
    });
  }, [notify]);

  const issueStudentCard = useCallback(
    async (input: StudentCardInput): Promise<StudentIdCard> => {
      try {
        const { card, application } = await memberApi.issueCard(input);
        setMemberCard(card);
        setMemberApplication(application);
        notify({
          type: 'success',
          title: 'Profile & Digital ID Saved',
          message: `Membership ID ${card.membershipId ?? card.cardNumber} has been updated with your latest details.`,
        });
        return card;
      } catch (error) {
        notify({
          type: 'error',
          title: 'Request failed',
          message:
            error instanceof Error ? error.message : 'The membership service could not complete that request.',
        });
        throw error;
      }
    },
    [notify]
  );

  const submitApplication = useCallback(
    async (input: SubmitApplicationInput) => {
      try {
        const { application } = await membershipApi.submit(input);
        notify({
          type: 'success',
          title: 'Application Submitted',
          message: `Reference ${application.referenceNumber} recorded with Pending status.`,
        });
        void refreshMembershipSummary();
        return { ok: true as const, application };
      } catch (error) {
        return {
          ok: false as const,
          error:
            error instanceof ApiError ? error.message : 'The membership service is unavailable. Please try again shortly.',
        };
      }
    },
    [notify, refreshMembershipSummary]
  );

  const updateApplication = useCallback(async (id: string, patch: Partial<MembershipApplication>) => {
    try {
      const updated = await adminApi.updateApplication(id, patch);
      setApplications((prev) => prev.map((item) => (item.id === id ? updated : item)));
      void refreshMembershipSummary();
      notify({ type: 'success', title: 'Application Updated' });
    } catch (error) {
      handleAdminApiError(error);
    }
  }, [handleAdminApiError, notify, refreshMembershipSummary]);

  const setApplicationStatus = useCallback(
    async (id: string, status: ApplicationStatus, adminNotes?: string, tier?: MembershipTier) => {
      try {
        const updated = await adminApi.updateApplication(id, { status, adminNotes, membershipTier: tier });
        setApplications((prev) => prev.map((item) => (item.id === id ? updated : item)));
        void refreshMembershipSummary();
        notify({
          type: 'success',
          title: `Application ${status}`,
          message:
            status === 'Approved'
              ? updated.membershipId
                ? `Applicant approved — membership ID ${updated.membershipId} issued automatically.`
                : 'Applicant approved — standard digital ID issued automatically.'
              : `Applicant status updated to ${status}.`,
        });
      } catch (error) {
        handleAdminApiError(error);
      }
    },
    [handleAdminApiError, notify, refreshMembershipSummary]
  );

  const deleteApplication = useCallback(async (id: string) => {
    try {
      await adminApi.deleteApplication(id);
      setApplications((prev) => prev.filter((item) => item.id !== id));
      void refreshMembershipSummary();
      notify({ type: 'info', title: 'Application Record Deleted' });
    } catch (error) {
      handleAdminApiError(error);
    }
  }, [handleAdminApiError, notify, refreshMembershipSummary]);

  const lookupApplication = useCallback(async (query: string) => {
    if (!query.trim()) return null;
    try {
      return await membershipApi.lookup(query);
    } catch {
      return null;
    }
  }, []);

  // Leadership
  const upsertLeadership = useCallback(
    (member: Omit<LeadershipMember, 'id'> & { id?: string }) => {
      void (async () => {
        try {
          let item: LeadershipMember;
          if (member.id) {
            const response = await contentApi.admin.updateContentItem('leadership', member.id, {
              ...member,
              id: member.id,
            } as never);
            item = response.item as unknown as LeadershipMember;
          } else {
            const response = await contentApi.admin.createContentItem('leadership', {
              ...member,
            } as never);
            item = response.item as unknown as LeadershipMember;
          }
          setLeadership((prev) => {
            if (member.id) return prev.map((i) => (i.id === member.id ? item : i));
            return [...prev, item];
          });
          notify({
            type: 'success',
            title: member.id ? 'Leadership Profile Updated' : 'Leadership Profile Added',
          });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const deleteLeadership = useCallback(
    (id: string) => {
      void (async () => {
        try {
          await contentApi.admin.deleteContentItem('leadership', id);
          setLeadership((prev) => prev.filter((item) => item.id !== id));
          notify({ type: 'info', title: 'Leadership Profile Removed' });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const toggleLeadershipVisibility = useCallback(
    (id: string) => {
      void (async () => {
        try {
          const target = leadership.find((item) => item.id === id);
          if (!target) return;
          const updated = { ...target, isPublished: target.isPublished === false };
          const response = await contentApi.admin.updateContentItem('leadership', id, updated as never);
          const item = response.item as unknown as LeadershipMember;
          setLeadership((prev) => prev.map((i) => (i.id === id ? item : i)));
          notify({
            type: 'success',
            title: updated.isPublished ? 'Leader Published to Website' : 'Leader Hidden from Website',
          });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify, leadership]
  );

  // News
  const upsertNews = useCallback(
    (article: Omit<NewsArticle, 'id' | 'slug' | 'createdAt' | 'updatedAt'> & { id?: string }) => {
      void (async () => {
        try {
          let item: NewsArticle;
          if (article.id) {
            const response = await contentApi.admin.updateContentItem('news', article.id, {
              ...article,
              id: article.id,
            } as never);
            item = response.item as unknown as NewsArticle;
          } else {
            const response = await contentApi.admin.createContentItem('news', {
              ...article,
            } as never);
            item = response.item as unknown as NewsArticle;
          }
          setNews((prev) => (article.id ? prev.map((i) => (i.id === article.id ? item : i)) : [item, ...prev]));
          notify({
            type: 'success',
            title: article.id ? 'News Article Updated' : 'News Article Created',
          });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const toggleNewsStatus = useCallback(
    (id: string) => {
      void (async () => {
        try {
          const target = news.find((item) => item.id === id);
          if (!target) return;
          const updated = { ...target, status: target.status === 'Published' ? 'Draft' : 'Published' };
          const response = await contentApi.admin.updateContentItem('news', id, updated as never);
          const item = response.item as unknown as NewsArticle;
          setNews((prev) => prev.map((i) => (i.id === id ? item : i)));
          notify({ type: 'success', title: 'Publication Status Updated' });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify, news]
  );

  const deleteNews = useCallback(
    (id: string) => {
      void (async () => {
        try {
          await contentApi.admin.deleteContentItem('news', id);
          setNews((prev) => prev.filter((item) => item.id !== id));
          notify({ type: 'info', title: 'News Article Deleted' });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  // Courses & Enrollments
  const upsertCourse = useCallback(
    (course: Omit<Course, 'id'> & { id?: string }) => {
      void (async () => {
        try {
          let item: Course;
          if (course.id) {
            const response = await contentApi.admin.updateContentItem('courses', course.id, {
              ...course,
              id: course.id,
            } as never);
            item = response.item as unknown as Course;
          } else {
            const response = await contentApi.admin.createContentItem('courses', {
              ...course,
            } as never);
            item = response.item as unknown as Course;
          }
          setCourses((prev) => (course.id ? prev.map((i) => (i.id === course.id ? item : i)) : [item, ...prev]));
          notify({
            type: 'success',
            title: course.id ? 'Course Updated' : 'Course Added',
          });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const deleteCourse = useCallback(
    (id: string) => {
      void (async () => {
        try {
          await contentApi.admin.deleteContentItem('courses', id);
          setCourses((prev) => prev.filter((item) => item.id !== id));
          notify({ type: 'info', title: 'Course Removed' });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const toggleCourseVisibility = useCallback(
    (id: string) => {
      void (async () => {
        try {
          const target = courses.find((item) => item.id === id);
          if (!target) return;
          const updated = { ...target, isPublished: target.isPublished === false };
          const response = await contentApi.admin.updateContentItem('courses', id, updated as never);
          const item = response.item as unknown as Course;
          setCourses((prev) => prev.map((i) => (i.id === id ? item : i)));
          notify({
            type: 'success',
            title: updated.isPublished ? 'Course Published to Website' : 'Course Hidden from Website',
          });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify, courses]
  );

  const enrollInCourse = useCallback(
    async (input: SubmitCourseEnrollmentInput) => {
      try {
        const { enrollment } = await contentApi.submitEnrollment({
          courseId: input.courseId,
          courseTitle: courses.find((c) => c.id === input.courseId)?.title ?? '',
          studentName: input.studentName.trim(),
          studentId: input.studentId.trim(),
          email: input.email.trim(),
          phone: input.phone.trim(),
          department: input.department.trim(),
          academicYear: input.academicYear,
          experienceLevel: input.experienceLevel,
          motivation: input.motivation.trim(),
        });
        setEnrollments((prev) => [enrollment, ...prev]);
        notify({
          type: 'success',
          title: 'Course Enrollment Recorded',
          message: `Reference ${enrollment.referenceNumber} (${enrollment.status}).`,
        });
        return { ok: true as const, enrollment };
      } catch (error) {
        const message = error instanceof ApiError ? error.message : 'The course registration service is unavailable.';
        return { ok: false as const, error: message };
      }
    },
    [courses, notify]
  );

  const updateEnrollmentStatus = useCallback(
    (id: string, status: CourseEnrollment['status']) => {
      void (async () => {
        try {
          const response = await contentApi.admin.updateEnrollmentStatus(id, status);
          const enrollment = response.enrollment;
          setEnrollments((prev) => prev.map((item) => (item.id === id ? enrollment : item)));
          notify({ type: 'success', title: `Enrollment marked ${status}` });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const deleteEnrollment = useCallback(
    (id: string) => {
      void (async () => {
        try {
          await contentApi.admin.deleteEnrollment(id);
          setEnrollments((prev) => prev.filter((item) => item.id !== id));
          notify({ type: 'info', title: 'Enrollment Record Deleted' });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  // Events & Registrations
  const upsertEvent = useCallback(
    (event: Omit<ClubEvent, 'id'> & { id?: string }) => {
      void (async () => {
        try {
          let item: ClubEvent;
          if (event.id) {
            const response = await contentApi.admin.updateContentItem('events', event.id, {
              ...event,
              id: event.id,
            } as never);
            item = response.item as unknown as ClubEvent;
          } else {
            const response = await contentApi.admin.createContentItem('events', {
              ...event,
            } as never);
            item = response.item as unknown as ClubEvent;
          }
          setEvents((prev) => (event.id ? prev.map((i) => (i.id === event.id ? item : i)) : [item, ...prev]));
          notify({
            type: 'success',
            title: event.id ? 'Event Updated' : 'Event Created',
          });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const deleteEvent = useCallback(
    (id: string) => {
      void (async () => {
        try {
          await contentApi.admin.deleteContentItem('events', id);
          setEvents((prev) => prev.filter((item) => item.id !== id));
          notify({ type: 'info', title: 'Event Deleted' });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const registerForEvent = useCallback(
    async (input: SubmitEventRegistrationInput) => {
      try {
        const { registration } = await contentApi.submitEventRegistration({
          eventId: input.eventId,
          eventTitle: events.find((e) => e.id === input.eventId)?.title ?? '',
          studentName: input.studentName.trim(),
          studentId: input.studentId.trim(),
          email: input.email.trim(),
          phone: input.phone.trim(),
          department: input.department.trim(),
          academicYear: input.academicYear,
          notes: input.notes.trim(),
        });
        setEventRegistrations((prev) => [registration, ...prev]);
        notify({
          type: 'success',
          title: 'Event Registration Confirmed',
          message: `Reference ${registration.referenceNumber} confirmed.`,
        });
        return { ok: true as const, registration };
      } catch (error) {
        const message = error instanceof ApiError ? error.message : 'The event registration service is unavailable.';
        return { ok: false as const, error: message };
      }
    },
    [events, notify]
  );

  const updateEventRegistrationStatus = useCallback(
    (id: string, status: EventRegistration['status']) => {
      void (async () => {
        try {
          const response = await contentApi.admin.updateEventRegistrationStatus(id, status);
          const registration = response.registration;
          setEventRegistrations((prev) => prev.map((item) => (item.id === id ? registration : item)));
          notify({ type: 'success', title: `Registration marked ${status}` });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const deleteEventRegistration = useCallback(
    (id: string) => {
      void (async () => {
        try {
          await contentApi.admin.deleteEventRegistration(id);
          setEventRegistrations((prev) => prev.filter((item) => item.id !== id));
          notify({ type: 'info', title: 'Event Registration Deleted' });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  // Projects
  const upsertProject = useCallback(
    (project: Omit<Project, 'id'> & { id?: string }) => {
      void (async () => {
        try {
          let item: Project;
          if (project.id) {
            const response = await contentApi.admin.updateContentItem('projects', project.id, {
              ...project,
              id: project.id,
            } as never);
            item = response.item as unknown as Project;
          } else {
            const response = await contentApi.admin.createContentItem('projects', {
              ...project,
            } as never);
            item = response.item as unknown as Project;
          }
          setProjects((prev) => (project.id ? prev.map((i) => (i.id === project.id ? item : i)) : [item, ...prev]));
          notify({
            type: 'success',
            title: project.id ? 'Project Updated' : 'Project Added',
          });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const deleteProject = useCallback(
    (id: string) => {
      void (async () => {
        try {
          await contentApi.admin.deleteContentItem('projects', id);
          setProjects((prev) => prev.filter((item) => item.id !== id));
          notify({ type: 'info', title: 'Project Deleted' });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  // Gallery
  const upsertGalleryItem = useCallback(
    (item: Omit<GalleryItem, 'id'> & { id?: string }) => {
      void (async () => {
        try {
          let updatedItem: GalleryItem;
          if (item.id) {
            const response = await contentApi.admin.updateContentItem('gallery', item.id, {
              ...item,
              id: item.id,
            } as never);
            updatedItem = response.item as unknown as GalleryItem;
          } else {
            const response = await contentApi.admin.createContentItem('gallery', {
              ...item,
            } as never);
            updatedItem = response.item as unknown as GalleryItem;
          }
          setGallery((prev) =>
            item.id ? prev.map((i) => (i.id === item.id ? updatedItem : i)) : [updatedItem, ...prev]
          );
          notify({
            type: 'success',
            title: item.id ? 'Gallery Item Updated' : 'Gallery Item Added',
          });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  const deleteGalleryItem = useCallback(
    (id: string) => {
      void (async () => {
        try {
          await contentApi.admin.deleteContentItem('gallery', id);
          setGallery((prev) => prev.filter((item) => item.id !== id));
          notify({ type: 'info', title: 'Gallery Item Removed' });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
  );

  // Contact Messages
  const submitContactMessage = useCallback(
    async (input: Omit<ContactMessage, 'id' | 'status' | 'submittedAt'>) => {
      try {
        const { message } = await contentApi.submitContactMessage(input);
        setContactMessages((prev) => [message, ...prev]);
        notify({
          type: 'success',
          title: 'Message Sent',
          message: 'Your inquiry has been submitted for JJUTEXA administrators to review.',
        });
        return message;
      } catch (error) {
        throw error;
      }
    },
    [notify]
  );

  const updateContactStatus = useCallback(
    (id: string, status: ContactMessage['status']) => {
      void (async () => {
        try {
          const response = await contentApi.admin.updateContactMessageStatus(id, status);
          const message = response.message;
          setContactMessages((prev) => prev.map((item) => (item.id === id ? message : item)));
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError]
  );

  const deleteContactMessage = useCallback(
    (id: string) => {
      void (async () => {
        try {
          await contentApi.admin.deleteContactMessage(id);
          setContactMessages((prev) => prev.filter((item) => item.id !== id));
          notify({ type: 'info', title: 'Contact Message Deleted' });
        } catch (error) {
          handleAdminApiError(error);
        }
      })();
    },
    [handleAdminApiError, notify]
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
      studentSession,
      memberCard,
      memberApplication,
      memberLoading,
      approvedMembersCount,
      applicationsLoading,
      toasts,
      notify,
      dismissToast,
      updateSettings,
      resetDemoData,
      login,
      logoutAdmin,
      changeAdminPassword,
      activateStudentAccount,
      logoutStudent,
      refreshStudentSession,
      issueStudentCard,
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
      studentSession,
      memberCard,
      memberApplication,
      memberLoading,
      approvedMembersCount,
      applicationsLoading,
      toasts,
      notify,
      dismissToast,
      updateSettings,
      resetDemoData,
      login,
      logoutAdmin,
      changeAdminPassword,
      activateStudentAccount,
      logoutStudent,
      refreshStudentSession,
      issueStudentCard,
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
