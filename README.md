# Solari Sea Safari Dubai — Official Website & Booking Platform

Welcome! This repository contains the complete **Solari Sea Safari Dubai** web application — featuring the flagship **Full Day Experience (AED 500)** at JBR, Dubai, live slot availability, guest enquiry handling, and Stripe-verified online booking.

- **Home & Experience (`/`)** — Editorial showcase of the Full Day Experience, inclusions, 4-step coastal-to-camp journey, JBR meeting location, gallery, and verified FAQs.
- **Contact & Support (`/contact`)** — Direct JBR channels (Phone, WhatsApp, Email) and segmented enquiry forms (`General Enquiry`, `Booking Enquiry`, `Report an Issue`) stored in the database.
- **5-Step Checkout (`/checkout`)** — Live date & check-in slot selection (`10:00`, `15:00`, `16:00` GST), automatic AED total calculation, guest details, and server-verified Stripe payment confirmation.

---

## Inside This Folder

```text
.
├── prisma/
│   ├── schema.prisma   # Database schema (Slot, Booking, Enquiry)
│   └── seed.mjs        # Seeds 30 days of check-in slots (10:00, 15:00, 16:00 GST)
├── public/
│   └── assets/         # Optimized WebP photography for JBR, sea safari & beach camp
├── src/
│   ├── app/
│   │   ├── api/        # Backend routes (slots, bookings, payments, webhooks, enquiries, admin)
│   │   ├── checkout/   # 5-step booking & Stripe payment flow
│   │   ├── contact/    # Contact & Support page with 3 enquiry types
│   │   ├── globals.css # Brand design tokens (#FFFFFF, #101820, #167C91)
│   │   ├── layout.tsx  # Manrope font, OpenGraph, Twitter & SEO metadata
│   │   └── page.tsx    # Homepage & Schema.org JSON-LD structured data
│   ├── components/     # Header, Footer, and FAQ accordion
│   └── lib/            # Verified business config (site.ts), Prisma client, Stripe & Email helpers
├── .env.example        # Environment variables template
├── next.config.mjs     # Standalone Next.js configuration
├── package.json        # Dependencies and scripts
└── README.md           # You are reading this file
```

---

## Step-by-Step: Run on Your Computer (Local)

You need **Node.js (version 20 or newer)** installed on your computer.

### On Windows (PowerShell or Command Prompt)

1. Download or clone the repository:
   ```powershell
   git clone https://github.com/s1mple-2410/solari-sea-safari-web.git
   cd solari-sea-safari-web
   ```
2. Install dependencies:
   ```powershell
   npm.cmd install
   ```
3. Create your local environment file:
   ```powershell
   Copy-Item .env.example .env
   ```
4. Initialize the local SQLite database and seed 30 days of check-in slots:
   ```powershell
   npx.cmd prisma db push
   npm.cmd run db:seed
   ```
5. Start the local server:
   ```powershell
   npm.cmd run dev
   ```
6. Open in your browser:
   - **Website:** `http://localhost:3000`
   - **Contact & Support:** `http://localhost:3000/contact`
   - **Checkout:** `http://localhost:3000/checkout`

*(Tip: On Command Prompt (`cmd.exe`), you can type `npm` and `npx` instead of `npm.cmd` and `npx.cmd`.)*

---

### On Mac or Linux

1. Open Terminal and run:
   ```bash
   git clone https://github.com/s1mple-2410/solari-sea-safari-web.git
   cd solari-sea-safari-web
   npm install
   cp .env.example .env
   npx prisma db push
   npm run db:seed
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open `http://localhost:3000` in your browser.

---

## Settings File (`.env`) — Only What You Need

On your own computer, SQLite (`file:./dev.db`) works immediately out of the box. When enabling live payments, emails, or deploying online, configure these variables in `.env`:

