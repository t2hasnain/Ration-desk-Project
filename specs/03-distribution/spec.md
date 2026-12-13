# Spec: Distribute monthly ration and issue slips

- Feature: 03 Distribution day
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
With a paper register and WhatsApp, some families collect ration twice in the same month and stock runs short mid-distribution. This feature lets volunteers enter a family's CNIC and distribution date, verifies registration, eligibility, monthly history, and stock availability in order, deducts the exact package for the family's size, and issues a sequential ration slip.

## 2. User stories
- As a desk volunteer, I want to enter a family's CNIC and date to hand out their monthly ration, so that eligible families receive the right package size and a numbered slip.
- As a desk volunteer, I want duplicate monthly claims, unregistered CNICs, non-eligible families, and short-stock attempts to be refused with a clear reason and zero changes, so that ration rules are enforced fairly.
- As a desk volunteer, I want to see updated stock and low-stock warnings right after giving ration, so that I know immediately if supplies are running low.

## 3. Rules
- R16: Only families whose status is **eligible** can receive ration; families with status **review** or **not eligible** are refused with a clear message explaining their status, and nothing changes.
- R17: A CNIC that is not registered at the desk (or an invalid calendar date outside `YYYY-MM-DD`) is refused first with a clear message, and nothing changes.
- R18: An eligible family can receive ration at most once per calendar month (`YYYY-MM`); a second request in the same calendar month is refused, whereas a request in a new calendar month (such as 31 December followed by 1 January) is allowed.
- R19: A family of 1 to 4 members receives the Small package (10 flour, 5 rice, 2 sugar, 2 oil, 2 daal) and a family of 5 to 20 members receives the Large package (20 flour, 10 rice, 4 sugar, 4 oil, 4 daal); if current stock of even one item is below the needed package amount, the distribution is refused and nothing changes.
- R20: Every accepted distribution immediately reduces each of the 5 stock items by the issued package amounts (stock may reach 0 when stock is exact, and never goes below 0).
- R21: Every accepted distribution receives a unique sequential slip number starting at `"SLIP-0001"`, `"SLIP-0002"`, and so on; refused distribution attempts never consume or advance a slip number.
- Check priority when multiple problems exist: 1) valid date and registered CNIC (R17), 2) eligible status (R16), 3) not already served in that calendar month (R18), 4) enough stock for every item in the package (R19).

