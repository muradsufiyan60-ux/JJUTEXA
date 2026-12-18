import type {
  AdminSession,
  MembershipApplication,
  StudentGender,
  StudentIdCard,
  StudentSession,
} from '../types';

/**
 * Browser client for the JJUTEXA membership API.
 *
 * The API is served from the same origin (`/api`) and authenticates with
 * httpOnly session cookies, so no credentials are ever stored in JavaScript.
 */

export class ApiError extends Error {
  status: number;
  retryAfter?: number;

  constructor(message: string, status: number, retryAfter?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  const response = await fetch(path, {
    credentials: 'same-origin',
    ...init,
    headers,
  });
  const data = (await response.json().catch(() => ({}))) as {
    error?: string;
    retryAfter?: number;
  };
  if (!response.ok) {
    throw new ApiError(
      data.error || 'The server could not complete that request.',
      response.status,
      data.retryAfter
    );
  }
  return data as T;
}

export interface StudentCardInput {
  studentId: string;
  fullName: string;
  gender: StudentGender;
  department: string;
  course: string;
  phone: string;
  photoUrl: string;
  college?: string;
}

export interface MemberAuthResponse {
  session: StudentSession;
  application: MembershipApplication;
  card: StudentIdCard | null;
}

export interface StudentLoginResult {
  ok: boolean;
  error?: string;
  session?: StudentSession;
  application?: MembershipApplication;
  card?: StudentIdCard | null;
}

export interface UnifiedAdminLoginResponse {
  role: 'admin';
  redirectTo: '/admin';
  session: AdminSession;
}

export interface UnifiedStudentLoginResponse extends MemberAuthResponse {
  role: 'student';
  redirectTo: '/student/dashboard';
}

export type UnifiedLoginResponse = UnifiedAdminLoginResponse | UnifiedStudentLoginResponse;

export interface UnifiedLoginResult {
  ok: boolean;
  role?: 'admin' | 'student';
  redirectTo?: string;
  error?: string;
}

export interface StudentActivationInput {
  studentId: string;
  phone: string;
  password: string;
}

export interface StudentActivationResult {
  ok: boolean;
  email?: string;
  error?: string;
}

export interface MembershipApplicationInput {
  fullName: string;
  studentId: string;
  gender?: MembershipApplication['gender'];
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

export interface MembershipSummary {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
}

export const authApi = {
  /** Unified login: the server detects whether the account is a student or admin. */
  login: (identifier: string, password: string): Promise<UnifiedLoginResponse> =>
    request<UnifiedLoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),
};

export const memberApi = {
  // Retained for older API clients; the app uses authApi.login.
  login: (email: string, password: string): Promise<MemberAuthResponse> =>
    request<MemberAuthResponse>('/api/member/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  activate: (input: StudentActivationInput): Promise<{ ok: boolean; email: string }> =>
    request<{ ok: boolean; email: string }>('/api/member/activate', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  getSession: (): Promise<MemberAuthResponse> =>
    request<MemberAuthResponse>('/api/member/session'),

  async getSessionOrNull(): Promise<MemberAuthResponse | null> {
    try {
      return await memberApi.getSession();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },

  logout: (): Promise<{ ok: boolean }> => request('/api/member/logout', { method: 'POST' }),

  issueCard: (
    input: StudentCardInput
  ): Promise<{ card: StudentIdCard; application: MembershipApplication }> =>
    request('/api/member/card', {
      method: 'PUT',
      body: JSON.stringify({
        fullName: input.fullName,
        gender: input.gender,
        department: input.department,
        course: input.course,
        phone: input.phone,
        photoUrl: input.photoUrl,
      }),
    }),

  uploadPhoto: async (file: File): Promise<string> => {
    const form = new FormData();
    form.append('photo', file);
    const data = await request<{ url: string }>('/api/member/photo', {
      method: 'POST',
      body: form,
    });
    return data.url;
  },
};

export const membershipApi = {
  summary: (): Promise<MembershipSummary> => request('/api/membership/summary'),

  submit: (input: MembershipApplicationInput): Promise<{ application: MembershipApplication }> =>
    request('/api/membership', {
      method: 'POST',
      body: JSON.stringify(input),
    }),

  async lookup(query: string): Promise<MembershipApplication | null> {
    try {
      const data = await request<{ application: MembershipApplication }>(
        `/api/membership/lookup?query=${encodeURIComponent(query)}`
      );
      return data.application;
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return null;
      throw error;
    }
  },
};

export const adminApi = {
  // Retained for older API clients; the app uses authApi.login.
  login: (identifier: string, password: string): Promise<AdminSession> =>
    request<{ session: AdminSession }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }).then((data) => data.session),

  getSession: (): Promise<AdminSession> =>
    request<{ session: AdminSession }>('/api/admin/session').then((data) => data.session),

  async getSessionOrNull(): Promise<AdminSession | null> {
    try {
      return await adminApi.getSession();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },

  logout: (): Promise<{ ok: boolean }> => request('/api/admin/logout', { method: 'POST' }),

  listApplications: (): Promise<MembershipApplication[]> =>
    request<{ applications: MembershipApplication[] }>('/api/admin/applications').then(
      (data) => data.applications
    ),

  updateApplication: (
    id: string,
    patch: Partial<MembershipApplication>
  ): Promise<MembershipApplication> =>
    request<{ application: MembershipApplication }>(`/api/admin/applications/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }).then((data) => data.application),

  deleteApplication: (id: string): Promise<{ ok: boolean }> =>
    request(`/api/admin/applications/${id}`, { method: 'DELETE' }),

  resetMembershipData: (): Promise<{ ok: boolean; seeded: number }> =>
    request('/api/admin/reset-membership-data', { method: 'POST' }),
};
