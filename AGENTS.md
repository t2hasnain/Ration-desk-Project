# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
A web application for a welfare desk in Karachi that distributes free monthly ration packages to deserving families. Desk volunteers use it to register families, track stock, issue monthly ration slips, and view monthly reports, while supervisors sign in to review and approve borderline cases with records persisted in Supabase PostgreSQL.

## 2. Tech and folders
- Next.js (App Router) with TypeScript. Automated tests with Vitest. Cloud persistence with Supabase PostgreSQL and authentication with Supabase Auth (HTTP-only cookie sessions and JWT verification).
- `app/`: Next.js pages, UI components, and server endpoints only. Never put core business calculations here.
- `lib/`: Pure business rules in `lib/ration-desk.ts`, plus server-only Supabase database and role helpers in separate `lib/` files.
- `tests/`: Automated Vitest test files (`tests/*.test.ts`), with one test per acceptance criterion.
- `specs/`: Feature folders (`spec.md`, `plan.md`, `tasks.md` per feature), plus read-only `_templates/` and `_example-library-loans/`.
- `db/`: Relational SQL schema files (`db/schema.sql`) for Supabase PostgreSQL.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
- Before starting any work, read `AGENTS.md` and the current feature's `spec.md`, `plan.md`, and `tasks.md`.
- Always follow spec-driven order: write and commit `spec.md`, `plan.md`, and `tasks.md` first, then failing tests, then code.
- Work on only one task from `tasks.md` at a time, then stop and explain how to verify it.
- Never invent product requirements; if anything is unclear or missing from the spec, stop and ask first.

## 5. Code rules
- Keep functions small, readable, and named in plain English so every line can be explained without AI.
- Keep all business rules pure and isolated inside `lib/ration-desk.ts`, with no global mutable variables across desk instances.
- Do not install new npm packages, delete files, or change configuration files without asking first.
- Read `localStorage` only inside `useEffect` in `"use client"` components, and initialize server database clients only inside server functions so builds never fail without environment variables.
- Follow the monochrome UI design system on every screen: use `Poppins` (`next/font/google`) with `tabular-nums` for numbers/CNICs, strict black-and-white Light/Dark theme CSS variables with a clean theme toggle, minimal monochrome branding, and zero AI slop (no purple/blue gradients, no glassmorphism, no decorative emojis, and no unrequested widgets).

## 6. Testing rules
- Every acceptance criterion in `spec.md` must have its own automated test whose name starts with the criterion ID.
- Write tests before writing feature code and run `npm test` first to confirm the new tests fail (red before green).
- Test normal cases as well as exact boundary limits (at the limit, just below it, and just above it) and verify refused actions leave saved state unchanged.
- Never delete a test, add `.skip` or `.only`, or weaken an expected value just to make a test pass; if a rule changed, update `spec.md` first.

## 7. Git rules
- Create a dedicated branch from an up-to-date `main` for every setup step, feature, client change, or optional level.
- Never commit or push directly to `main`; merge every branch through a GitHub pull request after reviewing `Files changed`.
- Make small, clear commits at each milestone (spec, plan and tasks, failing tests, and after each completed task).

## 8. Safety and data
- Use only made-up names, CNICs, and phone numbers in tests, examples, and manual checks; never use real personal data.
- Never display a full CNIC anywhere on the screen or in downloaded reports; always show the masked format.
- Verify staff authentication and roles on the server via Supabase Auth JWT/session verification (`supabase.auth.getUser()`) rather than trusting browser UI state or client-sent names.
- Keep all secrets and API keys strictly in `.env.local` and Vercel Environment Variables, never in code or on GitHub, and use free tiers only with no credit card.

## 9. A task is done when
- `npm test` passes with all relevant acceptance tests green and zero regressions in older test files.
- `npm run build` succeeds with zero TypeScript or Next.js build errors.
- The implementation matches `spec.md` and `plan.md`, and the finished task is ticked `[x]` in `tasks.md`.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