## 4. Acceptance criteria
- R17-a: Given a desk with sufficient stock (`100` of every item) and no family with CNIC `"42101-9999999-9"`, when a volunteer tries to distribute ration to `"42101-9999999-9"` on `"2026-12-14"`, then it is refused as not registered, stock remains `100` for every item, and no slip number is used.
- R16-a: Given `"Bilal Ahmed"` (CNIC `"42101-2222222-1"`, 4 members, income 40,000, status **review**) and `100` stock of every item, when a volunteer tries to distribute ration on `"2026-12-14"`, then it is refused because the family is under review, stock does not change, and no slip number is used.
- R16-b: Given `"Zafar Iqbal"` (CNIC `"42101-2222222-2"`, 3 members, income 60,000, status **not eligible**) and `100` stock of every item, when a volunteer tries to distribute ration on `"2026-12-14"`, then it is refused because the family is not eligible, stock does not change, and no slip number is used.
- R18-a: Given eligible family `"Rashid Ali"` (CNIC `"42101-1111111-1"`, 4 members) already received ration on `"2026-12-05"` and `100` stock of every item remains, when a volunteer tries to distribute ration again in the same month on `"2026-12-28"`, then it is refused as already received this month, stock does not change, and no slip number is used.
- R18-b: Given eligible family `"Rashid Ali"` (CNIC `"42101-1111111-1"`, 4 members) received ration on `"2026-12-31"` and stock has `100` of every item, when a volunteer distributes ration on the next day `"2027-01-01"` (new calendar month), then it is accepted and receives a new slip.
- R19-a: Given eligible family `"Sana Bibi"` (CNIC `"42101-3333333-1"`, 4 members — upper limit of Small package) and `50` stock of every item, when ration is distributed on `"2026-12-14"`, then it is accepted with the Small package (`10` flour, `5` rice, `2` sugar, `2` oil, `2` daal).
- R19-b: Given eligible family `"Tariq Mehmood"` (CNIC `"42101-3333333-2"`, 5 members — lower limit of Large package) and `50` stock of every item, when ration is distributed on `"2026-12-14"`, then it is accepted with the Large package (`20` flour, `10` rice, `4` sugar, `4` oil, `4` daal).
- R19-c: Given eligible 5-member family `"Tariq Mehmood"` (needs Large package including `4` litres of oil) and stock has `50` flour, `50` rice, `50` sugar, `3` oil (1 litre short), and `50` daal, when ration is distributed on `"2026-12-14"`, then it is refused for insufficient stock and all 5 stock amounts (`50, 50, 50, 3, 50`) remain completely unchanged.
- R20-a: Given eligible 4-member family `"Sana Bibi"` and stock is `30` flour, `15` rice, `6` sugar, `6` oil, `6` daal, when ration is distributed on `"2026-12-14"`, then remaining stock becomes `20` flour, `10` rice, `4` sugar, `4` oil, `4` daal.
- R20-b: Given eligible 4-member family `"Sana Bibi"` and stock is **exactly enough** for one Small package (`10` flour, `5` rice, `2` sugar, `2` oil, `2` daal), when ration is distributed on `"2026-12-14"`, then it is accepted and remaining stock for all 5 items is `0`.
- R21-a: Given two eligible families `"Sana Bibi"` and `"Tariq Mehmood"` and `100` stock of every item, when `"Sana Bibi"` receives ration first and `"Tariq Mehmood"` receives ration second, then `"Sana Bibi"` gets slip `"SLIP-0001"` and `"Tariq Mehmood"` gets slip `"SLIP-0002"`.
- R21-b: Given `"Sana Bibi"` received `"SLIP-0001"`, followed by three refused attempts (unregistered CNIC, duplicate month claim, and short stock), when `"Tariq Mehmood"` then receives a valid ration after stock is replenished, then `"Tariq Mehmood"` gets `"SLIP-0002"` (refused tries did not skip any slip number).

## 5. Edge cases
- Distributing on `"2026-12-31"` and then on `"2027-01-01"` succeeds because `"once a month"` is checked by calendar month (`2026-12` vs. `2027-01`), not a rolling 30-day timer.
- If four items have plenty of stock (`100` each) and just one item (`daal`) is short by `1` kg, no partial deduction happens — all 5 stock balances remain untouched.
- If multiple failures apply at once (for example, an unregistered CNIC when stock is 0, or a `"review"` family when stock is 0), the desk reports the earlier priority reason (unregistered first, status second, monthly duplicate third, stock fourth).
- Malformed dates such as `""` or `"14-12-2026"` are refused cleanly without changing stock or slip numbers.

## 6. Not included
- Physical paper/thermal printer integration.
- Custom or partial ration packages (families always get the exact Small or Large package).
- Cancelling or reversing a completed ration slip.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does "once a month" mean — 30 days apart or calendar month? Can a family take ration on 31 December and 1 January? | Calendar month (`YYYY-MM`). Yes, 31 December is December's ration and 1 January is January's ration. |
| What should a slip number look like, and does a refused attempt use up a slip number? | Sequential numbered codes starting at `SLIP-0001`, `SLIP-0002`, etc. No, refused attempts never use a slip number. |
| Which check comes first if more than one rule fails? | Check in order: 1) valid date and CNIC is registered, 2) family is eligible, 3) family has not taken ration in that calendar month, 4) stock is enough for all 5 items. |

## 8. Change log
- v1 (2026-12-12): first version
