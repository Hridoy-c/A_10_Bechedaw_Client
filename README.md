# Bechedaw.com Web (`web/`)

Next.js 16 (App Router) frontend for Bechedaw.com built with React 19, strict TypeScript, Tailwind CSS 4, shadcn/Base UI, Sonner, Motion, and Better Auth.

## Tech Stack

- **Framework:** Next.js 16.5 (`cacheComponents: true`, `partialPrefetching: true`, `reactCompiler: true`)
- **UI & Styling:** React 19, Tailwind CSS 4, shadcn / Base UI (`@base-ui/react`), Lucide Icons, Sonner, Motion
- **Auth:** Better Auth (`better-auth`) with MongoDB adapter, email/password, Google & GitHub OAuth, and JWT (`15m`)
- **Type Safety & Lint:** TypeScript 5 (`strict: true`), ESLint 10 (`eslint-config-next`)

## Directory Structure

```text
web/src/
  app/
    (auth)/                 Login, register, forgot-password, reset-password
    (public)/               Home, browse-listings, categories, about, contact, terms,
                            become-seller, checkout, checkout/success
    (dashboard)/dashboard/
      buyer/                Overview, orders, order details, payments, reviews, wishlist, settings
      seller/               Overview, listings CRUD, pending shipments, sales, purchases,
                            reviews, wishlist, profile, application-status
      admin/                Overview, users, sellers, categories, listings, orders,
                            reviews, transactions, profile
    api/auth/[...all]/      Better Auth API handler
    unauthorized/           Access denied page
  components/
    auth/                   AuthShell, LoginForm, RegisterForm, SocialButtons, password reset forms
    public/                 Home sections, listing browse/details, categories, checkout, about, contact
    dashboard/              Role dashboards, tables, modals, notification center, sidebar/header
    shared/                 Navbar, Footer, newsletter UI
    ui/                     shadcn/Base UI primitives
  lib/
    auth.ts                 Better Auth server config (MongoDB, OAuth, JWT, password hooks)
    auth-client.ts          Better Auth React client
    api/                    Typed API clients for the Express backend
    actions/                Mutation helpers for the Express backend
    dashboard-session.ts    Server-side session & role guards
```

## Environment Variables

Copy `.env.example` to `.env` locally and fill in your values. Never commit `.env` files.

- `BETTER_AUTH_SECRET` — Secret key for Better Auth sessions/tokens
- `BETTER_AUTH_URL` — Canonical site URL (e.g. `http://localhost:3000` or Vercel URL)
- `NEXT_PUBLIC_APP_URL` — Public frontend URL
- `NEXT_PUBLIC_API_URL` — Express backend URL (e.g. `http://localhost:5000`)
- `MONGODB_URI` — MongoDB connection string (shared with Better Auth)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — Optional Google OAuth credentials
- `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` — Optional GitHub OAuth credentials
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL` — Optional Resend email credentials for password reset emails
- `NODE_ENV` — `development` | `production`

## Implementation Notes

- **Dashboard Route Guards:** Because `cacheComponents` and `partialPrefetching` are enabled in `next.config.ts`, every `(dashboard)` `page.tsx` calling `requireDashboardRole(...)` or `requireApprovedSeller()` exports `export const instant = false` (or wraps dynamic reads in `<Suspense>`).
- **React Compiler:** Avoid synchronous `setState` calls inside `useEffect` bodies (`react-hooks/set-state-in-effect`).
- **OAuth Callbacks:** Configure Google/GitHub OAuth callback URLs as `<BETTER_AUTH_URL>/api/auth/callback/google` and `<BETTER_AUTH_URL>/api/auth/callback/github`.

## Scripts

```powershell
cd web
npm install
npm run dev           # Start Next.js dev server (http://localhost:3000)
npm test              # Run route/helper tests
npx next typegen      # Generate Next.js route types
npx tsc --noEmit      # Run TypeScript type check
npm run lint          # Run ESLint
npm run build         # Create production build
```
