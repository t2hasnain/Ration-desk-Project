# Tasks: Distribute monthly ration and issue slips

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16, R17, R18, R19, R20, R21): Write failing acceptance tests `R17-a` through `R21-b` in `tests/03-distribution.test.ts` | Files: `tests/03-distribution.test.ts` | Done when: `npm test` runs all 12 new distribution tests and they fail while Feature 1 and Feature 2 tests stay green
- [x] 2 (R16, R17, R18): Implement date validation, registered-CNIC check, eligibility check, and once-per-calendar-month check in `distribute(cnic, date)` | Files: `lib/ration-desk.ts` | Done when: tests `R17-a`, `R16-a`, `R16-b`, and `R18-a` pass
- [x] 3 (R18, R19, R20, R21): Implement package sizing (`1..4` Small, `5..20` Large), atomic stock sufficiency check, stock deduction, sequential `SLIP-XXXX` generation, and `DeskData` persistence | Files: `lib/ration-desk.ts` | Done when: all tests in `tests/03-distribution.test.ts` (`R18-b` through `R21-b`) pass
- [ ] 4 (R9, R14, R16, R17, R18, R19, R20, R21): Build `/distribute` screen with CNIC & date form, ration slip card with masked CNIC, refusal banner, live stock + low-stock warning, and `localStorage` sync | Files: `app/distribute/page.tsx` | Done when: full workflow from family registration and adding stock to issuing a ration slip works by hand and persists across refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: `specs/03-distribution/spec.md` | Done when: both commands are green and `Status: Done` is saved
