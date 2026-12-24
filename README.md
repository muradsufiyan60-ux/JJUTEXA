# JJUTEXA Website

The Jigjiga University Technological Explorers Association (JJUTEXA) public platform:
React + Vite + Tailwind frontend with a PostgreSQL-backed membership service
(Express + Drizzle ORM) for applications, approvals, unified student/admin login
and digital ID cards.

## Tech stack

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS, React Router (HashRouter)
- **Membership API:** Express 4, TypeScript, `qrcode`, `multer`
- **Database:** PostgreSQL 16 (Docker), Drizzle ORM + Drizzle Kit
- **Exports:** `html-to-image` (high-resolution PNG) + `jsPDF` (credit-card-size PDF)

## Quick start

```bash
npm install
cp .env.example .env

# Start PostgreSQL, apply the Drizzle migration and load demo records
npm run db:setup

# Runs the API on :4000 and Vite on :5173 (Vite proxies /api and /uploads)
npm run dev
```

Open http://localhost:5173.

### Demo accounts

All seeded demo student accounts use the password **`Jjutexa2026!`**.

| Role | Email (fallback login) | Student ID | Phone |
| --- | --- | --- | --- |
| Approved student | `abdi.hassan@jju.edu.et` | `TEXA/0002/26` | `911000001` |
| Approved student | `hana.bekele@jju.edu.et` | `TEXA/0003/26` | `911000002` |
| Pending applicant | `selamawit.girma@jju.edu.et` | not issued until approval | `911000004` |

| Role | Credentials |
| --- | --- |
| Initial administrator | `jjutexa@gmail.com` / password supplied in `ADMIN_INITIAL_PASSWORD` |
| Legacy demo administrator | `abdurehmankamal6` / `jjutexa6` |

There is one unified Login page at `/login` for both roles. Approved students sign in
with their auto-generated **Student ID** (e.g., `TEXA/0001/26`) and password; their
registered university email remains accepted as a backward-compatible fallback.
Administrators sign in with their administrator email and password. The server detects
the account role, opens the matching session and redirects students to
`/student/dashboard` and administrators to `/admin`. A database-backed administrator whose
initial password has not been replaced yet is sent to `/admin/change-password` and cannot
use administrative APIs until the change succeeds.

The Student Dashboard loads the authenticated student's complete approved record —
profile photo, full name, Student ID, gender, department, course, phone, college,
academic year and membership details — from the database and lets them preview and
download their QR-coded digital membership card. Every member endpoint is scoped to the
session's own `studentIdKey`, so a student can only view or update their own record.

**Get Your ID** remains a separate eligibility/status journey at `/get-your-id`. Only
approved members can sign in; pending and rejected applications receive a clear access
message. Legacy `/student/login`, `/admin/login` and `/member/login` URLs redirect to
`/login`, and `/member` redirects to `/student/dashboard`.

### Initial administrator account

Set `ADMIN_INITIAL_PASSWORD` (and optionally `ADMIN_INITIAL_EMAIL`, which defaults to
`jjutexa@gmail.com`) in `.env`, then apply the migration and start the API:

```bash
npm run db:migrate
npm run server
```

At startup the API idempotently creates `jjutexa@gmail.com` with the `admin` role, stores
only a bcrypt hash, and sets `must_change_password = true`. The unique email constraint and
an existence check prevent duplicate administrator accounts. After the account exists the
environment password is ignored; the administrator must sign in through `/login` and
replace the initial password on first login before the Admin Console unlocks.

For existing deployments the legacy `ADMIN_ACCOUNTS` environment variable (JSON array,
using `passwordHash` for scrypt hashes or legacy plaintext `password`) and the built-in
scrypt-hashed demo administrators remain supported. See `.env.example`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | API (watch) + Vite together |
| `npm run server` | API only |
| `npm run build` | Typecheck frontend and server, then build Vite |
| `npm run preview` | Preview the production build (proxies the API) |
| `npm run typecheck` | Frontend + server TypeScript checks |
| `npm run db:up` / `db:down` | Start / stop the PostgreSQL container |
| `npm run db:generate` | Generate a migration from `server/db/schema.ts` |
| `npm run db:migrate` | Apply pending migrations |
| `npm run db:seed` | Seed the demo membership applications idempotently |
| `npm run db:setup` | `db:up` + `db:migrate` + `db:seed` |

