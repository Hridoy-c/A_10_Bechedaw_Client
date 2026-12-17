<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Bechedaw.com web — local agent rules

## Scope

- These rules apply only inside `web/`. The root `../AGENTS.md` remains authoritative for the whole project.
- `web/` is the Next.js frontend. Authentication, authorization, ownership, server validation and payment-state confirmation belong in `api/`; browser code is UX only.

## What you can use

### Already available — no new install without owner approval

- `next@16.5.2`, `react@19.3.1`, `react-dom@19.3.1`, TypeScript strict mode, Tailwind CSS `4.3.3`, ESLint `10`.
- The `@/*` path alias for `src/*`.
- Packages already listed in `web/package.json`, including `lucide-react`, `@base-ui/react`, `@shadcn/react`, `class-variance-authority`, `cmdk`, `date-fns`, `embla-carousel-react`, `input-otp`, `react-day-picker`, `react-resizable-panels`, `recharts`, `shiki`, `tw-animate-css`, `motion`, `better-auth`, `@better-auth/mongo-adapter` and `mongodb`.
- Existing project code under `src/app`, `src/components`, `src/lib` and `src/hooks`, plus the tokens in `src/app/globals.css`.
- Existing scripts: `npm run dev`, `npm run build`, `npm run lint`; use `npx tsc --noEmit` only when a separate typecheck is needed.
- Next.js guides in `node_modules/next/dist/docs/` — read the relevant guide before writing Next.js code.

### Environment and secrets

- A server component may read only the presence of an env var, for example `Boolean(process.env.GOOGLE_CLIENT_ID)`, and pass a boolean to a client component.
- Never read, print, commit or embed `.env`, client IDs, client secrets, API keys or tokens in browser code.
- Do not add `NEXT_PUBLIC_` variables for secrets.

### Documentation authority

- Root `../AGENTS.md` rules are binding.
- `docs/04-architecture.md`, `docs/09-ui-ux.md` and `docs/11-development-roadmap.md` are drafts/proposals until the owner explicitly approves them. Check their status tables before treating any ID as approved.
- The teal/amber/ink tokens in `src/app/globals.css` conflict with the palette proposed in `docs/09-ui-ux.md` (`UI-C-05`, `OQ-25`). Do not change tokens without an explicit owner decision.

## What you can do before implementation

1. Read root `../AGENTS.md`, this file, and the Next.js guide relevant to the requested change.
2. Confirm the requested stage or feature is explicitly approved. If a source document says `DRAFT`, `PROPOSED`, `BLOCKED` or `CONDITIONAL`, ask the owner instead of assuming approval.
3. Inspect `web/package.json`, `git status` and the files you intend to touch. Preserve unrelated or concurrent work.
4. Identify unresolved decisions that affect the change — for example the missing brief, missing API contracts or the token conflict — and present them with your plan.
5. Present the proposed file changes, verification commands and risks. Wait for explicit approval before editing files.
6. Keep frontend UX separate from backend authority: client validation and disabled controls are hints only; the API must enforce roles, ownership, uniqueness and payment state.
7. State how the change will be verified: `npm run lint`, `npm run build`, and targeted ESLint or TypeScript checks when needed. Do not add test tooling without approval.

## Do not do before approval

- Do not modify files, install packages, add dependencies, commit or push.
- Do not implement real auth, database writes, API contracts or session logic in `web/` unless the approved stage says so and a backend contract exists.
- Do not invent requirements, roles, fields, statuses, prices, endpoints or routes.
- Do not copy reference designs or use unapproved packages, fonts, icons or assets.
- Do not change `src/app/globals.css` tokens, remove the generated Next.js blocks from this file, or revert unrelated work.
