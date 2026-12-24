import React from 'react';
import { HashRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from './components/common/ToastContainer';
import { AppDataProvider } from './contexts/AppDataContext';
import { AdminLayout } from './layouts/AdminLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AboutPage } from './pages/About/AboutPage';
import { LoginPage } from './pages/Auth/LoginPage';
import { AdminApplicationsPage } from './pages/Admin/AdminApplicationsPage';
import { AdminChangePasswordPage } from './pages/Admin/AdminChangePasswordPage';
import { AdminCoursesPage } from './pages/Admin/AdminCoursesPage';
import { AdminEnrollmentsPage } from './pages/Admin/AdminEnrollmentsPage';
import { AdminEventRegistrationsPage } from './pages/Admin/AdminEventRegistrationsPage';
import { AdminEventsPage } from './pages/Admin/AdminEventsPage';
import { AdminGalleryPage } from './pages/Admin/AdminGalleryPage';
import { AdminLeadershipPage } from './pages/Admin/AdminLeadershipPage';
import { AdminMessagesPage } from './pages/Admin/AdminMessagesPage';
import { AdminNewsPage } from './pages/Admin/AdminNewsPage';
import { AdminOverviewPage } from './pages/Admin/AdminOverviewPage';
import { AdminProjectsPage } from './pages/Admin/AdminProjectsPage';
import { AdminSettingsPage } from './pages/Admin/AdminSettingsPage';
import { ContactPage } from './pages/Contact/ContactPage';
import { CourseDetailPage } from './pages/Courses/CourseDetailPage';
import { CoursesPage } from './pages/Courses/CoursesPage';
import { EventsPage } from './pages/Events/EventsPage';
import { GalleryPage } from './pages/Gallery/GalleryPage';
import { HomePage } from './pages/Home/HomePage';
import { LeadershipPage } from './pages/Leadership/LeadershipPage';
import { MembershipPage } from './pages/Membership/MembershipPage';
import { GetYourIdPage } from './pages/Member/GetYourIdPage';
import { StudentDashboardPage } from './pages/Member/StudentDashboardPage';
import { NewsDetailPage } from './pages/News/NewsDetailPage';
import { NewsPage } from './pages/News/NewsPage';
import { ProjectsPage } from './pages/Projects/ProjectsPage';

const NotFoundPage: React.FC = () => (
  <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-20 text-center">
    <span className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-[#EEF5FF] font-display text-3xl font-extrabold text-[#3B8BFF] ring-1 ring-[#3B8BFF]/15">
      404
    </span>
    <h1 className="mt-6 font-display text-3xl font-bold text-[#0B1F3B]">Page not found</h1>
    <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5B6B7F]">
      The page you are looking for does not exist or may have been moved. Let’s get you back on track.
    </p>
    <Link
      to="/"
      className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3B] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#3B8BFF] hover:-translate-y-0.5"
    >
      Back to Homepage
    </Link>
  </div>
);

export const App: React.FC = () => {
  return (
    <AppDataProvider>
      <HashRouter>
        <Routes>
          {/* Unified Login for students and administrators */}
          <Route path="/login" element={<LoginPage />} />

          {/* Legacy login URLs redirect to the unified Login page */}
          <Route path="/admin/login" element={<Navigate to="/login" replace />} />
          <Route path="/student/login" element={<Navigate to="/login" replace />} />
          <Route path="/member/login" element={<Navigate to="/login" replace />} />
          <Route path="/member" element={<Navigate to="/student/dashboard" replace />} />

          {/* Public Pages */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/leadership" element={<LeadershipPage />} />
            <Route path="/news" element={<NewsPage />} />
            <Route path="/news/:id" element={<NewsDetailPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route path="/events" element={<EventsPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/membership" element={<MembershipPage />} />
            <Route path="/get-your-id" element={<GetYourIdPage />} />
            <Route path="/student/dashboard" element={<StudentDashboardPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Administrator password change (also used for mandatory first-login change) */}
          <Route path="/admin/change-password" element={<AdminChangePasswordPage />} />

          {/* Protected Admin Dashboard */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="applications" element={<AdminApplicationsPage mode="all" />} />
            <Route path="members" element={<AdminApplicationsPage mode="approved" />} />
            <Route path="leadership" element={<AdminLeadershipPage />} />
            <Route path="news" element={<AdminNewsPage />} />
            <Route path="courses" element={<AdminCoursesPage />} />
            <Route path="enrollments" element={<AdminEnrollmentsPage />} />
            <Route path="events" element={<AdminEventsPage />} />
            <Route path="event-registrations" element={<AdminEventRegistrationsPage />} />
            <Route path="projects" element={<AdminProjectsPage />} />
            <Route path="gallery" element={<AdminGalleryPage />} />
            <Route path="messages" element={<AdminMessagesPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </HashRouter>
      <ToastContainer />
    </AppDataProvider>
  );
};

export default App;
