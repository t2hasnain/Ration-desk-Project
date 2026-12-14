# Plan: Persist welfare desk records in a shared cloud database

- Spec: specs/05-database/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Use **Supabase (PostgreSQL Free Tier)** with `@supabase/supabase-js` strictly on the server while leaving `lib/ration-desk.ts` 100% pure and untouched. Commit the relational SQL schema in `db/schema.sql` (`families`, `stock`, `distributions`, `desk_meta`). Create pure row-to-`DeskData` mappers and server-only persistence helpers in `lib/db.ts` (initializing the Supabase client lazily inside functions so `npm test` and `npm run build` succeed on GitHub Actions without secrets). Expose server endpoints (`app/api/desk/route.ts`) that load current rows into `createRationDesk(saved)`, run the pure rule methods (`registerFamily`, `addStock`, `distribute`, `getMonthlyReport`), and persist validated updates back to Supabase tables.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| `db/schema.sql` | new | PostgreSQL DDL for Supabase SQL Editor creating `families`, `stock` (seeded with the 5 items at `0`), `distributions`, and `desk_meta` (`last_slip`) tables |
| `lib/supabase-server.ts` | new | Server-only helper `getSupabaseAdmin()` lazily creating a Supabase client inside a function using `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` |
| `lib/db.ts` | new | Pure `rowsToDeskData(...)` mapper plus server-only `loadDeskFromDb()`, `saveFamilyToDb()`, `saveStockToDb()`, and `saveDistributionToDb()` |
| `app/api/desk/route.ts` | new | Next.js Server Route Handler (`GET` state/report, `POST` registerFamily / addStock / distribute) validating via `createRationDesk` before writing to Supabase |
| `app/lib/desk-client.ts` | new | Client fetch wrapper replacing `localStorage` calls in `/families`, `/stock`, `/distribute`, and `/report` pages so all devices share live Supabase data |
| `app/families/page.tsx`, `app/stock/page.tsx`, `app/distribute/page.tsx`, `app/report/page.tsx` | changed | Load and mutate desk data through `/api/desk` instead of browser-only `localStorage` |
| `.env.example` | changed | Documents `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (no real values) |
| `package.json` | changed | Adds `@supabase/supabase-js` dependency |
| `tests/05-database.test.ts` | new | Unit & mock-repository tests verifying `D1-a` through `D5-a` without requiring live secrets in CI |

## 3. Data
Relational PostgreSQL schema in `db/schema.sql` (run in Supabase SQL Editor):
```sql
CREATE TABLE IF NOT EXISTS families (
  id BIGSERIAL PRIMARY KEY,
  cnic TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  area TEXT NOT NULL,
  members INTEGER NOT NULL CHECK (members BETWEEN 1 AND 20),
  income INTEGER NOT NULL CHECK (income >= 0),
  status TEXT NOT NULL CHECK (status IN ('eligible', 'review', 'not_eligible')),
  approved_by TEXT,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stock (
  item TEXT PRIMARY KEY CHECK (item IN ('flour', 'rice', 'sugar', 'oil', 'daal')),
  quantity INTEGER NOT NULL DEFAULT 0 CHECK (quantity >= 0)
);

INSERT INTO stock (item, quantity) VALUES
  ('flour', 0), ('rice', 0), ('sugar', 0), ('oil', 0), ('daal', 0)
ON CONFLICT (item) DO NOTHING;

CREATE TABLE IF NOT EXISTS distributions (
  id BIGSERIAL PRIMARY KEY,
  slip TEXT UNIQUE NOT NULL,
  cnic TEXT NOT NULL REFERENCES families(cnic),
  dist_date TEXT NOT NULL,
  dist_month TEXT NOT NULL,
  area TEXT NOT NULL,
  flour INTEGER NOT NULL,
  rice INTEGER NOT NULL,
  sugar INTEGER NOT NULL,
  oil INTEGER NOT NULL,
  daal INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS desk_meta (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  last_slip INTEGER NOT NULL DEFAULT 0 CHECK (last_slip >= 0)
);

INSERT INTO desk_meta (id, last_slip) VALUES (1, 0)
ON CONFLICT (id) DO NOTHING;
```

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| `getSupabaseAdmin()` | None (reads `process.env` inside function) | Server `SupabaseClient` | D5 |
| `rowsToDeskData(rows)` | `{ families, stock, distributions, lastSlip }` | `DeskData` compatible with `createRationDesk(saved)` | D1, D5 |
| `loadDeskFromDb()` | None | `{ desk: RationDesk, data: DeskData }` loaded from Supabase tables in registration order (`ORDER BY id ASC`) | D1, D2 |
| `registerFamilyInDb(input)` | `FamilyInput` | Runs `desk.registerFamily(input)`; inserts into `families` only if `ok: true` | D1, D2, D3 |
| `addStockInDb(item, quantity)` | `item: string`, `quantity: number` | Runs `desk.addStock(item, quantity)`; updates `stock` row only if `ok: true` | D1, D2, D3 |
| `distributeInDb(cnic, date)` | `cnic: string`, `date: string` | Runs `desk.distribute(cnic, date)`; writes `distributions`, `stock`, and `desk_meta.last_slip` only if `ok: true` | D1, D2, D3, D4 |

## 5. Screens
- All four existing screens (`/families`, `/stock`, `/distribute`, `/report`) keep their monochrome `Poppins` design and masked CNICs (`R9`), now backed by `/api/desk` (Supabase Postgres) with disable-while-saving buttons and clear loading/error states:
  - **Families (`/families`):** Adds status filter pills (`All`, `Eligible`, `Review`, `Not eligible`), a `"This month"` column showing `Served (SLIP-XXXX)` or `Not served`, and a **Give ration** button for unserved eligible families redirecting to `/distribute?family=<id>` (using database row `id`, never full CNIC in the URL).
  - **Stock (`/stock`):** Adds a package capacity indicator showing how many Small or Large packages current stock can serve.
  - **Distribution (`/distribute`):** Adds a searchable family picker (search by name, area, or masked CNIC; displays Name · Masked CNIC · Area · Members/Package · Status without exposing full CNIC), pre-selects `?family=<id>` when arriving from `/families`, keeps the manual CNIC input box (for `R17` testing and direct entry), and shows a Recent Slips table for the current month with a **View slip** button.
  - **Report (`/report`):** Loads live Supabase monthly report data and exports Excel-compatible masked CSV.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| `D1-a: rowsToDeskData reconstructs families order, 5 stock items, distributions, and next slip counter` | D1-a | `tests/05-database.test.ts` |
| `D2-a: persisted table rows reload into a fresh createRationDesk instance with identical state` | D2-a | `tests/05-database.test.ts` |
| `D3-a: refused registration returns error and performs zero database writes` | D3-a | `tests/05-database.test.ts` |
| `D4-a: accepted distribution writes slip, updated stock rows, and incremented last_slip` | D4-a | `tests/05-database.test.ts` |
| `D4-b: refused distribution due to short stock leaves stored stock and last_slip untouched` | D4-b | `tests/05-database.test.ts` |
| `D5-a: importing lib/db and lib/ration-desk succeeds without Supabase env vars at module load` | D5-a | `tests/05-database.test.ts` |

## 7. Risks
- **GitHub Actions CI build failure without env vars:** GitHub's `Tests` workflow runs `npm test` and `npm run build` with NO `.env.local`. Never call `createClient(...)` at the top of a module or prerender DB queries at build time; initialize Supabase only inside functions and mark `/api/desk` with `export const dynamic = "force-dynamic"`.
- **Leaking `SUPABASE_SERVICE_ROLE_KEY` to client bundles:** Add `import "server-only"` (or keep strictly under `lib/supabase-server.ts` imported only by `app/api/...`) and never prefix `SUPABASE_SERVICE_ROLE_KEY` with `NEXT_PUBLIC_`.
