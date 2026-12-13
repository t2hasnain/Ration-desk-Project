# Tasks: Persist welfare desk records in a shared cloud database

- Plan: specs/05-database/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (D1, D2, D3, D4, D5): Write failing tests `D1-a` through `D5-a` in `tests/05-database.test.ts` for relational row mapping, write-on-valid-only repository logic, and lazy DB initialization | Files: `tests/05-database.test.ts`, `lib/db.ts` (stubs) | Done when: `npm test` runs all 6 new database tests and they fail while Features 1–4 stay green
- [ ] 2 (D1): Write relational PostgreSQL schema (`families`, `stock`, `distributions`, `desk_meta`) in `db/schema.sql` and update `.env.example` variable names | Files: `db/schema.sql`, `.env.example` | Done when: `db/schema.sql` runs cleanly in the Supabase SQL Editor on a Free Tier project
- [ ] 3 (D1, D3, D4, D5): Install `@supabase/supabase-js` and implement lazy server client `lib/supabase-server.ts` and repository/mapper functions in `lib/db.ts` | Files: `package.json`, `package-lock.json`, `lib/supabase-server.ts`, `lib/db.ts` | Done when: all tests `D1-a` through `D5-a` in `tests/05-database.test.ts` pass without `lib/ration-desk.ts` needing a database
- [ ] 4 (D2, D3, D4): Build `app/api/desk/route.ts` and connect `/families`, `/stock`, `/distribute`, and `/report` pages to the server API | Files: `app/api/desk/route.ts`, `app/lib/desk-client.ts`, `app/families/page.tsx`, `app/stock/page.tsx`, `app/distribute/page.tsx`, `app/report/page.tsx` | Done when: data persists after clearing browser storage and two browsers/devices see the exact same families, stock, and slips
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: `specs/05-database/spec.md` | Done when: both commands pass (even without env vars set) and `Status: Done` is saved
