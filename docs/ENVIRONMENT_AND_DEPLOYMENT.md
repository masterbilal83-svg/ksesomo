# FRAMEKIT — Environment Variables & Deployment Architecture

FRAMEKIT runs on a Netlify-first architecture designed to minimize moving parts and avoid external infrastructure overhead.

## 1. Architecture Summary

| Layer | Technology | Runtime Behavior |
| :--- | :--- | :--- |
| Application Framework | Next.js 15 App Router | OpenNext / Netlify Next.js runtime |
| Database | Netlify Database (Managed PostgreSQL) | Accessed via Prisma ORM (`@prisma/client`) |
| Media & Image Storage | Netlify Blobs (`framekit-media` store) | Served securely via `/api/media/[...key]` |
| Authentication & Sessions | Scrypt + HMAC-SHA256 opaque cookie (`fk_session`) | Server-side PostgreSQL session validation + same-origin CSRF checks |
| Domain & TLS | Namecheap domain + Netlify DNS / External DNS | Automatic Let's Encrypt TLS managed by Netlify |

---

## 2. Environment Variables Matrix

### A. Netlify Production Variables (Minimal Setup)

| Variable | Required? | Source | Notes |
| :--- | :--- | :--- | :--- |
| `SESSION_SECRET` | **Yes** | Set manually in Netlify UI (`npx openssl rand -hex 32` or `openssl rand -hex 32`) | Minimum 32 hex bytes. Used for HMAC token hashing and daily privacy-preserving analytics visitor hashing. Missing `SESSION_SECRET` throws in production. |
| `NETLIFY_DATABASE_URL` | **Auto-injected** | Netlify Database integration | Automatically provisioned by Netlify when Netlify Database (PostgreSQL) is enabled for the site. |
| `NETLIFY_DATABASE_URL_POOLED` | **Auto-injected** | Netlify Database integration | Preferred pooled connection string for runtime serverless functions when available. |
| `NETLIFY_DATABASE_URL_UNPOOLED` | **Auto-injected** | Netlify Database integration | Direct PostgreSQL connection string used by `npm run db:migrate` and `npm run db:seed` via `scripts/run-prisma.mjs`. |
| `APP_URL` | Optional | Set manually if overriding Netlify `URL` | When omitted, FRAMEKIT automatically reads Netlify's built-in `URL` / `DEPLOY_PRIME_URL` env vars for canonical metadata, OpenGraph URLs, sitemap, and `robots.txt`. |

### B. Zero-Config Runtime Services (No Env Vars Needed)

- **Netlify Blobs**: Automatically authenticated inside Netlify Functions / Next.js server routes on Netlify (`NETLIFY_BLOBS_CONTEXT` / Netlify runtime). No S3 keys, buckets, or IAM secrets are required.
- **Email & Payments**: Intentionally disabled for initial launch. No SMTP server, email provider keys, or payment gateway secrets are required.

### C. Google AI Studio Preview vs. Netlify Production

| Environment | Database | Storage | Session Secret |
| :--- | :--- | :--- | :--- |
| **Google AI Studio Preview** (`NODE_ENV=development`) | No database connected (`503 DATABASE_UNAVAILABLE` on DB routes; demo showcase profiles and local Page Studio draft preview work cleanly) | Local dev directory fallback (`public/local_dev_uploads` / `.local_private_uploads`) | Ephemeral per-process CSPRNG fallback in memory |
| **Netlify Production** (`NODE_ENV=production`) | Netlify Database (PostgreSQL) via `NETLIFY_DATABASE_URL*` | Netlify Blobs (`framekit-media`) | **Strictly required** `SESSION_SECRET` env var |

---

## 3. Database Connection & Migration Helper

`scripts/run-prisma.mjs` resolves the database URL in priority order:

1. `NETLIFY_DATABASE_URL_UNPOOLED` (preferred for DDL/migrations)
2. `NETLIFY_DATABASE_URL`
3. `DATABASE_URL`

This lets you run `npm run db:migrate` and `npm run db:seed` seamlessly using `netlify dev` or Netlify CLI (`netlify env:get` / `netlify exec`) without duplicating connection strings.

---

## 4. Security & Cookie Notes

- Cookies are set with `httpOnly: true`, `sameSite: 'lax'`, `path: '/'`, and `secure: true` in production.
- State-changing API routes verify same-origin headers (`Origin` / `Sec-Fetch-Site`) via `verifySameOriginCsrf()`.
- Uploaded media is validated with magic-byte signatures (`validateUploadSignature`), stored under random UUID keys in Netlify Blobs, and served with `X-Content-Type-Options: nosniff`.
- Admin/Moderator privileges are assigned strictly via the CLI script `npm run db:promote-admin -- <email>` rather than an HTTP bootstrap endpoint.
