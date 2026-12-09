export const STORAGE_KEYS = {
  INITIALIZED: 'jjutexa_v2_initialized',
  SETTINGS: 'jjutexa_v2_settings',
  APPLICATIONS: 'jjutexa_v2_applications',
  LEADERSHIP: 'jjutexa_v2_leadership',
  NEWS: 'jjutexa_v2_news',
  COURSES: 'jjutexa_v2_courses',
  ENROLLMENTS: 'jjutexa_v2_enrollments',
  EVENTS: 'jjutexa_v2_events',
  EVENT_REGISTRATIONS: 'jjutexa_v2_event_registrations',
  PROJECTS: 'jjutexa_v2_projects',
  GALLERY: 'jjutexa_v2_gallery',
  CONTACT_MESSAGES: 'jjutexa_v2_contact_messages',
  ADMIN_SESSION: 'jjutexa_v2_admin_session',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors
  }
}
