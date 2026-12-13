# Plan: Manage ration stock and low-stock warnings

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Extend `lib/ration-desk.ts` with package constants (`SMALL_PACKAGE`, `LARGE_PACKAGE`, and `LOW_STOCK_LIMITS`), initial zeroed stock inside `createRationDesk(saved)`, and pure implementations of `addStock(item, quantity)`, `getStock()`, and `getLowStockItems()`. Build the `/stock` client page in `app/stock/page.tsx` that persists stock updates to `localStorage`, displays the 5 items with units (`kg` / `litres`), shows or hides the low-stock warning banner dynamically, and renders the Small and Large package reference table.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | changed | Adds package constants, `LOW_STOCK_LIMITS`, `addStock(item, quantity)`, `getStock()`, `getLowStockItems()`, and persists `stock` inside `getData()` / `createRationDesk(saved)` |
| `tests/02-stock.test.ts` | new | Automated Vitest tests covering `R11-a` through `R15-a` including exact low-stock limits |
| `app/stock/page.tsx` | new | Add-stock form, current stock table with units, dynamic low-stock warning banner, and Small/Large package reference table |

## 3. Data
`DeskData` preserves the `stock` map across saves and reloads:
```json
{
  "families": [],
  "stock": {
    "flour": 40,
    "rice": 20,
    "sugar": 8,
    "oil": 6,
    "daal": 8
  },
  "distributions": [],
  "lastSlip": 0
}
```
Constants in `lib/ration-desk.ts`:
- `SMALL_PACKAGE`: `{ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }`
- `LARGE_PACKAGE`: `{ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }`
- `LOW_STOCK_LIMITS` (`2 * LARGE_PACKAGE`): `{ flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 }`

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `desk.getStock()` | None | Shallow copy of `Record<Item, number>` for all 5 items (starts at `0`) | R11, R15 |
| `desk.addStock(item, quantity)` | `item: string`, `quantity: number` | `{ ok: true }` on valid whole quantity `> 0` for valid `Item`; `{ ok: false, error }` otherwise (changes nothing) | R11, R12, R15 |
| `desk.getLowStockItems()` | None | `Item[]` in `ITEMS` order where `stock[item] < LOW_STOCK_LIMITS[item]` | R13, R14 |

## 5. Screens
- **Stock Screen (`app/stock/page.tsx`):**
  - **Low-stock warning banner:** Visible whenever `desk.getLowStockItems().length > 0`, clearly naming every low item (e.g., `"Low stock warning: flour, oil"`). Hidden completely when no item is low.
  - **Add Stock Form:** Dropdown `<select>` of the 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`), numeric quantity input, and **Add stock** button, plus clear error/success feedback.
  - **Current Stock Table:** Lists all 5 items, their current quantities, and units (`kg` for flour, rice, sugar, daal; `litres` for oil).
  - **Packages Reference Card:** Displays Small (1–4 members: 10 / 5 / 2 / 2 / 2) and Large (5+ members: 20 / 10 / 4 / 4 / 4) package amounts for volunteers.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `R11-a: new desk starts with 0 stock for all 5 items` | R11-a | `tests/02-stock.test.ts` |
| `R12-a: adding positive whole stock accumulates item total` | R12-a | `tests/02-stock.test.ts` |
| `R12-b: adding quantity 0 is refused and changes nothing` | R12-b | `tests/02-stock.test.ts` |
| `R12-c: adding negative quantity -5 is refused and changes nothing` | R12-c | `tests/02-stock.test.ts` |
| `R12-d: adding fractional quantity 2.5 is refused and changes nothing` | R12-d | `tests/02-stock.test.ts` |
| `R12-e: adding stock for unknown item is refused and changes nothing` | R12-e | `tests/02-stock.test.ts` |
| `R13-a: small and large package constants match brief quantities` | R13-a | `tests/02-stock.test.ts` |
| `R14-a: all 5 items are reported low when stock is 0` | R14-a | `tests/02-stock.test.ts` |
| `R14-b: item just below threshold (39 flour) is reported low` | R14-b | `tests/02-stock.test.ts` |
| `R14-c: items exactly at threshold (40/20/8/8/8) are not reported low` | R14-c | `tests/02-stock.test.ts` |
| `R14-d: items just above threshold (41/21/9/9/9) are not reported low` | R14-d | `tests/02-stock.test.ts` |
| `R15-a: refused negative addition never lets stock drop below 0` | R15-a | `tests/02-stock.test.ts` |

## 7. Risks
- **External mutation of returned stock object:** If `getStock()` returns a direct reference to internal state, caller mutations could corrupt desk stock. Always return `{ ...state.stock }`.
- **Client threshold adjustment:** Keep `LOW_STOCK_LIMITS` in one named constant in `lib/ration-desk.ts` so if the client updates the low-stock threshold during a change card or meeting, it is updated in one place.
