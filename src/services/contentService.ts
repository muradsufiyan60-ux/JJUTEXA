import { request } from './memberService';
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
} from '../types';

export type ContentCollectionName = 'leadership' | 'news' | 'courses' | 'events' | 'projects' | 'gallery';

export interface PublicContent {
  settings: WebsiteSettings;
  leadership: LeadershipMember[];
  news: NewsArticle[];
  courses: Course[];
  events: ClubEvent[];
  projects: Project[];
  gallery: GalleryItem[];
  enrollments: CourseEnrollment[];
  eventRegistrations: EventRegistration[];
  contactMessages: ContactMessage[];
  courseCounts: Record<string, number>;
  eventCounts: Record<string, number>;
}

export interface AdminContent extends PublicContent {}

export interface ContentMutationItem {
  id: string;
  [key: string]: unknown;
}

export interface ContentMutationResponse {
  item: ContentMutationItem;
}

export const contentApi = {
  getPublic: (): Promise<PublicContent> =>
    request<PublicContent>('/api/content'),

  lookupEnrollments: (query: string): Promise<{ enrollments: CourseEnrollment[] }> =>
    request<{ enrollments: CourseEnrollment[] }>(
      `/api/content/enrollments/lookup?query=${encodeURIComponent(query)}`
    ),

  lookupEventRegistrations: (query: string): Promise<{ registrations: EventRegistration[] }> =>
    request<{ registrations: EventRegistration[] }>(
      `/api/content/event-registrations/lookup?query=${encodeURIComponent(query)}`
    ),

  submitEnrollment: (input: Omit<CourseEnrollment, 'id' | 'referenceNumber' | 'status' | 'enrolledAt'>): Promise<{ enrollment: CourseEnrollment }> =>
    request<{ enrollment: CourseEnrollment }>('/api/content/enrollments', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  submitEventRegistration: (input: Omit<EventRegistration, 'id' | 'referenceNumber' | 'status' | 'registeredAt'>): Promise<{ registration: EventRegistration }> =>
    request<{ registration: EventRegistration }>('/api/content/event-registrations', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  submitContactMessage: (
    input: Omit<ContactMessage, 'id' | 'status' | 'submittedAt'>
  ): Promise<{ message: ContactMessage }> =>
    request<{ message: ContactMessage }>('/api/content/contact', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  admin: {
    get: (): Promise<AdminContent> => request<AdminContent>('/api/admin/content'),

    updateSettings: (settings: WebsiteSettings): Promise<{ settings: WebsiteSettings }> =>
      request<{ settings: WebsiteSettings }>('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      }),

    createContentItem: (
      collection: ContentCollectionName,
      item: ContentMutationItem
    ): Promise<ContentMutationResponse> =>
      request<ContentMutationResponse>(`/api/admin/content/${collection}`, {
        method: 'POST',
        body: JSON.stringify(item),
      }),

    updateContentItem: (
      collection: ContentCollectionName,
      id: string,
      item: ContentMutationItem
    ): Promise<ContentMutationResponse> =>
      request<ContentMutationResponse>(`/api/admin/content/${collection}/${id}`, {
        method: 'PUT',
        body: JSON.stringify(item),
      }),

    deleteContentItem: (collection: ContentCollectionName, id: string): Promise<{ ok: boolean }> =>
      request<{ ok: boolean }>(`/api/admin/content/${collection}/${id}`, {
        method: 'DELETE',
      }),

    updateEnrollmentStatus: (id: string, status: string): Promise<{ enrollment: CourseEnrollment }> =>
      request<{ enrollment: CourseEnrollment }>(`/api/admin/enrollments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),

    deleteEnrollment: (id: string): Promise<{ ok: boolean }> =>
      request<{ ok: boolean }>(`/api/admin/enrollments/${id}`, { method: 'DELETE' }),

    updateEventRegistrationStatus: (id: string, status: string): Promise<{ registration: EventRegistration }> =>
      request<{ registration: EventRegistration }>(`/api/admin/event-registrations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),

    deleteEventRegistration: (id: string): Promise<{ ok: boolean }> =>
      request<{ ok: boolean }>(`/api/admin/event-registrations/${id}`, { method: 'DELETE' }),

    updateContactMessageStatus: (
      id: string,
      status: string
    ): Promise<{ message: ContactMessage }> =>
      request<{ message: ContactMessage }>(`/api/admin/contact-messages/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),

    deleteContactMessage: (id: string): Promise<{ ok: boolean }> =>
      request<{ ok: boolean }>(`/api/admin/contact-messages/${id}`, { method: 'DELETE' }),

    resetContentData: (): Promise<{ ok: boolean }> =>
      request<{ ok: boolean }>('/api/admin/reset-content-data', { method: 'POST' }),
  },

  uploadMedia: async (file: File): Promise<string> => {
    const form = new FormData();
    form.append('file', file);
    const data = await request<{ url: string }>('/api/admin/media', {
      method: 'POST',
      body: form,
    });
    return data.url;
  },
};
