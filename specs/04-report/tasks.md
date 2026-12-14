# Tasks: View and download monthly ration report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R22, R23, R24, R25, R26): Write failing acceptance tests `R22-a` through `R26-a` in `tests/04-report.test.ts` | Files: `tests/04-report.test.ts`, `lib/report-csv.ts` (stub throwing `"Not built yet"`) | Done when: `npm test` runs all 7 new report tests and they fail while Features 1–3 stay green
- [x] 2 (R22, R23, R24, R25): Implement `getMonthlyReport(month)` inside `lib/ration-desk.ts` | Files: `lib/ration-desk.ts` | Done when: tests `R22-a`, `R22-b`, `R23-a`, `R24-a`, `R25-a`, and `R25-b` pass
- [x] 3 (R9, R26): Implement pure `formatMonthlyReportCsv` with CSV cell escaping and masked CNICs | Files: `lib/report-csv.ts` | Done when: test `R26-a` passes
- [x] 4 (R9, R22, R23, R24, R25, R26): Build `/report` page with month picker, summary, area table, stock-used table, unserved eligible families list, and **Download CSV** button | Files: `app/report/page.tsx` | Done when: report numbers update when switching months and downloaded CSV opens accurately in Excel
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: `specs/04-report/spec.md` | Done when: both commands are green and `Status: Done` is saved
