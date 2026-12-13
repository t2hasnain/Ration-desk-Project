# Tasks: Manage ration stock and low-stock warnings

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R11, R12, R13, R14, R15): Write failing acceptance tests `R11-a` through `R15-a` in `tests/02-stock.test.ts` | Files: `tests/02-stock.test.ts` | Done when: `npm test` runs all new stock tests and they fail while `tests/01-families.test.ts` stays green
- [ ] 2 (R11, R12, R15): Implement initial stock state, `getStock()`, and validated `addStock(item, quantity)` inside `lib/ration-desk.ts` | Files: `lib/ration-desk.ts` | Done when: tests `R11-a`, `R12-a` through `R12-e`, and `R15-a` pass
- [ ] 3 (R13, R14): Add Small/Large package constants and implement `getLowStockItems()` threshold checks | Files: `lib/ration-desk.ts` | Done when: tests `R13-a` and `R14-a` through `R14-d` pass
- [ ] 4 (R11, R12, R13, R14, R15): Build `/stock` page with add-stock form, stock table with units, low-stock warning banner, Small/Large package display, and `localStorage` persistence | Files: `app/stock/page.tsx` | Done when: adding stock updates the table, shows/hides the warning accurately, and persists across page refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Files: `specs/02-stock/spec.md` | Done when: both commands are green and `Status: Done` is saved
