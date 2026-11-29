# FRAMEKIT — Production Pre-Launch & Post-Deploy Checklist

Use this checklist before and immediately after deploying FRAMEKIT to Netlify.

## 1. Environment & Secrets
- [ ] `SESSION_SECRET` is configured in Netlify Environment Variables (at least 32 random hex bytes).
- [ ] `NETLIFY_DATABASE_URL` / `NETLIFY_DATABASE_URL_POOLED` / `NETLIFY_DATABASE_URL_UNPOOLED` are attached via Netlify Database (PostgreSQL).
- [ ] `APP_URL` matches the canonical custom HTTPS domain (`https://yourdomain.com`) or relies on Netlify `URL`.
- [ ] No database secrets, sample credentials, or `.env` files are committed to Git.

## 2. Database & Schema
- [ ] PostgreSQL migrations applied cleanly (`npm run db:migrate`).
- [ ] Starter plans and theme definitions seeded (`npm run db:seed`).
- [ ] `/api/health` returns `ok: true`, `database.provider: "postgresql"`, `database.connected: true`.

## 3. Media Storage (Netlify Blobs)
- [ ] `/api/health` reports `integrations.blobsConfigured: true`.
- [ ] Avatar upload in **MY PAGE** uploads to Netlify Blobs and loads from `/api/media/...`.
- [ ] Collection item image upload and Drop cover image upload render cleanly on public pages.
- [ ] Deleting uploaded media removes the object from Netlify Blobs and PostgreSQL.

## 4. Authentication, Sessions & Security
- [ ] Registration (`/en/register` and `/ar/register`) creates account + initial profile in PostgreSQL.
- [ ] Session cookie `fk_session` sets `HttpOnly`, `SameSite=Lax`, and `Secure` over HTTPS.
- [ ] Password change in Account Settings (`/en/dashboard/settings`) updates password hash and revokes other sessions.
- [ ] First admin promoted via `npm run db:promote-admin -- <email>` and `/en/admin` requires `ADMIN`/`MODERATOR` role.
- [ ] Unauthenticated requests to `/api/collections`, `/api/drops`, `/api/profiles`, `/api/uploads`, `/api/analytics/summary` return `401`.

## 5. Core Creator Pillars & Privacy
- [ ] **MY PAGE**: Edit profile, toggle `PUBLIC` / `UNLISTED` / `PRIVATE`, test QR modal, copy link, and vCard download.
- [ ] **MY COLLECTIONS**: Create, edit, reorder, toggle visibility, and delete collections.
- [ ] **MY DROPS**: Create, edit, upload cover, publish/unpublish, and delete drops.
- [ ] **MY ANALYTICS**: Views, unique visitors, clicks, QR scans, collection/drop views, device & referrer breakdowns update in real time with `7d` / `30d` / `90d` filters.
- [ ] `UNLISTED` profiles & drops include `<meta name="robots" content="noindex, nofollow">` and require `?token=...` on profiles.
- [ ] `PRIVATE` profiles cannot be viewed publicly and are excluded from `/sitemap.xml` and `/explore`.

## 6. Domain, TLS & Bilingual UX
- [ ] Namecheap DNS resolves both apex (`@`) and `www` cleanly to Netlify.
- [ ] Netlify SSL/TLS certificate is active with Force HTTPS enabled.
- [ ] Both `/en` (LTR) and `/ar` (RTL) layouts render cleanly on mobile (`390px`) and desktop (`1440px`) without horizontal overflow.
