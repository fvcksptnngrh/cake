# Maisie Bakery

Maisie is a small-batch bakery storefront with a protected admin dashboard. The public page works with the local seed data immediately and upgrades to live content when Supabase is configured.

## Stack

- Vite + React
- `react-router-dom` for `/` and `/admin`
- Supabase Postgres, Auth, and Storage through `@supabase/supabase-js`
- Fraunces + DM Sans design system

## Local setup

1. Create a project at [supabase.com](https://supabase.com/).
2. Open the project’s SQL Editor and run the complete [`supabase/schema.sql`](./supabase/schema.sql) file. It creates the tables, RLS policies, public `bakery-images` bucket, seed products, gallery images, and site settings.
3. In Supabase Authentication → Users, create the single admin user with an email and password. Disable public sign-ups if this is a private admin workspace.
4. Copy `.env.example` to `.env` and add the project URL and anon key. The values are in Supabase Project Settings → API.

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

5. Install and run the app:

   ```bash
   npm install
   npm run dev
   ```

6. Open `/` for the storefront and `/admin` for the private dashboard. The admin route is protected by Supabase Auth and marked `noindex`.

## Deploy

Build with `npm run build`, then deploy the generated `dist` directory to Vercel, Netlify, Cloudflare Pages, or another static host. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the host’s environment variables. Configure the host for SPA fallback so `/admin` serves `index.html`.

## Admin capabilities

The dashboard supports product CRUD, availability and featured toggles, sort-order controls, gallery management, site settings, image preview/upload, client-side WebP compression (max 1600px), delete confirmations, toast feedback, and loading/error states. Product and gallery writes require an authenticated Supabase user through RLS; public clients only have `SELECT` access.

If Supabase is missing, unavailable, or has no public rows, the storefront falls back to `src/data/products.ts`, `src/config/site.ts`, and the local gallery seed so visitors still see a complete page.
