# Dhaga — a Nepali clothing brand

Full-stack store: **Next.js 16** frontend + **Express 5 / Drizzle / PostgreSQL** API, with
email-password and Google sign-in.

```
Frontend/   Next.js app (http://localhost:3000)
Backend/    Express API  (http://localhost:8000/api)
```

## Quick start

Requirements: Node 20+, Docker Desktop.

```bash
# 1. Backend
cd Backend
cp .env.example .env          # fill in secrets (see below)
npm install
npm run db:up                 # starts Postgres in Docker
npm run db:migrate            # creates tables
npm run dev                   # http://localhost:8000

# 2. Frontend (new terminal)
cd Frontend
cp .env.example .env.local
npm install
npm run dev                   # http://localhost:3000
```

Health check: `GET http://localhost:8000/api/health`

## Environment

| File | Variable | Notes |
| --- | --- | --- |
| `Backend/.env` | `DATABASE_URL`, `POSTGRES_PASSWORD` | Must use the same password. URL-encode special characters (`@` → `%40`). |
| | `JWT_SECRET` | ≥ 32 chars. `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| | `FRONTEND_URL` | Allowed CORS origin and where OAuth redirects back to. |
| | `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_REDIRECT_URI` | See Google setup below. |
| | `ARCJET_KEY`, `ARCJET_MODE` | Optional. `DRY_RUN` logs instead of blocking (useful for curl/Postman). |
| `Frontend/.env.local` | `NEXT_PUBLIC_API_URL` | e.g. `http://localhost:8000/api`. |
| | `NEXT_PUBLIC_EMAILJS_*` | Contact form. |

> Everything prefixed `NEXT_PUBLIC_` is shipped to the browser — never put secrets in `Frontend/.env.local`.

## Authentication

- The API issues a **JWT in an httpOnly cookie** (`jwt`) — it is never readable from JavaScript.
- `POST /api/user/register` · `POST /api/user/login` · `POST /api/user/logout` · `GET /api/user/me`
- Admin-only routes: `POST/PUT/DELETE /api/product` and `/api/category`.
- Make a user an admin:
  ```bash
  docker compose exec db psql -U clothing-drizzle -d clothing -c "update users set role='admin' where email='you@example.com';"
  ```

### Google sign-in

1. Google Cloud Console → APIs & Services → Credentials → OAuth client (Web application).
2. **Authorised redirect URI:** `http://localhost:8000/api/user/google/callback` (must equal `GOOGLE_REDIRECT_URI`).
3. Put the client ID/secret in `Backend/.env`.

Flow: frontend → `GET /api/user/google` (sets state + PKCE cookie) → Google → `/api/user/google/callback`
→ cookie set → redirected to `/account` (or `/admin` for admins). Accounts are linked by verified email.

### Production notes

- Set `NODE_ENV=production`: cookies become `Secure; SameSite=None` (required when frontend and API are on different domains) and the API must be served over HTTPS.
- Update `FRONTEND_URL`, `GOOGLE_REDIRECT_URI` and `NEXT_PUBLIC_API_URL` to the real domains.
