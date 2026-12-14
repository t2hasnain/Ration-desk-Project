# Spec: Persist welfare desk records in a shared cloud database

- Feature: 05 Database (Level 2)
- Status: Checked
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
When data lives only inside a single browser, two volunteers sitting at different laptops cannot see the same registered families, stock balances, or issued ration slips, and clearing browser history wipes everything. This feature stores families, stock items, ration distributions, and the last issued slip counter in structured cloud database tables so every device always shares the same live welfare desk records.

## 2. User stories
- As a desk volunteer working alongside other volunteers, I want every registered family, stock delivery, and ration slip saved in a shared cloud database, so that a second laptop or phone immediately sees the exact same data.
- As a welfare desk coordinator, I want desk data to survive clearing browser data or switching computers, so that monthly welfare records are never lost.
- As a lead reviewer, I want all business rules (`R1` to `R26`) to continue working identically and independently of the database connection, so that every rule can still be verified offline.

## 3. Rules
- D1: Families, the 5 stock item quantities, completed ration distributions, and the last slip number must be stored in separate structured relational tables rather than dumped into one single text or blob column.
- D2: Data saved on one device must appear identically when opened on a second device or in a fresh private browser window, and must remain intact after clearing browser storage.
- D3: Every existing business rule (`R1` to `R26`) must be enforced on the server before writing to the database; any refused registration, stock addition, or ration distribution must write nothing to any database table.
- D4: Giving ration must update the reduced stock quantities, the new distribution record, and the incremented slip counter together so stock and slip numbers never get out of sync.
- D5: All business rules must remain completely independent of the database so automated rule checks still run and pass when no database connection is configured.
- D6: On the Families screen, volunteers see each family's status for the current month (whether ration was already received with its slip number, or a quick **Give ration** shortcut for unserved eligible families) and can filter by status, without ever exposing full CNICs in the page or URL.
- D7: On the Distribution screen, volunteers can either search and pick a registered family by name, area, or masked CNIC (showing area, member count, package size, and status while keeping the full CNIC hidden) or type a CNIC manually, and can view recent slips issued this month.

## 4. Acceptance criteria
- D1-a: Given 2 registered families (`"Rashid Ali"` and `"Sana Bibi"`), stock balances (`50` flour, `30` rice, `10` sugar, `10` oil, `10` daal), 1 completed distribution (`"SLIP-0001"` on `"2026-12-14"`), and last slip counter `1` stored as structured table rows, when the server loads desk state from those rows, then all families in registration order, all 5 stock amounts, the distribution history, and the next slip number (`"SLIP-0002"`) match identically.
- D2-a: Given a volunteer registers `"Rashid Ali"` (`"42101-1234567-1"`), adds `50` kg of flour, and clears all browser data or opens the live app in an incognito window on a second device, when the Families and Stock screens load, then `"Rashid Ali"` (masked `"42101-*******-1"`) and `50` kg of flour are still displayed.
- D3-a: Given `"Rashid Ali"` is already saved in the database, when a volunteer submits an invalid registration (such as a 10-digit phone `"0300123456"` or duplicate CNIC `"42101-1234567-1"`), then the server refuses the action with a clear error message and writes no new or altered row to the database.
- D4-a: Given eligible 4-member family `"Sana Bibi"` and `20` flour, `10` rice, `4` sugar, `4` oil, `4` daal in the database with last slip `0`, when ration is distributed on `"2026-12-14"`, then the database persists `"SLIP-0001"`, updates last slip to `1`, and updates stored stock to `10` flour, `5` rice, `2` sugar, `2` oil, `2` daal.
- D4-b: Given eligible 5-member family `"Tariq Mehmood"` and insufficient oil (`2` litres instead of `4`) in the database with last slip `1`, when ration is requested, then the server refuses it and both the stored stock rows and stored last slip `1` remain unchanged.
- D5-a: Given an environment with no database credentials configured (such as automated test checks), when all business rule checks and the application build run, then every check passes without attempting an eager startup connection.

## 5. Edge cases
- An empty database on first deployment (zero families, zero distributions, or before stock rows are seeded) initializes cleanly with `0` for all 5 stock items and `0` for the last slip counter.
- Masked CNIC privacy (`R9`) still applies everywhere on screen; full CNICs stored in the database for exact lookup and ration distribution are masked before rendering in tables and reports.
- Free-tier cloud database cold starts or missing credentials return a clear error message instead of crashing the build.

## 6. Not included
- Offline-first browser sync queues when the internet is disconnected.
- Paid database tiers or credit-card-backed add-ons.
- User sign-in and supervisor approval roles (covered in Optional Level 3).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| Can we store the entire desk state as one big JSON string in a single database row? | No. Families, stock, rations, and the last slip number must live in proper relational database tables with their SQL schema committed in the repository. |
| Must all unit and hidden rule tests still work without connecting to the cloud database? | Yes. Keep every business rule pure and decoupled from database code so tests pass with zero database setup. |
| Where are database connection secrets kept? | Only in local secret environment files on your laptop and in Vercel Environment Variables — never committed to GitHub. |

## 8. Change log
- v1 (2026-12-12): first version (Supabase PostgreSQL cloud persistence)
- v2 (2026-12-14): added current-month ration status/shortcut on Families, searchable masked family picker and recent slips on Distribution, and package capacity indicator on Stock
