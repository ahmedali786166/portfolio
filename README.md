# Ahmed Alee — Developer Portfolio

Personal portfolio built with TanStack Start: dynamic projects and case studies, a working blog, résumé page, contact inquiries, privacy-friendly analytics and a private admin dashboard for managing all content.

**Live:** https://portfolio-ivory-eight-31.vercel.app

## Featured projects

- **HCM Lite** — Full-stack HR management platform with attendance, leave approvals, Pakistan tax payroll (PDF payslips), audit trail, and a Gemini AI assistant that speaks Roman Urdu. React + TypeScript + Express + Turso SQL. [Live](https://hacathon-test.vercel.app) · [Code](https://github.com/ahmedali786166/hacathon-test-)
- **Elevate Academy** — Responsive educational platform. [Live](https://elevate-academy-pink.vercel.app/)
- **Chatly** — WhatsApp-style real-time chat app with groups, status updates, channels and WebRTC calls. React + TypeScript + Firebase. [Live](https://chatly-rho-seven.vercel.app) · [Code](https://github.com/ahmedali786166/chatly)

## Stack

TanStack Start · TanStack Router · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion · Turso (libSQL over HTTP) · Vercel

## Features

- **Home** — hero, services, featured work, skills, AI showcase, open source, credentials, testimonials (hidden until real ones exist), FAQ, contact.
- **Work** — search, category/status filters, tags, recently updated strip, case studies with challenges/solutions, live and source links, view counter.
- **Blog** — listing with search/categories, article pages with reading time, markdown-lite rendering, publish/unpublish from admin.
- **Résumé** — experience, education, certifications, projects, currently learning, freelance availability, PDF download.
- **Admin** (`/admin`) — signed-cookie login, content CRUD for every collection, inquiry inbox, analytics, settings and GitHub featured repos. No public signup.
- **Contact** — validated form, honeypot + timing + rate limits, stored in the database and emailed through Resend when configured.
- **Analytics** — first-party page/project/post view events, salted daily visitor hashes, no raw IPs, DNT respected, `/admin` excluded.
- **SEO** — per-route metadata, JSON-LD, dynamic `sitemap.xml`, `robots.txt`, Open Graph.

## Development

```sh
npm i
npm run dev
```

Without a database the site runs on built-in default content and `/admin` reports it is not configured. To use the database locally, create `.env`:

```sh
DATABASE_FILE=.data/portfolio.sqlite
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD=choose-a-strong-password
SESSION_SECRET=at-least-32-random-characters
```

The local SQLite file is created and seeded automatically on first run.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `TURSO_DATABASE_URL` | Production DB | `libsql://…` URL from Turso |
| `TURSO_AUTH_TOKEN` | Production DB | Turso database auth token |
| `ADMIN_EMAIL` | Yes (admin) | Login email for `/admin` |
| `ADMIN_PASSWORD` | Yes (admin) | Login password for `/admin` |
| `SESSION_SECRET` | Yes (admin) | HMAC key for the signed session cookie (32+ chars) |
| `GITHUB_TOKEN` | Optional | Server-side GitHub API token; raises rate limits and enables the profile stats |
| `RESEND_API_KEY` | Optional | Sends inquiry notification emails |
| `CONTACT_TO_EMAIL` | Optional | Where inquiry emails are delivered |
| `RESEND_FROM` | Optional | Verified sender address for Resend |
| `DATABASE_FILE` | Local only | SQLite path for local development |

## Database

Tables: `projects`, `skills`, `services`, `posts`, `experience`, `education`, `certifications`, `testimonials`, `inquiries`, `analytics_events`, `settings`, `meta`. Schema and seeding live in `src/backend/db.ts`; all reads/writes go through `src/backend/repository.ts`. Admin CRUD metadata is in `src/lib/collections.ts`.

## Deployment

Push to `main` — Vercel builds and deploys automatically. Add the environment variables above in the Vercel project settings before relying on the database, admin, contact email or GitHub token.

## Contact

- GitHub: [@ahmedali786166](https://github.com/ahmedali786166)
- LinkedIn: [ahmed-ali](https://www.linkedin.com/in/ahmed-ali-ba53ba384)
- Email: ahmedalisohu3@gmail.com
