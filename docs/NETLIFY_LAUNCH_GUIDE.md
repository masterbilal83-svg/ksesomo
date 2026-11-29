# FRAMEKIT — 12-Step Netlify & Namecheap Launch Guide

Follow these 12 steps in order to take FRAMEKIT live on Netlify with Netlify Database (PostgreSQL), Netlify Blobs, and your Namecheap custom domain.

---

## Step 1: Verify Local Code Readiness
Before pushing, confirm all unit tests, TypeScript checks, and Next.js build checks pass locally:
- `npm test`
- `npm run typecheck`
- `npm run lint`

## Step 2: Push Repository to GitHub
Push your FRAMEKIT repository to GitHub (private or public). Make sure `.env` and `.local_*` directories remain untracked (already configured in `.gitignore`).

## Step 3: Create a New Site on Netlify
1. Log in to Netlify and choose **Add new site → Import an existing project**.
2. Select your GitHub repository.
3. Verify the build settings (pre-configured in `netlify.toml`):
   - **Build command**: `npx prisma generate && npm run build`
   - **Publish directory**: `.next` (handled automatically by Netlify's Next.js runtime)
   - **Node version**: `20`

## Step 4: Configure `SESSION_SECRET`
1. Generate a secure 32-byte secret locally in your terminal:
   ```bash
   openssl rand -hex 32
   ```
2. In Netlify → **Site configuration → Environment variables**, add:
   - **Key**: `SESSION_SECRET`
   - **Value**: the generated 64-character hex string
   - **Scopes**: Production, Deploy Previews, Branch deploys (or separate secrets per scope).

## Step 5: Enable Netlify Database (PostgreSQL)
1. In your Netlify site dashboard, open **Integrations** or **Database** and enable **Netlify Database (PostgreSQL)**.
2. Netlify automatically attaches `NETLIFY_DATABASE_URL`, `NETLIFY_DATABASE_URL_POOLED`, and `NETLIFY_DATABASE_URL_UNPOOLED` to your site environment variables.
3. Trigger a fresh site deploy so the site picks up `SESSION_SECRET` and the Netlify Database variables.

## Step 6: Run PostgreSQL Migrations & Seed Data
Using Netlify CLI linked to your site (`netlify link`), run the checked-in Prisma migrations and seed script against the Netlify Database connection:
```bash
netlify env:run -- npm run db:migrate
netlify env:run -- npm run db:seed
```
*(Alternatively, pass the unpooled PostgreSQL connection string from Netlify's Database panel as `DATABASE_URL` when running `npm run db:migrate` and `npm run db:seed` from a trusted terminal.)*

## Step 7: Verify Netlify Blobs
Netlify Blobs (`@netlify/blobs`) operates with zero manual API keys inside Netlify Functions and the Next.js server runtime. Once deployed on Netlify:
1. Check `GET https://<your-netlify-site>.netlify.app/api/health`.
2. Confirm `database.connected: true`, `integrations.blobsConfigured: true`, and `integrations.sessionSecretConfigured: true`.

## Step 8: Connect Your Custom Domain in Netlify
1. Go to **Domain management → Add a domain** in Netlify.
2. Enter your Namecheap domain (for example, `yourdomain.com`) and verify ownership if prompted.
3. Netlify will display the **exact DNS records** assigned to your site (either Netlify DNS nameservers OR External DNS `A` / `ALIAS` / `CNAME` targets). Keep this page open — **always use the exact values displayed in your Netlify dashboard**.

## Step 9: Configure Namecheap Advanced DNS
Option A — **Using Namecheap Advanced DNS (Recommended if keeping Namecheap email/DNS records)**:
1. Sign in to Namecheap → **Domain List → Manage → Advanced DNS**.
2. Remove conflicting parking/redirect records on `@` and `www`.
3. Add the exact apex record shown in Netlify Domain Management (typically an **ALIAS Record** or **A Record** for host `@` pointing to the exact target assigned by Netlify).
4. Add a **CNAME Record** for host `www` pointing to the exact Netlify site hostname assigned in Domain Management (e.g., `<your-site>.netlify.app`).

Option B — **Using Netlify DNS**:
- Copy the exact 4 Netlify nameserver hostnames shown in Netlify Domain Management into Namecheap → **Domain → Nameservers → Custom DNS**.

## Step 10: Provision HTTPS & Canonical Domain
1. Back in Netlify **Domain management → HTTPS**, click **Verify DNS configuration** once propagation completes.
2. Click **Provision certificate** (Let's Encrypt) and enable **Force HTTPS**.
3. Set `APP_URL` in Netlify Environment Variables to your canonical HTTPS domain (`https://yourdomain.com`), then trigger a deploy so `sitemap.xml`, `robots.txt`, and OpenGraph tags use your custom domain.

## Step 11: Register & Promote Your First Admin Account
1. Visit `https://yourdomain.com/en/register` and create your own account.
2. Promote your account to `ADMIN` from a trusted terminal using the CLI script:
   ```bash
   netlify env:run -- npm run db:promote-admin -- you@example.com
   ```
3. Visit `https://yourdomain.com/en/admin` while signed in to verify admin telemetry and moderation panels load cleanly.

## Step 12: Post-Launch Functional Smoke Check
Verify all four core creator pillars on your live HTTPS domain:
- **MY PAGE**: Upload avatar, edit bio & modular blocks, publish (`PUBLIC` / `UNLISTED` / `PRIVATE`), test Share/Copy/QR/vCard.
- **MY COLLECTIONS**: Create a collection with uploaded item thumbnail, reorder, verify on `/en/u/<username>`.
- **MY DROPS**: Create, edit, upload cover, publish, visit Drop URL and confirm live rendering.
- **MY ANALYTICS**: Visit your public link from another device/browser, refresh Analytics Studio, and confirm views/clicks/device/referrer counts increment in PostgreSQL.
