# JJUTEXA — Jigjiga University Technological Explorers Association

> **Official Slogan:** *"Building a Brighter Future for the Next Generation."*

A complete, responsive, **frontend-only** React + TypeScript + Tailwind CSS web platform for **JJUTEXA** (Jigjiga University Technological Explorers Association), built around the official JJUTEXA establishment proposal, leadership directory, and national hackathon achievement materials.

---

## Important Prototype & Storage Disclaimer

This application is a **100% frontend prototype** with **no backend server or external database**:

- All structured records (membership applications, course enrollments, event registrations, news, courses, events, projects, leadership profiles, contact messages, and website settings) are stored in the user's **browser `localStorage`**.
- Uploaded images and videos (e.g., in Gallery, News, Courses, Leadership, or Logo Settings) are stored in **browser `IndexedDB`**.
- **Data is local to the specific browser and device.** Submitting a form on one device does not synchronize to another user's or administrator's device.
- **Admin authentication is for frontend demonstration only** and does not provide production-grade security.
- Before collecting real sensitive student records in production, connect the modular services under `src/services/` to a secure backend API and centralized database.

---

## Technology Stack

- **React 18** + **TypeScript**
- **Vite 6**
- **Tailwind CSS 3** (Brand palette: Primary Orange `#F06427`, Black `#111111`, White `#FFFFFF`, Light Gray `#F5F5F5`, Secondary Gray `#6B7280`)
- **React Router DOM v6**
- **Lucide React** icons
- **Browser `localStorage` & `IndexedDB`** with a clean service abstraction (`src/services/`) ready for future API integration

---

## Key Features

### Public Website
1. **Home (`/`)**: Hero showcase with official JJUTEXA seal, live local statistics, 3rd-place Haramaya Hackathon achievement spotlight, About & Mission/Vision, Objectives, Core Activities, Featured Courses, Latest News, Executive Leadership preview, Upcoming Events, and Membership CTA.
2. **About Us (`/about`)**: History & overview (Institute of Technology, Jigjiga University), Mission, Vision draft notice, Objectives, Detailed Goals, Core Values, Activities, Sustainability & Local Relevance, Organizational Structure & 5 Working Teams, Rules & Regulations (Code of Conduct, Event Participation, Financial Accountability, Conflict Resolution), Membership Tiers, and editorial items pending confirmation.
3. **Leadership (`/leadership`)**: Filterable Executive Committee and Working Team Heads cards featuring supplied office holders, prominent photo + duties modal, skills, and general leadership/confidentiality responsibilities.
4. **News & Achievements (`/news`, `/news/:id`)**: Search, category filters, featured spotlight (3rd Place at Cursor Inter-University Hackathon at Haramaya University with event photos), full article detail view, image lightbox, and related news.
5. **Courses & Training (`/courses`, `/courses/:id`)**: Currently open cohorts (**Full-Stack Web Development** and **AI Automation**) plus 11 upcoming digital skill tracks, syllabus details, and enrollment enforcing one Student ID, email, and phone number per course.
6. **Events & Activities (`/events`)**: Category & timeline filters, capacity tracking, interactive event registration modal, and registration status lookup.
7. **Projects Showcase (`/projects`)**: Category and status filters showcasing student-led software and community solutions.
8. **Gallery (`/gallery`)**: Photo & video gallery with category/media filters and full-screen keyboard-accessible lightbox modal.
9. **Membership Registration (`/membership`)**: Full 14-field registration form with validation, duplicate Student ID prevention, unique reference number generation (`JJUTEXA-2026-XXXX`), live Status Checker (`Pending`, `Approved`, `Rejected`), and Eligibility & Rules guide.
10. **Contact Us (`/contact`)**: Campus location, official email (`jjutexa@gmail.com`), confirmed phone (`+251 94 629 3933`), official social channels (Telegram, YouTube, TikTok), and contact inquiry form.

### Admin Portal (Prototype Console)
- **Admin Login (`/admin/login`)**: Protected login view with show/hide password toggle and no public admin registration.
  - **Configured Admin Emails:** `abdurehmankamal6@gmail.com`, `muradsufiyan6@gmail.com`
  - **Configured Password (for both):** `jjutexa6`
- **Admin Dashboard (`/admin/*`)**:
  - **Overview**: 10 real-time KPI cards from `localStorage`, 4 interactive SVG/responsive analytics charts, and the internal System & Storage Architecture overview.
  - **Membership Applications & Approved Members**: Search, filter by department/year/status, sort, paginate, view full details, approve/reject with notes and tier (`General Member` / `Active Member`), edit, delete, and export CSV.
  - **Full CRUD & Visibility Controls** for Leadership (Add, Edit, Upload Photo, Publish/Hide from public site), News (Publish/Draft toggle), Courses (Publish/Hide + status management), Course Enrollments (with CSV export), Events, Event Registrations (with CSV export), Projects, Gallery (with local IndexedDB image/video upload), Contact Messages Inbox, and Website Settings (plus **Reset Demo Data**).

---

## Project Structure

```text
public/
  logo/
    jjutexa-logo.jpg
    jjutexa-seal.png
  images/
    hackathon-award.jpg
    hackathon-haramaya.jpg
    hackathon-lab.jpg
    hackathon-leader.jpg
src/
  components/
    cards/
    charts/
    common/
    navigation/
  contexts/
    AppDataContext.tsx
  data/
    proposalContent.ts
    seedData.ts
  hooks/
    useResolvedMedia.ts
  layouts/
    AdminLayout.tsx
    PublicLayout.tsx
  pages/
    About/
    Admin/
    Contact/
    Courses/
    Events/
    Gallery/
    Home/
    Leadership/
    Membership/
    News/
    Projects/
  services/
    dataService.ts
    mediaDb.ts
    storage.ts
  styles/
    index.css
  types/
    index.ts
    models.ts
  utils/
    csv.ts
    date.ts
    id.ts
    validation.ts
  App.tsx
  main.tsx
```

---

## Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Type-check and build for production
npm run build

# 4. Preview production build
npm run preview
```
