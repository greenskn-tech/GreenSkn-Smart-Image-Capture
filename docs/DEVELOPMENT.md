# GreenSkn — Development Plan & Architecture

**Approved:** 28 July 2026

## Locked decisions

| Topic | Decision |
|-------|----------|
| Backend | Express on Vercel (`api/`) |
| Frontend | Next.js (`web/`) — migrating from Vite PWA at repo root |
| Database | Supabase PostgreSQL |
| Auth | Google Workspace SSO via Supabase (Phase 2) |
| Google Drive | Central org folder via **service account** |
| Offline queue | Deferred (post-v1) |

## Repository layout

```
api/              Express REST API (Vercel)
web/              Next.js PWA frontend (Vercel)
supabase/         SQL migrations
scripts/          db-migrate.ts, seed.ts
src/              Legacy Vite PWA (to be migrated → web/)
server.ts         Legacy unified dev server
```

## Phase status

| Phase | Status | Deliverables |
|-------|--------|--------------|
| 0 Foundations | **In progress** | Monorepo structure, env contract, Next.js scaffold |
| 1 Database & read APIs | **In progress** | Schema SQL, seed script, GET projects/trials/formulations |
| 2 Auth & RBAC | Pending | Supabase Google SSO, JWT middleware |
| 3 Google Drive | Pending | Service account upload to org folder |
| 4 Image upload API | Pending | POST /api/images/upload, history, search |
| 5 Audit & logging | Pending | Server-side audit_logs |
| 6 AI & config | Pending | Gemini, AiVisionView, admin settings |
| 7 Hardening & prod | Pending | E2E tests, Vercel deploy |

## Local development

```bash
# Terminal 1 — API
npm run dev:api

# Terminal 2 — Next.js
npm run dev:web

# Legacy Vite PWA (until migration complete)
npm run dev:legacy
```

### Database setup (one-time)

1. Add `SUPABASE_DB_PASSWORD` to `.env` (Supabase Dashboard → Settings → Database).
2. `npm run db:migrate`
3. `npm run db:seed`

## Credentials still required

| Credential | Phase | Notes |
|------------|-------|-------|
| `SUPABASE_DB_PASSWORD` | 1 | Apply migrations |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | 3 | Central Drive uploads; share root folder with SA email |
| `GOOGLE_CLIENT_SECRET` | 2 | Only if custom OAuth app (Supabase may manage SSO) |
| Google Workspace domain | 2 | Restrict SSO in Supabase Auth settings |
| `GEMINI_API_KEY` | 6 | Optional; simulated AI works without |
| `VERCEL_TOKEN` | 7 | CI/CD |

**Note:** `GOOGLE_CLIENT_ID` provided appeared malformed (`http://` prefix). Corrected to standard client ID format in `.env`; confirm in Google Cloud Console.

## API endpoints (implemented)

- `GET /api/health`
- `GET /api/projects`
- `GET /api/projects/:id`
- `GET /api/trials/:projectId`
- `GET /api/formulations/:trialId`
- `POST /api/ai/analyze-fruit`

Auth endpoints return `501` until Phase 2.
