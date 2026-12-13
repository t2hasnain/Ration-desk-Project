# Tasks: Register families and decide eligibility

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1, R2, R3, R4, R5, R6, R7, R8, R9, R10): Write failing acceptance tests `R1-a` through `R10-a` covering all family rules and limits | Files: `tests/01-families.test.ts` | Done when: `npm test` runs all 24 new tests and they fail with `"Not built yet"`
- [x] 2 (R9, R10): Implement `maskCnic(cnic)` and the isolated `createRationDesk(saved)` state container with `getFamily(cnic)` and `getData()` | Files: `lib/ration-desk.ts` | Done when: test `R9-a` passes and two desk instances do not share state
- [ ] 3 (R1, R2, R3, R4, R5, R6, R7, R10): Implement input validation and duplicate-CNIC refusal in `registerFamily(input)` so invalid inputs save nothing | Files: `lib/ration-desk.ts` | Done when: tests `R1-a` through `R7-a` and `R10-a` pass
- [ ] 4 (R8): Implement exact per-person income eligibility calculation (`eligible`, `review`, `not_eligible`) and save valid families | Files: `lib/ration-desk.ts` | Done when: tests `R8-a` through `R8-d` pass and all tests in `tests/01-families.test.ts` are green
- [ ] 5 (R1, R2, R3, R4, R5, R6, R7, R8, R9, R10): Build monochrome `Poppins` layout + Light/Dark `ThemeToggle`, branded nav menu, `localStorage` helper, and `/families` registration form + masked families list | Files: `app/layout.tsx`, `app/globals.css`, `app/components/theme-toggle.tsx`, `app/components/nav.tsx`, `app/lib/storage.ts`, `app/families/page.tsx`, `app/page.tsx` | Done when: registering valid/invalid families works in the browser, CNICs are masked, Light/Dark theme toggles cleanly without hydration errors, and data stays after page refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: `specs/01-families/spec.md` | Done when: both commands are green and `Status: Done` is saved