## Membership API

| Method | Route | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/membership/summary` | public | Application counts |
| `GET` | `/api/membership/lookup?query=` | public | Status lookup by student ID or reference |
| `POST` | `/api/membership` | public | Submit a membership application (sets the student login password) |
| `POST` | `/api/auth/login` | public | Unified login for students (Student ID or email + password) and administrators (admin credentials); returns `role`, full student profile/card and dashboard `redirectTo` |
| `POST` | `/api/member/activate` | public | Set a password on an older approved record (Student ID + registered phone) |
| `GET` | `/api/member/session` | member cookie | Session, application and card |
| `POST` | `/api/member/logout` | member cookie | Revoke the session |
| `POST` | `/api/member/photo` | member cookie | Upload a profile photo stored in PostgreSQL (max 4 MB); returns `/api/photos/:id` |
| `GET` | `/api/photos/:id` | public | Serve a member profile photo stored in PostgreSQL |
| `PUT` | `/api/member/card` | member cookie | Update/issue the single ID card (approved only) |
| `POST` | `/api/member/login` | public | Legacy student-only login endpoint (retained for compatibility) |
| `POST` | `/api/admin/login` | public | Legacy administrator-only login endpoint (retained for compatibility) |
| `GET` | `/api/admin/session` | admin cookie | Current administrator |
| `POST` | `/api/admin/change-password` | admin cookie | Replace the current administrator password and rotate admin sessions |
| `POST` | `/api/admin/logout` | admin cookie | Revoke the admin session |
| `GET` | `/api/admin/applications` | admin cookie | List applications |
| `PATCH` | `/api/admin/applications/:id` | admin cookie | Edit / approve / reject (approval issues the standard card and permanent `TEXA/####/YY` membership ID) |
| `DELETE` | `/api/admin/applications/:id` | admin cookie | Delete an application |
| `GET` | `/api/admin/reports/approved-students` | admin cookie | Live approved roster (A–Z) with only Student ID, full name, gender, department and course for the PDF report |
| `POST` | `/api/admin/reset-membership-data` | admin cookie | Restore seeded demo records |

## Database

Drizzle schema: `server/db/schema.ts`; migrations: `server/db/migrations/`.

- `membership_applications` — one row per student (unique normalized student ID and
  case-insensitive unique university email); stores the scrypt `password_hash` and
  `password_updated_at` used for student login, plus the permanent unique
  `membership_id` assigned on approval
- `student_cards` — exactly one card per student (unique `student_id_key`); a
  standard ID is issued automatically when an application is approved and carries
  the same permanent `membership_id`
- `membership_id_counters` — one atomic per-year counter row backing sequential
  `TEXA/####/YY` membership IDs (resets numerically each calendar year)
- `student_sessions` — hashed session tokens with expiry and revocation
- `admin_accounts` — database-backed administrator accounts with unique email, role,
  bcrypt `password_hash`, active flag and `must_change_password` flag; the initial
  `jjutexa@gmail.com` row is bootstrapped once from environment variables
- `admin_sessions` — hashed administrator session tokens
- `login_attempts` — persistent throttle for unified student and administrator login

Profile photos are stored on disk under `server/uploads/` (gitignored) and served at
`/uploads/...`.

## Security notes

- Sessions are random 256-bit tokens delivered as `httpOnly`, `SameSite=Lax` cookies;
  only their SHA-256 hashes are stored in PostgreSQL.
- Student passwords are hashed with Node's `scrypt` using a fresh 16-byte random salt per
  account and stored as `scrypt$N$r$p$salt$hash`; verification uses a constant-time
  comparison. Password policy: 8–128 characters, at least one letter and one number, and
  not equal to the account email. Passwords are required when submitting a membership
  application and are never returned by the API.
- Administrator passwords for database-backed accounts are hashed with bcrypt (cost factor
  configurable via `ADMIN_BCRYPT_ROUNDS`, default 12; max 72 bytes). The initial password is
  read from `ADMIN_INITIAL_PASSWORD` on the server only, hashed before storage, and never
  returned by any API or included in frontend code. Changing the password revokes every
  existing admin session and issues a fresh one.
- Student login requires a matching Student ID (e.g., `TEXA/0001/26`) or registered
  university email, plus password, and then an **approved** application (pending/rejected
  accounts receive a distinct message). Approval immediately issues the standard digital
  ID, and approval is re-checked on every protected member API request. Failed login
  attempts are throttled per identifier and lock for 60 seconds after five failures.
