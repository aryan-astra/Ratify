# Ratify

**Archived.** This database course project is no longer maintained. The schema, web app and CLI remain available for study.

> A full-stack code change approval platform with role-based dashboards, review workflows, and MySQL-backed auditability.

![Next.js](https://img.shields.io/badge/Next.js-16.1.6-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19.2.3-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8+-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js&logoColor=white)

## UI preview

![Ratify login experience](public/ui-screenshot.png)

---

## What Ratify solves

Ratify helps teams review and approve code changes through a structured, transparent workflow:

- Developers submit change requests and track status.
- Managers review requests, inspect affected files, and approve or reject with comments.
- Senior managers get consolidated visibility into team-level metrics.
- Every action is persisted for traceability through database-backed records.

---

## Core features

| Area | Highlights |
|---|---|
| Authentication | Role-aware login flow for Developer, Manager, and Senior Manager users |
| Change request lifecycle | Submission, review, approval/rejection, and status tracking |
| Inspection experience | Detailed request view with commit and file-level context |
| Operational visibility | Manager and senior-manager dashboards with filtered views and stats |
| Data integrity | MySQL schema + migration scripts + typed server access layer |
| Developer tooling | Web app plus optional CLI workspace under `cli/` |

---

## Tech stack

- **Frontend:** Next.js (App Router), React, TypeScript
- **Backend:** Next.js API routes
- **Database:** MySQL (`mysql2`)
- **UI:** Component-driven UI with reusable primitives in `components/ui`

---

## Quick start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env.local` and update values for your machine:

```bash
cp .env.example .env.local
```

Required keys:

- `DB_HOST`
- `DB_PORT`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`

### 3. Initialize database

```bash
node setup-db.js
```

### 4. Run the app

```bash
npm run dev
```

Open: `http://localhost:3000`

---

## Available scripts

```bash
npm run dev      # start local dev server
npm run build    # production build
npm run start    # run built app
npm run lint     # lint codebase
```

---

## Project structure

```text
ratify/
├── app/                 # Next.js routes and API endpoints
├── components/          # Reusable UI components
├── lib/                 # Shared types, DB helpers, API helpers
├── database/            # Schema, seed, and migration SQL
├── scripts/             # Utility scripts (e.g., migration runner)
├── cli/                 # Optional CLI workspace
├── setup-db.js          # Database setup bootstrap
└── .env.example         # Environment template
```

---

## API surface (high level)

- `POST /api/auth/login`
- `POST /api/auth/signup`
- `GET /api/requests`
- `GET /api/requests/[id]`
- `POST /api/approvals/approve`
- `POST /api/approvals/reject`
- `GET /api/activity`
- `GET /api/hierarchy`
- `GET /api/user/hierarchy`
- `GET /api/senior-manager/stats`

---

## Production readiness notes

Before deploying:

1. Set production-grade DB credentials and secrets.
2. Run `npm run build` in CI.
3. Apply DB schema/migration scripts in a controlled release flow.
4. Keep only source and required runtime assets in version control.

