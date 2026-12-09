import React from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { ToastContainer } from './components/common/ToastContainer';
import { AppDataProvider } from './contexts/AppDataContext';
import { AdminLayout } from './layouts/AdminLayout';
import { PublicLayout } from './layouts/PublicLayout';
import { AboutPage } from './pages/About/AboutPage';
import { AdminApplicationsPage } from './pages/Admin/AdminApplicationsPage';
import { AdminCoursesPage } from './pages/Admin/AdminCoursesPage';
import { AdminEnrollmentsPage } from './pages/Admin/AdminEnrollmentsPage';
import { AdminEventRegistrationsPage } from './pages/Admin/AdminEventRegistrationsPage';
import { AdminEventsPage } from './pages/Admin/AdminEventsPage';
import { AdminGalleryPage } from './pages/Admin/AdminGalleryPage';
import { AdminLeadershipPage } from './pages/Admin/AdminLeadershipPage';
import { AdminLoginPage } from './pages/Admin/AdminLoginPage';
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
import { NewsDetailPage } from './pages/News/NewsDetailPage';
import { NewsPage } from './pages/News/NewsPage';
import { ProjectsPage } from './pages/Projects/ProjectsPage';

const NotFoundPage: React.FC = () => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
    <span className="font-display text-6xl font-extrabold text-[#F06427]">404</span>
    <h1 className="mt-3 font-display text-2xl font-bold text-[#111111]">Page Not Found</h1>
    <p className="mt-2 max-w-md text-sm text-[#6B7280]">
      The page you are looking for does not exist on the JJUTEXA web platform.
    </p>
    <Link
      to="/"
      className="mt-6 rounded-xl bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F06427]"
    >
      Back to Homepage
    </Link>
  </div>
);

export const App: React.FC = () => {
  return (
    <AppDataProvider>
      <BrowserRouter>
        <Routes>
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
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          {/* Admin Login */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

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
      </BrowserRouter>
      <ToastContainer />
    </AppDataProvider>
  );
};

export default App;
