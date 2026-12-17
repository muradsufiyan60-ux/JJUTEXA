# JJUTEXA Website

The Jigjiga University Technological Explorers Association (JJUTEXA) public platform:
React + Vite + Tailwind frontend with a PostgreSQL-backed membership service
(Express + Drizzle ORM) for applications, approvals, student sign-in and digital ID cards.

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

| Role | Credentials |
| --- | --- |
| Approved student | `JJU/0101/16` · phone `911000001` |
| Approved student | `JJU/0102/17` · phone `911000002` |
| Pending applicant | `JJU/0104/14` · phone `911000004` |
| Administrator | `abdurehmankamal6` / `jjutexa6` |

Administrators can be overridden with the `ADMIN_ACCOUNTS` environment variable
(JSON array). See `.env.example`.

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
| `POST` | `/api/membership` | public | Submit a membership application |
| `POST` | `/api/member/login` | public | Student ID + registered phone |
| `GET` | `/api/member/session` | member cookie | Session, application and card |
| `POST` | `/api/member/logout` | member cookie | Revoke the session |
| `POST` | `/api/member/photo` | member cookie | Upload a profile photo (max 4 MB) |
| `PUT` | `/api/member/card` | member cookie | Update/issue the single ID card (approved only) |
| `POST` | `/api/admin/login` | public | Administrator sign-in |
| `GET` | `/api/admin/session` | admin cookie | Current administrator |
| `POST` | `/api/admin/logout` | admin cookie | Revoke the admin session |
| `GET` | `/api/admin/applications` | admin cookie | List applications |
| `PATCH` | `/api/admin/applications/:id` | admin cookie | Edit / approve / reject |
| `DELETE` | `/api/admin/applications/:id` | admin cookie | Delete an application |
| `POST` | `/api/admin/reset-membership-data` | admin cookie | Restore seeded demo records |

## Database

Drizzle schema: `server/db/schema.ts`; migrations: `server/db/migrations/`.

- `membership_applications` — one row per student (unique normalized student ID)
- `student_cards` — exactly one card per student (unique `student_id_key`); a
  standard ID is issued automatically when an application is approved
- `student_sessions` — hashed session tokens with expiry and revocation
- `admin_sessions` — hashed administrator session tokens
- `login_attempts` — persistent throttle for member and admin sign-in

Profile photos are stored on disk under `server/uploads/` (gitignored) and served at
`/uploads/...`.

## Security notes

- Sessions are random 256-bit tokens delivered as `httpOnly`, `SameSite=Lax` cookies;
  only their SHA-256 hashes are stored in PostgreSQL.
- Member sign-in requires an **approved** application and the phone number on record.
  Approval immediately issues the standard digital ID, and approval is re-checked on every
  member API request. Failed attempts lock the student ID for 60 seconds after five tries.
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