- Membership IDs (`TEXA/0001/26`, then `TEXA/0002/26`, …, `TEXA/0001/27` in 2027) are
  generated only on the backend when an application is approved. A PostgreSQL counter row
  per calendar year is incremented atomically with `UPDATE … RETURNING`, and the ID column
  has a unique constraint, so simultaneous approvals can never receive the same ID. The ID
  is stored permanently on the application and card, is never reassigned or overwritten on
  later edits/re-approvals, and existing approved records are backfilled once at startup.
- The unified `/api/auth/login` endpoint detects the account role server-side. Administrator
  identifiers are matched first against `admin_accounts` (bcrypt) and then against legacy
  configured accounts (`ADMIN_ACCOUNTS` or built-in demo accounts, verified against scrypt
  hashes with a legacy plaintext `password` fallback for existing configuration). Failed
  credentials return a generic error and are throttled per account/identifier. On success,
  only the matching role session is issued and any opposite-role cookie is revoked and
  cleared. Database administrators flagged `must_change_password` receive `403
  PASSWORD_CHANGE_REQUIRED` from admin endpoints other than session, password change and
  logout until they replace the initial password.
- Role-based access control is enforced by separate cookie sessions and middleware:
  member endpoints require an approved student session (`/api/member/*`), while admin
  endpoints require an administrator session (`/api/admin/*`).
- Approved records created before password login existed can set a password once via
  `/login` → **Activate your account**, which verifies the student ID and the registered
  phone number before storing a hash. Accounts that already have a password cannot be
  re-activated.
- Admin membership endpoints require a server-issued admin session. The browser keeps a
  display-only admin session in `localStorage` for the dashboard UI, but every membership
  mutation is authorized by the cookie.
- Set `COOKIE_SECURE=true` when serving over HTTPS.
- The public status lookup intentionally mirrors the existing site behaviour (student ID or
  reference number). Treat reference numbers as sensitive.
- Other site content (news, courses, events, leadership, gallery, settings) still uses the
  existing browser-storage layer; only the membership + member portal slice is on PostgreSQL.

## Production

```bash
npm run build
NODE_ENV=production COOKIE_SECURE=true npm run server
```

The API serves `dist/` when it exists, so a single process can host the SPA and the API.
Put it behind an HTTPS reverse proxy and point `DATABASE_URL` at the Dockerised (or managed)
PostgreSQL instance.

### Vercel (frontend + API in one deployment)

The repository is ready to run as a complete app on Vercel:

- `vercel.json` builds the Vite frontend into `dist/`, routes every `/api/*` request to
  the single serverless function at `api/index.ts`, and keeps the SPA fallback.
- `api/index.ts` mounts the same Express app used by the local server.
- On the first API request (and after each cold start) the function applies pending
  Drizzle migrations, serialized with a PostgreSQL advisory lock, then bootstraps the
  initial administrator and standard member ID cards.
- Member profile photos are stored in PostgreSQL (`member_photos`), so uploads work on
  Vercel's read-only, ephemeral filesystem.
- Website content (settings, leadership, news, courses, events, projects, gallery items),
  course enrollments, event registrations, and contact messages are also stored in
  PostgreSQL. Public reads use `/api/content`; administrators read and update all
  records through `/api/admin/content` (plus the enrollment, registration, message, and
  settings endpoints). Media uploads for content use `POST /api/admin/media` and are
  served from `/api/photos/<id>`.

Set these environment variables in the Vercel project (Production and Preview):

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Public PostgreSQL URL (Neon, Supabase, Vercel Postgres, etc.; add `?sslmode=require` if required) |
| `ADMIN_INITIAL_EMAIL` | Initial administrator email (defaults to `jjutexa@gmail.com`) |
| `ADMIN_INITIAL_PASSWORD` | Initial administrator password (validated, stored only as a bcrypt hash, forced change on first login) |
| `ADMIN_INITIAL_DISPLAY_NAME` | Optional display name (defaults to `JJUTEXA Administrator`) |

`COOKIE_SECURE` is automatically enabled when `VERCEL=1`. Push to `main` and Vercel
builds `dist/` plus the API function; the local Docker database cannot be reached from
Vercel, so a hosted PostgreSQL database is required there.
