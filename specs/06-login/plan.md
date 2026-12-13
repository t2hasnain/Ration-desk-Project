# Plan: Staff sign-in and supervisor approval roles

- Spec: specs/06-login/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build on Level 2 (Supabase PostgreSQL) by enabling **Supabase Auth (Email/Password)** via `@supabase/ssr` with **HTTP-only cookie sessions and JWT access/refresh tokens** in Next.js. Always verify the active user's JWT on the server via `supabase.auth.getUser()` (never relying solely on unverified `getSession()` cookies). Put pure role and approval rules (`parseSupervisorEmails`, `canApprove(email, supervisorsEnv)`, and `validateFamilyApproval(family, actorEmail, supervisorsEnv)`) inside `lib/auth-roles.ts` so every role and approval rule is unit-tested in `tests/06-login.test.ts` without needing live credentials. Enforce authentication across pages and API routes on the server, enforce `canApprove` inside `POST /api/desk/approve` using the server-verified JWT user's email, and update the monochrome `Poppins` Families UI and header bar to display the signed-in user, role badge, Sign Out button, and supervisor-only **Approve** action on `"review"` rows.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/auth-roles.ts` | new | Pure functions `canApprove(email, supervisorsEnv)`, `getUserRole(email, supervisorsEnv)`, and `validateApproval(family, actorEmail, supervisorsEnv)` |
| `lib/supabase-auth.ts` | new | Cookie-based `@supabase/ssr` server client helper `getAuthenticatedStaff()` lazily verifying the Supabase Auth JWT session via `supabase.auth.getUser()` inside functions |
| `proxy.ts` (or `middleware.ts` per Next.js 16 docs) | new | Refreshes HTTP-only Supabase JWT session cookies and redirects unauthenticated requests for `/`, `/families`, `/stock`, `/distribute`, `/report` to `/login`, while allowing `/login` and `/signup` |
| `app/login/page.tsx` | new | Email and password Sign In page calling server auth endpoint/action |
| `app/signup/page.tsx` | new | Email and password Sign Up page (with optional full name metadata) |
| `app/api/auth/route.ts` | new | Server endpoints for sign-in, sign-up, sign-out, and current user session lookup |
| `app/api/desk/route.ts` | changed | Requires authenticated session (`401` if signed out) on all desk reads and mutations |
| `app/api/desk/approve/route.ts` | new | Server-enforced supervisor endpoint (`401` if signed out, `403` if `!canApprove`, updates `families.status = 'eligible'` and `approved_by = user.email` only when `status === 'review'`) |
| `app/components/nav.tsx` | changed | Displays signed-in user email/name, role badge (`Supervisor` / `Volunteer`), and **Sign out** button |
| `app/families/page.tsx` | changed | Shows `approvedBy` on approved families and renders **Approve** button on `"review"` rows for supervisors |
| `.env.example` | changed | Documents `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `SUPERVISOR_EMAILS` |
| `package.json` | changed | Adds `@supabase/ssr` dependency |
| `tests/06-login.test.ts` | new | Automated Vitest tests covering role checks, approval rules, and server volunteer refusal (`A2-b` through `A6-a`) |

## 3. Data
- **Environment variables (`.env.local` & Vercel Environment Variables only):**
  - `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase public anon key for `@supabase/ssr` cookie auth
  - `SUPABASE_SERVICE_ROLE_KEY` — Server-only key for `lib/db.ts` table writes
  - `SUPERVISOR_EMAILS` — Comma-separated supervisor emails, e.g. `"lead@rationdesk.org,supervisor2@rationdesk.org"`
- **`families` table approval columns (already included in `db/schema.sql`):**
  - `status`: transitions from `'review'` → `'eligible'`
  - `approved_by`: supervisor's verified session email/name (e.g. `"lead@rationdesk.org"`)
  - `approved_at`: server `NOW()` timestamp

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `canApprove(email, supervisorsEnv)` | `email: string \| null \| undefined`, `supervisorsEnv: string \| undefined` | `boolean` (case-insensitive trimmed match against comma-separated list) | A3, A4, A6 |
| `getUserRole(email, supervisorsEnv)` | `email: string`, `supervisorsEnv?: string` | `"supervisor" \| "volunteer"` | A3, A7 |
| `validateFamilyApproval(family, actorEmail, supervisorsEnv)` | `family: Family \| undefined`, `actorEmail: string \| null`, `supervisorsEnv?: string` | `{ ok: true, approvedBy: string }` or `{ ok: false, status: 401 \| 403 \| 400, error: string }` | A2, A4, A5, A6 |
| `approveFamilyInDb(cnic, sessionUser)` | `cnic: string`, verified `sessionUser` | Validates via `validateFamilyApproval` and updates `families` row in Supabase | A4, A5, A6 |

## 5. Screens
- **Sign In (`/login`) & Sign Up (`/signup`):** Clean monochrome black-and-white forms in `Poppins` (matching the shared theme toggle, zero decorative clutter) for Email + Password, clear error messages for wrong credentials, and links between Sign In and Sign Up.
- **Authenticated Header (`app/components/nav.tsx`):** Shows navigation links + `"Signed in as: <email> (Supervisor | Volunteer)"` + **Sign out** button.
- **Families Screen (`app/families/page.tsx`):**
  - For supervisors: displays an **Approve** button next to any family with status `review`. Clicking calls `POST /api/desk/approve`, updating status to `eligible` and showing `"Approved by <email>"`.
  - For volunteers: no Approve button shown, and any manual `fetch("/api/desk/approve")` returns HTTP `403` (`"Only a supervisor can approve"`).

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `A2-b: unauthenticated approval request is refused with 401 and changes nothing` | A2-b | `tests/06-login.test.ts` |
| `A3-a: canApprove returns true for matching supervisor email regardless of case or spaces` | A3-a | `tests/06-login.test.ts` |
| `A3-b: canApprove returns false for signed-in email not in SUPERVISOR_EMAILS` | A3-b | `tests/06-login.test.ts` |
| `A3-c: canApprove returns false when SUPERVISOR_EMAILS is empty or undefined` | A3-c | `tests/06-login.test.ts` |
| `A4-a: supervisor approving a review family changes status to eligible and records approver` | A4-a | `tests/06-login.test.ts` |
| `A5-a: supervisor cannot approve a not_eligible or already eligible family` | A5-a | `tests/06-login.test.ts` |
| `A5-b: supervisor approving an unregistered CNIC is refused and saves nothing` | A5-b | `tests/06-login.test.ts` |
| `A6-a: server refuses a volunteer attempting to approve a review family and leaves status review` | A6-a | `tests/06-login.test.ts` |

## 7. Risks
- **Next.js 16 middleware / proxy convention:** Next.js 16 introduced updates around `proxy.ts` vs `middleware.ts`; check `node_modules/next/dist/docs/` before writing the route guard task so `npm run build` emits zero deprecation or build errors.
- **Supabase Auth redirect / email confirmation on Vercel:** In Supabase Dashboard → Authentication → Providers (Email), turn off mandatory email confirmation for quick classroom testing (or confirm test accounts), and add the live Vercel domain under Authentication → URL Configuration (Site URL & Redirect URLs) so live sign-in never fails with an invalid redirect origin.
- **CI build without auth env vars:** Lazily initialize `@supabase/ssr` clients inside request handlers so GitHub Actions `npm test` and `npm run build` stay green without `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
