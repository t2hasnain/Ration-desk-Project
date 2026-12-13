# Spec: Manage ration stock and low-stock warnings

- Feature: 02 Stock
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the welfare desk, ration supplies currently run out without warning during distribution days. This feature lets volunteers record incoming deliveries of the five ration items, see current stock balances with their units alongside the standard Small and Large family package sizes, and receive an immediate warning whenever any item is running low.

## 2. User stories
- As a desk volunteer, I want to add arriving quantities of flour, rice, sugar, oil, and daal, so that our available stock stays up to date.
- As a desk volunteer, I want to see a clear warning naming every item that is running low, so that the coordinator can reorder supplies before stock runs out.
- As a desk volunteer, I want to view the Small and Large package amounts on the stock screen, so that I know how much each family size requires.

## 3. Rules
- R11: The desk tracks exactly 5 ration items — flour (kg), rice (kg), sugar (kg), oil (litres), and daal (kg) — and every item starts at 0 on a new desk.
- R12: Volunteers can add stock only for one of the 5 tracked items, and the added quantity must be a whole number strictly above 0 (1 or more); invalid items, 0, negative numbers, or decimals are refused and change nothing.
- R13: Standard monthly ration package amounts depend on family size:
  - **Small package (1 to 4 members):** Flour 10 kg, Rice 5 kg, Sugar 2 kg, Oil 2 litres, Daal 2 kg.
  - **Large package (5 to 20 members):** Flour 20 kg, Rice 10 kg, Sugar 4 kg, Oil 4 litres, Daal 4 kg.
- R14: An item is running low whenever its current stock is strictly less than 2 Large packages (fewer than 40 kg flour, 20 kg rice, 8 kg sugar, 8 litres oil, or 8 kg daal); at or above those amounts, the item is not low.
- R15: Stock for every item can never fall below 0; any action that would reduce an item below 0 or add a negative amount is refused and leaves all stock amounts unchanged.

## 4. Acceptance criteria
- R11-a: Given a brand-new desk, when we check the current stock, then flour is 0, rice is 0, sugar is 0, oil is 0, and daal is 0.
- R12-a: Given a desk with 0 rice, when a volunteer adds 50 kg of rice and then adds another 25 kg of rice, then rice stock becomes 75 and the other 4 items remain 0.
- R12-b: Given a desk with 50 kg of rice, when a volunteer tries to add 0 kg of rice (at the zero boundary), then it is refused with a clear message and rice remains 50.
- R12-c: Given a desk with 50 kg of rice, when a volunteer tries to add -5 kg of rice (negative quantity), then it is refused and rice remains 50.
- R12-d: Given a desk with 50 kg of rice, when a volunteer tries to add 2.5 kg of rice (fractional quantity), then it is refused and rice remains 50.
- R12-e: Given a desk with 50 kg of rice, when a volunteer tries to add 10 units of an unlisted item `"tea"`, then it is refused and all 5 item stocks remain unchanged.
- R13-a: Given the desk's package reference rules, when a volunteer views package sizes, then Small (1 to 4 members) requires 10 flour, 5 rice, 2 sugar, 2 oil, 2 daal and Large (5 or more members) requires 20 flour, 10 rice, 4 sugar, 4 oil, 4 daal.
- R14-a: Given a brand-new desk where all 5 items are at 0, when we check low-stock items, then all 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`) are listed as running low.
- R14-b: Given flour is 39 kg (just below the 40 kg low-stock threshold) while rice is 25, sugar is 10, oil is 10, and daal is 10, when we check low-stock items, then only `"flour"` is listed as running low.
- R14-c: Given flour is 40 kg, rice is 20 kg, sugar is 8 kg, oil is 8 litres, and daal is 8 kg (every item exactly at its low-stock threshold), when we check low-stock items, then no items are running low (empty list) and the warning hides.
- R14-d: Given flour is 41 kg, rice is 21 kg, sugar is 9 kg, oil is 9 litres, and daal is 9 kg (every item just above its low-stock threshold), when we check low-stock items, then no items are running low.
- R15-a: Given a new desk at 0 stock, when a volunteer attempts to add -10 kg of flour, then the action is refused, flour stays at 0, and no item goes below 0.

## 5. Edge cases
- Adding stock to the same item multiple times accumulates the total (for example, `15 + 25 = 40`), immediately clearing that item from the low-stock warning once it reaches the threshold.
- Item names with wrong casing or unknown names (such as `"Rice"` or `"tea"`) are refused without altering any valid item's balance.
- Very large whole-number deliveries (such as `10,000` kg of flour) are accepted accurately without affecting other items.

## 6. Not included
- Manually subtracting or editing stock outside ration distribution.
- Tracking supplier names, purchase prices, or expiry dates.
- Adding new ration item types beyond the fixed 5 items.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| When exactly is an item considered "running low", and what happens when stock is right at that number? | An item is running low when we have strictly less than 2 Large packages left (under 40 kg flour, 20 kg rice, 8 kg sugar, 8 litres oil, or 8 kg daal). If stock is right at 40 / 20 / 8 / 8 / 8 or higher, it is not low. |
| Can a volunteer add half a kilogram like 2.5 kg or 0 kg? | No. Deliveries are counted in whole bags/bottles only, so quantity must be a whole number of 1 or more. |
| What happens to current stock if a volunteer enters an invalid quantity or item? | Nothing changes at all, and a clear error message explains why it was refused. |

## 8. Change log
- v1 (2026-12-12): first version
