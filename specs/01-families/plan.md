# Plan: Register families and decide eligibility

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Implement `maskCnic` and the family registration/query logic inside `lib/ration-desk.ts` using pure TypeScript functions and per-instance state inside `createRationDesk(saved)`. Validate every field in strict order before mutating the desk's internal `families` array, returning `{ ok: false, error }` if any rule fails. Build a `"use client"` Families page and shared navigation bar in `app/` that loads saved state from `localStorage` inside `useEffect` and persists `desk.getData()` after every successful registration.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Implements `maskCnic(cnic)`, `createRationDesk(saved)` state container, `registerFamily(input)`, `getFamily(cnic)`, and `getData()` |
| `tests/01-families.test.ts` | new | Automated Vitest tests covering every acceptance criterion (`R1-a` through `R10-a`) |
| `app/layout.tsx` | changed | Loads `Poppins` (`next/font/google`, weights 400/500/600/700) via `--font-poppins` and wraps pages in the clean monochrome shell |
| `app/globals.css` | changed | Defines strict black-and-white `[data-theme="light"]` and `[data-theme="dark"]` CSS variables, `Poppins` typography, `tabular-nums`, crisp 1px borders, and accessible focus rings (no gradients or AI slop) |
| `app/components/theme-toggle.tsx` | new | Minimal Light/Dark theme toggle button persisting `"ration-desk-theme"` in `localStorage` inside `useEffect` |
| `app/components/nav.tsx` | new | Minimal monochrome brand header (`Ration Desk` wordmark + geometric mark), navigation links to Families, Stock, Distribution, and Report, and `ThemeToggle` |
| `app/lib/storage.ts` | new | Browser `localStorage` helper (`loadDeskData` / `saveDeskData`) using key `"ration-desk-data"` |
| `app/families/page.tsx` | new | Registration form (name, CNIC, phone, area dropdown, members, income), status/error feedback banner, and registered families table with masked CNICs |
| `app/page.tsx` | changed | Adds navigation links to `/families` and overview of the Ration Desk |

## 3. Data
`DeskData` stores an isolated JSON-serializable object containing `families` in registration order (plus placeholders for stock, distributions, and lastSlip ready for later features):
```json
{
  "families": [
    {
      "name": "Rashid Ali",
      "cnic": "42101-1234567-1",
      "phone": "03001234567",
      "area": "Orangi",
      "members": 4,
      "income": 20000,
      "status": "eligible"
    }
  ],
  "stock": { "flour": 0, "rice": 0, "sugar": 0, "oil": 0, "daal": 0 },
  "distributions": [],
  "lastSlip": 0
}
```
Note: In `lib/ration-desk.ts`, the contract type `Status` uses `"eligible" | "review" | "not_eligible"`. On screen, `"not_eligible"` is formatted as `"not eligible"` for volunteers.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic(cnic)` | `cnic: string` (e.g. `"42101-1234567-1"`) | Masked string `"42101-*******-1"` | R9 |
| `createRationDesk(saved?)` | Optional `DeskData` from `getData()` | Isolated `RationDesk` instance cloned from `saved` | R7, R10 |
| `desk.registerFamily(input)` | `FamilyInput` (`name`, `cnic`, `phone`, `area`, `members`, `income`) | `{ ok: true, status }` (`"eligible"`, `"review"`, or `"not_eligible"`) or `{ ok: false, error }` | R1, R2, R3, R4, R5, R6, R7, R8, R10 |
| `desk.getFamily(cnic)` | `cnic: string` | Copy of `Family` object or `undefined` | R7, R10 |
| `desk.getData()` | None | Deep-copied `DeskData` ready to save in `localStorage` | R7, R10 |

## 5. Screens
- **Global Monochrome UI Shell (`app/layout.tsx`, `app/globals.css`, `app/components/nav.tsx`, `app/components/theme-toggle.tsx`):**
  - **Typography & Branding:** `Poppins` font (`next/font/google`) with `font-variant-numeric: tabular-nums` on all numbers, quantities, and masked CNICs; clean monochrome geometric square mark + **Ration Desk** wordmark.
  - **Black & White Theme + Toggle:** High-contrast Light mode (`#FFFFFF` bg / `#0A0A0A` text / `#E5E5E5` 1px borders) and Dark mode (`#0A0A0A` bg / `#FAFAFA` text / `#262626` 1px borders) switched via a minimal toggle in the nav bar. Zero purple gradients, glassmorphism, or decorative emojis.
  - **Shared Navigation Menu:** Top links to `/families`, `/stock`, `/distribute`, and `/report` on every page.