| Name | Required? | Example | What it does |
|---|---|---|---|
| `DATABASE_URL` | Required | `file:./dev.db` | Local SQLite path (or `postgresql://...` in production) |
| `NEXT_PUBLIC_SITE_URL` | Needed when live | `https://solariseasafari.ae` | Public site URL used for SEO canonicals & metadata |
| `STRIPE_SECRET_KEY` | For card payments | `sk_live_...` / `sk_test_...` | Server-side Stripe API key (never exposed to browser) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | For card payments | `pk_live_...` / `pk_test_...` | Client-side Stripe Elements publishable key |
| `STRIPE_WEBHOOK_SECRET` | For Stripe webhooks | `whsec_...` | Verifies Stripe webhook signatures on `/api/webhooks/stripe` |
| `SMTP_HOST` / `SMTP_PORT` | Optional | `smtp.gmail.com` / `587` | SMTP server for booking confirmation emails |
| `SMTP_USER` / `SMTP_PASS` | Optional | `bookings@solariseasafari.ae` | SMTP login credentials (logs to console if unset) |
| `EMAIL_FROM` | Optional | `Solari Sea Safari <bookings@solariseasafari.ae>` | Sender address for confirmation emails |
| `ADMIN_TOKEN` | For Admin APIs | `your-secure-random-token` | Bearer token protecting `/api/admin/bookings` and `/api/admin/enquiries` |

> **Payment Security Note:** Booking confirmation never runs client-side or uses fake payment success. Bookings remain `PENDING` until Stripe PaymentIntent status is verified server-side via `/api/payments/verify` or `/api/webhooks/stripe`.

---

## Admin API Endpoints (Token-Protected)

Use `Authorization: Bearer <ADMIN_TOKEN>` to manage bookings and guest enquiries:

- `GET /api/admin/bookings` — List recent bookings
- `PATCH /api/admin/bookings` — Update booking status (`PENDING`, `CONFIRMED`, `CANCELLED`, `REFUNDED`)
- `GET /api/admin/enquiries` — List submitted general, booking, and issue enquiries

---

## How to Put It Online (Hosting Guides)

> **Database Note for Serverless Hosts:** Local SQLite (`file:./dev.db`) resets on serverless/ephemeral hosts like Vercel or Netlify. For production deployment, switch `provider = "postgresql"` in `prisma/schema.prisma`, set `DATABASE_URL` to a managed Postgres database (e.g., Supabase, Neon, RDS, or Cloud SQL), and run `npx prisma db push && npm run db:seed`.

### 1. Host on Vercel (Recommended)

1. Push this repository to GitHub.
2. Go to [Vercel.com](https://vercel.com), click **Add New Project**, and import `s1mple-2410/solari-sea-safari-web`.
3. Add your production environment variables (`DATABASE_URL`, `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_SITE_URL`, `ADMIN_TOKEN`).
4. Click **Deploy**.

### 2. Host on Netlify

1. Log in to [Netlify.com](https://app.netlify.com) and click **Add new site → Import from Git**.
2. Set **Build command** to `npm run build` and **Publish directory** to `.next`.
3. Add your environment variables under **Site configuration → Environment variables** and deploy.

### 3. Host on VPS / Docker / Railway / Render

On any Linux server (Ubuntu, DigitalOcean, Railway, Render) with Node 20+:

```bash
npm install
npx prisma db push
npm run db:seed
npm run build
npm run start
```

*(You can run it with **PM2** (`pm2 start npm --name solari -- start`) behind **Nginx** pointing your domain to port `3000`.)*

### 4. Host on cPanel (Node.js App)

1. Clone or upload this repository to your server folder (e.g., `/home/yourname/solari-sea-safari-web`).
2. Open **cPanel → Setup Node.js App** (Node 20 or 22) and point the Application Root to your folder.
3. Add your `.env` variables in cPanel's **Environment variables** section.
4. Run `npm install && npx prisma db push && npm run db:seed && npm run build` in cPanel Terminal, then restart the app.
