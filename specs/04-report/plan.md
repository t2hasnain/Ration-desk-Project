# Plan: View and download monthly ration report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `getMonthlyReport(month)` inside `lib/ration-desk.ts` to filter `state.distributions` by `month` (`"YYYY-MM"`), aggregate `familiesServed`, zero-initialized `byArea` across `AREAS`, zero-initialized `stockUsed` across `ITEMS`, and collect CNICs of `eligible` families not served in that month in registration order. Add a pure CSV formatter helper `lib/report-csv.ts` (keeping `lib/ration-desk.ts` exports strictly matching the contract) that formats the report with masked CNICs and proper CSV escaping, and wire it up to a Download CSV button in `app/report/page.tsx`.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implements `getMonthlyReport(month)` returning `MonthlyReport` (`familiesServed`, `byArea`, `stockUsed`, `notServed`) |
| `lib/report-csv.ts` | new | Pure function `formatMonthlyReportCsv(month, report, getFamily)` producing Excel-compatible CSV text with masked CNICs |
| `tests/04-report.test.ts` | new | Automated Vitest tests covering `R22-a..b`, `R23-a`, `R24-a`, `R25-a..b`, and `R26-a` |
| `app/report/page.tsx` | new | Month picker (`<input type="month">`), summary metric, 5-area table, 5-item stock used table, unserved eligible families list (name + masked CNIC), and **Download CSV** button |

## 3. Data
`getMonthlyReport("2026-12")` returns the exact `MonthlyReport` shape from `lib/ration-desk.ts`:
```json
{
  "familiesServed": 2,
  "byArea": {
    "Naya Nazimabad": 0,
    "Orangi": 1,
    "Korangi": 0,
    "Lyari": 1,
    "Malir": 0
  },
  "stockUsed": {
    "flour": 30,
    "rice": 15,
    "sugar": 6,
    "oil": 6,
    "daal": 6
  },
  "notServed": ["42101-3333333-3"]
}
```
Note: `MonthlyReport.notServed` returns raw CNIC strings per the `lib/ration-desk.ts` contract comment (`// CNICs of eligible families not served in this month, in the order they were registered`). Both `app/report/page.tsx` and `formatMonthlyReportCsv` call `desk.getFamily(cnic)` and `maskCnic(cnic)` so only Name + Masked CNIC ever appear on screen or in CSV files.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `desk.getMonthlyReport(month)` | `month: string` (`"YYYY-MM"`) | `MonthlyReport` (`familiesServed`, `byArea`, `stockUsed`, `notServed`) | R22, R23, R24, R25 |
| `formatMonthlyReportCsv(month, report, getFamily)` | `month: string`, `report: MonthlyReport`, `getFamily: (cnic: string) => Family \| undefined` | UTF-8 CSV string with escaped cells and masked CNICs | R9, R22, R23, R24, R25, R26 |

## 5. Screens
- **Monthly Report Screen (`app/report/page.tsx`):**
  - **Month picker:** `<input type="month">` defaulting to current local `YYYY-MM`.
  - **Summary card:** Total `familiesServed` for the selected month.
  - **By Area table:** All 5 `AREAS` rows showing served count (including `0`).
  - **Stock Used table:** All 5 `ITEMS` rows showing used quantity and unit (`kg` or `litres`).
  - **Eligible Families Not Served list:** Table/list of unserved eligible families showing Head of Family Name and `maskCnic(cnic)` (or `"All eligible families were served this month"` when empty).
  - **Download CSV button:** Triggers a browser `Blob` download (`text/csv;charset=utf-8;`, prefixed with UTF-8 BOM `\uFEFF` for clean Excel opening) named `ration-report-YYYY-MM.csv`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R22-a: counts only families served in the requested month` | R22-a | `tests/04-report.test.ts` |
| `R22-b: month with no distributions returns 0 for served, all areas, and all items` | R22-b | `tests/04-report.test.ts` |
| `R23-a: area breakdown includes all 5 areas with 0 for unserved areas` | R23-a | `tests/04-report.test.ts` |
| `R24-a: stockUsed totals all 5 items distributed in that month only` | R24-a | `tests/04-report.test.ts` |
| `R25-a: notServed lists unserved eligible CNICs in registration order and excludes review/not_eligible` | R25-a | `tests/04-report.test.ts` |
| `R25-b: family served last month but not this month appears in notServed` | R25-b | `tests/04-report.test.ts` |
| `R26-a: CSV formatter outputs exact report numbers, family names, and masked CNICs only` | R26-a | `tests/04-report.test.ts` |

## 7. Risks
- **Contract return type of `notServed`:** Returning masked CNICs or `{ name, cnic }` objects inside `getMonthlyReport().notServed` would break the lead's hidden tests expecting `string[]` of CNICs. Keep `notServed` as registered CNIC strings in `lib/ration-desk.ts` and mask them in the UI and CSV helper.
- **Commas or quotes in family names breaking Excel columns:** Wrap any CSV cell containing commas, quotes, or newlines in double quotes (`"..."`) and double internal quotes (`""`).
