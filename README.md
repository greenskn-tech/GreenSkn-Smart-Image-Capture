# GreenSkn-Smart-Image-Capture

Agricultural R&D PWA for capturing fruit specimen photos, optimizing them (1600×1200 JPEG), uploading to a central Google Drive folder, and storing metadata in Supabase PostgreSQL.

## Stack

- **API:** Express (`api/`) — port 3000
- **Web:** Next.js (`web/`) — port 3001
- **Database:** Supabase PostgreSQL
- **Auth:** Google SSO via Supabase
- **Storage:** Google Drive (service account)

## Quick start

```bash
npm install
cd web && npm install

npm run dev:api   # http://localhost:3000
npm run dev:web   # http://localhost:3001
```

Copy `.env.example` to `.env` and `web/.env.local` with your Supabase and Google credentials.

See `AGENTS.md` and `docs/DEVELOPMENT.md` for full setup.
