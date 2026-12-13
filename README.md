# BakeBox — Freshly Baked. Beautifully Delivered.

BakeBox is a full-stack luxury online bakery & patisserie e-commerce platform built for Pakistan with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL, Auth, Storage, RLS)**, **Recharts**, and **Zod**.

## Key Features

- **Luxury Storefront & Catalogue:** 10 bakery categories (Birthday Cakes, Wedding Cakes, Chocolate Cakes, Cupcakes, Cookies, Brownies, Donuts, Pastries, Cheesecakes, Customized Cakes), PKR pricing, search, category/price filtering, sorting, allergen & ingredient tags, and smart cake recommendations.
- **Custom Cake Designer:** Interactive bespoke builder (`1 lb`–`5 lb`), dynamic PKR pricing, reference image upload (validated JPG/PNG/WebP <= 5 MB), and unique request tracking numbers (`CC-XXXXXX`).
- **Gift Box Builder:** Curated keepsake hampers (`Petite 6`, `Signature 9`, `Grand 12`) with customizable treat counts and wax-sealed gift messages.
- **Persistent Cart & Server-Verified Checkout:** Persistent cart across refreshes, promo coupons, city-based chilled delivery fees, Cash on Delivery (COD), Direct Bank Transfer (IBFT/Raast with manual admin verification), and optional Safepay Pakistan server-verified gateway.
- **Live Order Tracking:** Verified lookup using Order ID + customer email/phone with a 6-stage baking and delivery timeline.
- **Customer Portal:** Supabase Auth signup/login/password reset, profile & address management, order history, custom cake request tracker, and wishlist.
- **Admin Dashboard:** Real database analytics with Recharts revenue trends, best sellers, product CRUD with image uploads, category management, order status updates, custom cake quotations/approvals, inventory management, coupon campaigns, payment verification, review moderation, and store/delivery settings.

## Quick Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase keys:
   ```bash
   cp .env.example .env.local
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Required Environment Variables

| Variable | Visibility | Where to Obtain |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Public | `http://localhost:3000` locally, or your `https://your-app.vercel.app` URL in production |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase Dashboard → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase Dashboard → Project Settings → API → `anon` `public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only** | Supabase Dashboard → Project Settings → API → `service_role` secret |
| `SAFEPAY_ENV` | Server-Only (Optional) | `sandbox` or `production` |
| `SAFEPAY_API_KEY` | Server-Only (Optional) | Safepay Merchant Dashboard → Developers |
| `SAFEPAY_SECRET_KEY` | Server-Only (Optional) | Safepay Merchant Dashboard → Developers |
| `SAFEPAY_WEBHOOK_SECRET` | Server-Only (Optional) | Safepay Webhook Signing Secret |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public (Optional) | WhatsApp support number without `+` (e.g. `923001234567`) |

> **Security Note:** Never prefix `SUPABASE_SERVICE_ROLE_KEY` or Safepay secrets with `NEXT_PUBLIC_` and never commit `.env.local`.

## Supabase Database & Storage Setup

Execute the migration files inside `supabase/migrations/` in order in the **Supabase SQL Editor** (or via Supabase CLI):

1. `supabase/migrations/001_initial_schema.sql` — Tables, indexes, constraints, triggers, and `store_settings`.
2. `supabase/migrations/002_rls_policies.sql` — Strict Row Level Security policies and `is_admin()` helper.
3. `supabase/migrations/003_storage_buckets.sql` — Storage buckets (`product-images`, `custom-cake-references`, `payment-receipts`) and policies.
4. `supabase/migrations/004_seed_data.sql` — Sample Pakistani catalogue categories, products, inventory, coupons (`BAKE10`, `SWEET500`), and clearly labeled sample reviews.

In **Supabase Dashboard → Authentication → URL Configuration**, add:
- Site URL: `http://localhost:3000` (and update to your Vercel URL after deploying)
- Redirect URLs: `http://localhost:3000/auth/callback` and `https://your-domain.vercel.app/auth/callback`

## Creating the First Admin Account

1. Sign up normally via `/register` with your owner email (e.g. `owner@bakebox.pk`).
2. Promote that account to `admin` either via:
   - **CLI script (recommended):**
     ```bash
     node --env-file=.env.local scripts/promote-admin.mjs owner@bakebox.pk
     ```
   - **Or Supabase SQL Editor:**
     ```sql
     UPDATE public.profiles SET role = 'admin' WHERE email = 'owner@bakebox.pk';
     ```
3. Sign in at `/login` and visit `/admin`.

## Scripts & Verification

```bash
npm test            # Run automated Vitest pricing & validation suite
npm run lint        # Run ESLint
npx tsc --noEmit    # Run strict TypeScript check
npm run build       # Run production Next.js build
```