- **Families Screen (`app/families/page.tsx`):**
  - **Form inputs:** Head of family name (text), CNIC (text placeholder `42101-1234567-1`), Phone (text placeholder `03001234567`), Area (`<select>` populated from `AREAS`), Members (number), Monthly income in rupees (number), and a **Register** submit button.
  - **Feedback banner:** Shows either the resulting status (`eligible`, `review`, or `not eligible`) in clear words after a valid submission or the exact refusal message (`result.error`) when `result.ok` is `false`.
  - **Registered families table:** Columns for Name, Masked CNIC (via `maskCnic`), Area, Members, and Status. Full CNIC is never rendered in the DOM.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R1-a: empty or whitespace-only head of family name is refused` | R1-a | `tests/01-families.test.ts` |
| `R2-a: valid CNIC in 5-7-1 format is accepted` | R2-a | `tests/01-families.test.ts` |
| `R2-b: CNIC without dashes is refused` | R2-b | `tests/01-families.test.ts` |
| `R2-c: CNIC with leading or trailing spaces is refused` | R2-c | `tests/01-families.test.ts` |
| `R3-a: phone with 10 digits is refused` | R3-a | `tests/01-families.test.ts` |
| `R3-b: phone with 12 digits is refused` | R3-b | `tests/01-families.test.ts` |
| `R3-c: 11-digit phone not starting with 03 is refused` | R3-c | `tests/01-families.test.ts` |
| `R4-a: family from one of the 5 allowed areas is accepted` | R4-a | `tests/01-families.test.ts` |
| `R4-b: family from an unlisted area is refused` | R4-b | `tests/01-families.test.ts` |
| `R5-a: family with 0 members (below minimum) is refused` | R5-a | `tests/01-families.test.ts` |
| `R5-b: family with 1 member (at minimum) is accepted` | R5-b | `tests/01-families.test.ts` |
| `R5-c: family with 20 members (at maximum) is accepted` | R5-c | `tests/01-families.test.ts` |
| `R5-d: family with 21 members (above maximum) is refused` | R5-d | `tests/01-families.test.ts` |
| `R5-e: family with fractional 2.5 members is refused` | R5-e | `tests/01-families.test.ts` |
| `R6-a: family with 0 monthly income is accepted as eligible` | R6-a | `tests/01-families.test.ts` |
| `R6-b: family with negative monthly income is refused` | R6-b | `tests/01-families.test.ts` |
| `R6-c: family with decimal monthly income is refused` | R6-c | `tests/01-families.test.ts` |
| `R7-a: registering the same CNIC twice is refused and preserves original family` | R7-a | `tests/01-families.test.ts` |
| `R8-a: income per person of exactly 8,000 is eligible` | R8-a | `tests/01-families.test.ts` |
| `R8-b: income per person of 8,000.33 (just above 8,000) is review` | R8-b | `tests/01-families.test.ts` |
| `R8-c: income per person of exactly 12,000 is review` | R8-c | `tests/01-families.test.ts` |
| `R8-d: income per person of 12,000.25 (just above 12,000) is not_eligible` | R8-d | `tests/01-families.test.ts` |
| `R9-a: maskCnic hides the middle 7 digits with asterisks` | R9-a | `tests/01-families.test.ts` |
| `R10-a: refused registration saves nothing and leaves existing data intact` | R10-a | `tests/01-families.test.ts` |

## 7. Risks
- **Floating-point / integer rounding on R8:** Using `Math.floor(income / members)` would wrongly turn `24001 / 3 = 8000.33` into `8000` (`eligible`). Use exact division `income / members` (or integer cross-multiplication `income <= 8000 * members` and `income <= 12000 * members`) so boundary checks have zero rounding bugs.
- **Browser hydration mismatch:** Reading `localStorage` during server-side rendering causes a Next.js hydration error. Read and hydrate saved desk data only inside `useEffect` on the client.
- **TypeScript narrowing on `Result<T>` in tests:** Accessing `result.status` without checking `result.ok` causes `npm run build` type errors; use `expect(result).toMatchObject({ ok: true, status: "eligible" })`.
