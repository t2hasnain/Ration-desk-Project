# Plan: Distribute monthly ration and issue slips

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `distribute(cnic, date)` inside `lib/ration-desk.ts` following the strict 4-step validation order (`date/registered` → `eligible` → `calendar month YYYY-MM` → `package stock check`). Only after all checks succeed, deduct the Small (`1..4` members) or Large (`5..20` members) package from `state.stock`, increment `state.lastSlip`, format `SLIP-XXXX`, append the distribution record to `state.distributions`, and return `{ ok: true, slip, package }`. Build `app/distribute/page.tsx` with a CNIC input, date input defaulting to today, slip card with masked CNIC, refusal alert, and live stock + low-stock warning display.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implements `distribute(cnic, date)` and persists `distributions` and `lastSlip` inside `DeskData` (`getData()` / `createRationDesk(saved)`) |
| `tests/03-distribution.test.ts` | new | Automated Vitest tests covering `R17-a`, `R16-a..b`, `R18-a..b`, `R19-a..c`, `R20-a..b`, and `R21-a..b` |
| `app/distribute/page.tsx` | new | Distribution form (CNIC, date defaulting to today, **Give ration** button), issued ration slip card, clear refusal message, and live stock + low-stock warning |

## 3. Data
`DeskData` stores `distributions` and `lastSlip` alongside `families` and `stock`:
```json
{
  "families": [
    {
      "name": "Sana Bibi",
      "cnic": "42101-3333333-1",
      "phone": "03111234567",
      "area": "Naya Nazimabad",
      "members": 4,
      "income": 18000,
      "status": "eligible"
    }
  ],
  "stock": { "flour": 20, "rice": 10, "sugar": 4, "oil": 4, "daal": 4 },
  "distributions": [
    {
      "slip": "SLIP-0001",
      "cnic": "42101-3333333-1",
      "date": "2026-12-14",
      "month": "2026-12",
      "area": "Naya Nazimabad",
      "packageSize": "Small",
      "package": { "flour": 10, "rice": 5, "sugar": 2, "oil": 2, "daal": 2 }
    }
  ],
  "lastSlip": 1
}
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `desk.distribute(cnic, date)` | `cnic: string`, `date: string` (`"YYYY-MM-DD"`) | `{ ok: true, slip: string, package: Record<Item, number> }` or `{ ok: false, error: string }` | R15, R16, R17, R18, R19, R20, R21 |
| `formatSlip(num)` (internal helper) | `num: number` (`1`, `2`, ...) | `"SLIP-" + String(num).padStart(4, "0")` | R21 |
| `getPackageForMembers(members)` (internal helper) | `members: number` | Copy of `SMALL_PACKAGE` (`1..4`) or `LARGE_PACKAGE` (`5..20`) | R13, R19 |

## 5. Screens
- **Distribution Screen (`app/distribute/page.tsx`):**
  - **Form:** CNIC input (`42101-1234567-1`), Date picker (`<input type="date">` defaulting to today's `YYYY-MM-DD` inside `useEffect`), and **Give ration** button.
  - **On Success (Ration Slip Card):** Displays Slip number (`SLIP-0001`), Head of family name, Masked CNIC (`maskCnic`), Area, Date, Package size (`Small` for 1–4 members or `Large` for 5+ members), and all 5 issued item quantities with units.
  - **On Refusal:** Clear error banner in simple words (`not registered`, `under review`, `not eligible`, `already received ration in YYYY-MM`, or `not enough stock for ...`).
  - **Live Stock Summary & Low-Stock Warning:** Shows updated stock quantities and `getLowStockItems()` warning immediately after each ration, persisted to `localStorage`.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R17-a: unregistered CNIC is refused and changes neither stock nor slip numbers` | R17-a | `tests/03-distribution.test.ts` |
| `R16-a: review family is refused with clear message and changes nothing` | R16-a | `tests/03-distribution.test.ts` |
| `R16-b: not_eligible family is refused with clear message and changes nothing` | R16-b | `tests/03-distribution.test.ts` |
| `R18-a: second ration in the same calendar month is refused and changes nothing` | R18-a | `tests/03-distribution.test.ts` |
| `R18-b: ration on 2026-12-31 followed by 2027-01-01 is accepted` | R18-b | `tests/03-distribution.test.ts` |
| `R19-a: eligible family of 4 (Small limit) receives Small package` | R19-a | `tests/03-distribution.test.ts` |
| `R19-b: eligible family of 5 (Large limit) receives Large package` | R19-b | `tests/03-distribution.test.ts` |
| `R19-c: insufficient stock for any single item refuses distribution and leaves all stock unchanged` | R19-c | `tests/03-distribution.test.ts` |
| `R20-a: accepted distribution deducts exact package amounts from stock` | R20-a | `tests/03-distribution.test.ts` |
| `R20-b: stock that is exactly enough succeeds and leaves 0 stock` | R20-b | `tests/03-distribution.test.ts` |
| `R21-a: accepted distributions receive sequential slip numbers SLIP-0001, SLIP-0002` | R21-a | `tests/03-distribution.test.ts` |
| `R21-b: refused attempts do not consume or advance slip numbers` | R21-b | `tests/03-distribution.test.ts` |

## 7. Risks
- **Partial stock mutation bug:** Deducting items inside the same loop that checks availability would corrupt stock if item #4 (`oil`) is short. Always verify **all 5 items** (`stock[item] >= pkg[item]`) before deducting any item.
- **Timezone shift on default date:** Using `new Date().toISOString().slice(0, 10)` late at night in Karachi (`UTC+5`) vs early morning can shift by a day; format local `YYYY-MM-DD` using local year/month/day getters on the client.
