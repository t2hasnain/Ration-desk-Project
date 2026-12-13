# Spec: View and download monthly ration report

- Feature: 04 Monthly report
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of each month, nobody at the welfare desk currently knows how many families were helped, how much ration stock was consumed, or which eligible families missed their monthly package. This feature generates an instant monthly summary by area and item, lists unserved eligible families in registration order, and lets staff download the exact report as a spreadsheet-ready CSV file.

## 2. User stories
- As a welfare desk coordinator, I want to pick a calendar month and see how many families received ration overall and in each of the 5 areas, so that I can share accurate impact numbers with donors.
- As a welfare desk coordinator, I want to see the total amount of flour, rice, sugar, oil, and daal distributed in the selected month, so that I can plan next month's purchases.
- As a desk volunteer, I want to see which eligible families have not received ration in the selected month, so that we can follow up before the month ends.
- As a welfare desk coordinator, I want to download the monthly report as a CSV file that opens in Excel with masked CNICs, so that I can archive and share monthly records safely.

## 3. Rules
- R22: The monthly report counts the exact number of families that received ration during the selected calendar month (`YYYY-MM`), ignoring distributions from earlier or later months.
- R23: The report breaks down families served across all 5 areas (`Naya Nazimabad`, `Orangi`, `Korangi`, `Lyari`, `Malir`), always showing every area with `0` when no family in that area was served that month.
- R24: The report totals how much of each of the 5 items (`flour`, `rice`, `sugar`, `oil`, `daal`) was distributed during the selected month, showing `0` for any item not used.
- R25: The report identifies every **eligible** family that did not receive ration during the selected month, kept in the exact order those families were registered (`review` and `not eligible` families are never included in this list).
- R26: Volunteers can download the selected month's report as a CSV file that opens cleanly in Excel with the exact same numbers (selected month, total families served, all 5 area counts, all 5 stock amounts used, and unserved eligible families with name and masked CNIC — never a full CNIC).

## 4. Acceptance criteria
- R22-a: Given 2 families received ration in `"2026-12"` (`"2026-12-05"` and `"2026-12-20"`) and 1 family received ration in `"2026-11"` (`"2026-11-28"`), when we view the monthly report for `"2026-12"`, then total families served is `2`.
- R22-b: Given a month `"2026-10"` in which no rations were distributed at all, when we view the monthly report for `"2026-10"`, then total families served is `0`, every area count is `0`, and every stock-used item is `0`.
- R23-a: Given 2 families from `"Orangi"` and 1 family from `"Lyari"` received ration in `"2026-12"` and nobody from the other 3 areas was served, when we view the report for `"2026-12"`, then the area breakdown shows `"Naya Nazimabad": 0`, `"Orangi": 2`, `"Korangi": 0`, `"Lyari": 1`, and `"Malir": 0`.
- R24-a: Given one 4-member family (Small package: `10, 5, 2, 2, 2`) and one 6-member family (Large package: `20, 10, 4, 4, 4`) received ration in `"2026-12"`, and another Small package was given in `"2027-01"`, when we view the report for `"2026-12"`, then stock used is `30` flour, `15` rice, `6` sugar, `6` oil, and `6` daal.
- R25-a: Given three eligible families registered in order (`"Rashid Ali"` `"42101-1111111-1"`, `"Sana Bibi"` `"42101-2222222-2"`, `"Tariq Mehmood"` `"42101-3333333-3"`), plus one **review** family (`"Bilal"` `"42101-4444444-4"`) and one **not eligible** family (`"Zafar"` `"42101-5555555-5"`), when only `"Sana Bibi"` receives ration in `"2026-12"`, then the unserved eligible list for `"2026-12"` contains only `"Rashid Ali"` followed by `"Tariq Mehmood"` in registration order.
- R25-b: Given eligible family `"Rashid Ali"` received ration in `"2026-11"` but has not received ration in `"2026-12"`, when we view the report for `"2026-12"`, then `"Rashid Ali"` is included in the unserved eligible list for `"2026-12"`.
- R26-a: Given the `"2026-12"` report has `2` families served, area counts, stock used (`30` flour, `15` rice, `6` sugar, `6` oil, `6` daal), and unserved eligible family `"Tariq Mehmood"` (`"42101-3333333-3"`), when the CSV report is generated, then it contains structured comma-separated rows with those exact numbers, `"Tariq Mehmood"`, and masked CNIC `"42101-*******-3"`, and does not contain the full unmasked CNIC `"42101-3333333-3"`.

## 5. Edge cases
- Checking a month before any families were served (or a future month) returns `0` served, `0` in all 5 areas, `0` for all 5 stock items, and lists all currently registered eligible families as not served.
- Refused distribution attempts during a month never increase the served family count, area totals, or stock-used totals, and leave the eligible family in the unserved list.
- Family names containing a comma (such as `"Ali, Muhammad"`) are properly quoted in the CSV output so columns do not shift when opened in Excel.

## 6. Not included
- Multi-month or annual comparison charts.
- PDF export or direct email/WhatsApp report sharing.
- Filtering reports by volunteer name.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Should areas with zero distributions still appear in the monthly report and CSV? | Yes. Always show all 5 areas (`Naya Nazimabad`, `Orangi`, `Korangi`, `Lyari`, `Malir`), even when the count is 0. |
| Should `"review"` or `"not eligible"` families appear in the "not served this month" list? | No. Only **eligible** families who did not get ration in that month belong in that list, in the order they were registered. |
| What sections must the downloaded CSV contain, and how should CNICs appear in it? | Summary (month and families served), By Area (all 5 areas), Stock Used (all 5 items with units), and Eligible Families Not Served (name and masked CNIC `42101-*******-1`, never full CNIC). |

## 8. Change log
- v1 (2026-12-12): first version
