# Tasks: Staff sign-in and supervisor approval roles

- Plan: specs/06-login/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (A2, A3, A4, A5, A6): Write failing unit tests `A2-b` through `A6-a` in `tests/06-login.test.ts` covering `canApprove`, role parsing, supervisor review-to-eligible approval, and volunteer refusal | Files: `tests/06-login.test.ts`, `lib/auth-roles.ts` (stubs) | Done when: `npm test` runs all 8 new auth/role tests and they fail while Features 1–5 stay green
- [x] 2 (A3, A4, A5, A6): Implement pure `canApprove`, `getUserRole`, and `validateFamilyApproval` in `lib/auth-roles.ts` | Files: `lib/auth-roles.ts` | Done when: all 8 tests in `tests/06-login.test.ts` pass
- [ ] 3 (A1, A2): Install `@supabase/ssr`, update `.env.example`, and build lazy server HTTP-only cookie session + JWT verification (`supabase.auth.getUser()`) helpers plus `/api/auth` and route protection redirecting signed-out visitors to `/login` | Files: `package.json`, `package-lock.json`, `.env.example`, `lib/supabase-auth.ts`, `app/api/auth/route.ts`, `proxy.ts` (or `middleware.ts`) | Done when: signed-out visitors are sent to `/login` and `/api/desk` rejects unauthenticated or tampered JWT calls with `401`
- [ ] 4 (A1, A7): Build `/login` and `/signup` pages and update `app/components/nav.tsx` to show signed-in email, role badge (`Supervisor` / `Volunteer`), and **Sign out** button | Files: `app/login/page.tsx`, `app/signup/page.tsx`, `app/components/nav.tsx` | Done when: sign-up, sign-in, and sign-out work end-to-end and the active user + role appear in the header
- [ ] 5 (A4, A5, A6): Build server-enforced `app/api/desk/approve/route.ts` and supervisor **Approve** action on `"review"` families in `app/families/page.tsx` | Files: `lib/db.ts`, `app/api/desk/approve/route.ts`, `app/families/page.tsx` | Done when: a supervisor can approve a `"review"` family into `"eligible"` (recording `approved_by`) and a direct server call by a volunteer is refused with `403`
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: `specs/06-login/spec.md` | Done when: both commands are green and `Status: Done` is saved
