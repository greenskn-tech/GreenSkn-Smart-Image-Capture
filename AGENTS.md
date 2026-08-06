# AGENTS.md

## Cursor Cloud specific instructions

### Repository

- **Canonical:** https://github.com/greenskn-tech/GreenSkn-Smart-Image-Capture
- **Push from agent:** `git push greenskn main` (requires Cursor GitHub App access to `greenskn-tech` org)
- **Manual push:** `./scripts/push-to-greenskn-tech.sh`

### Overview

GreenSkn is a monorepo in transition:

| Path | Role |
|------|------|
| `api/` | Express REST API (port 3000) — deploy to Vercel |
| `web/` | Next.js frontend (port 3001) — deploy to Vercel |
| `src/` + `server.ts` | Legacy Vite PWA — being migrated to `web/` |

Stack: Express + Next.js + Supabase PostgreSQL + central Google Drive (service account).

See `docs/DEVELOPMENT.md` for the full phased plan and locked architecture decisions.

### Running locally

```bash
npm install
cd web && npm install   # web is NOT an npm workspace (avoids Next hoisting issues)

npm run dev:api         # http://localhost:3000
npm run dev:web         # http://localhost:3001
npm run dev:legacy      # legacy Vite PWA on :3000 (don't run alongside dev:api)
```

**Both servers must be running** for login to work (`dev:api` + `dev:web` in separate terminals).

If `http://localhost:3001/login` is unreachable:

1. Start the web server: `npm run dev:web` (wait for `Ready`)
2. Confirm port 3001 is listening: `curl -I http://localhost:3001/login`
3. Ensure `web/.env.local` exists (copy `NEXT_PUBLIC_*` vars from root `.env`)
4. In Cursor Cloud / remote VMs, open the **Ports** panel and forward port **3001** (and **3000** for the API)
5. If you see `Cannot find module './NNN.js'`, stop the server, run `rm -rf web/.next`, restart `dev:web`

### Database

Requires `SUPABASE_DB_PASSWORD` or full `SUPABASE_DB_URL` (Session pooler URI from Supabase Dashboard):

```bash
npm run db:diagnose   # test connectivity / password
npm run db:migrate
npm run db:seed
```

If the cloud VM cannot reach Postgres (IPv6/pooler), paste `supabase/migrations/20260728120000_initial_schema.sql` into the **Supabase SQL Editor**, then run `npm run db:seed`.

**Important:** `.env` entries must be **uncommented** (`KEY=value`). Commented lines are ignored by dotenv.

### Auth (Phase 2)

- Google SSO via Supabase — any Google account allowed
- Login: `http://localhost:3001/login`

**Fix `Error 400: redirect_uri_mismatch` (Google Cloud Console):**

Google must allow Supabase’s callback URL — **not** `localhost:3001`.

1. [Google Cloud Console](https://console.cloud.google.com/) → **APIs & Services** → **Credentials**
2. Open the **OAuth 2.0 Client ID** used in Supabase (Web application)
3. **Authorized redirect URIs** — add exactly:
   ```
   https://ljhurcmujjamdtdvyfkp.supabase.co/auth/v1/callback
   ```
4. **Authorized JavaScript origins** (optional but recommended):
   ```
   http://localhost:3001
   https://ljhurcmujjamdtdvyfkp.supabase.co
   ```
5. Save, wait 1–2 minutes, retry login

**Supabase** (Dashboard → Authentication):

| Setting | Value |
|---------|--------|
| Providers → Google | Enabled, same Client ID + Secret as Google Cloud |
| URL Configuration → Site URL | `http://localhost:3001` |
| Redirect URLs | `http://localhost:3001/auth/callback` |

OAuth flow: App → Google → **Supabase callback** → `http://localhost:3001/auth/callback`

**Verified (July 2026):** After adding the Supabase callback URL in Google Cloud Console, "Continue with Google" reaches the Google account picker (no `redirect_uri_mismatch`). Completing sign-in requires a real Google account in the browser (use the Desktop pane in cloud VMs).

### Gotchas

- **Port conflict:** `dev:api` and `dev:legacy` both use port 3000 — only run one.
- **Next.js env:** `web/.env.local` must contain `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_API_URL`. Tmux sessions do not inherit Cursor secrets — copy from root `.env` or recreate the session.
- **Next.js:** Run from `web/` with its own `node_modules`; do not add `web` back to npm workspaces.
- **Webpack cache:** If `/login` shows `Cannot find module './NNN.js'`, stop `dev:web`, run `rm -rf web/.next`, restart.
- **Lint:** Root `npm run lint` typechecks legacy Vite `src/` (pre-existing errors). For the Next app use `cd web && npm run lint`. API has no lint script; `npm run build:api` typechecks via build.
- **Credentials:** `.env` is gitignored; use `.env.example` as template.

### Phase status (July 2026)

- Phase 0–1: Complete (schema, seed, read APIs)
- Phase 2: Google SSO + JWT-protected APIs + `/capture` page
- Phase 3: Google Drive upload via `POST /api/images/upload` (needs `GOOGLE_SERVICE_ACCOUNT_JSON`)
