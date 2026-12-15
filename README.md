# Ration Desk

**Live app:** https://ration-desk-project.vercel.app/

## What it does
A web application for a welfare desk in Karachi to manage monthly ration distribution without paper registers or WhatsApp. Staff sign in to register families and check eligibility, track ration stock and low-stock warnings, issue sequential monthly ration slips with masked CNICs, and export monthly reports to CSV — backed by Supabase PostgreSQL and server-enforced Supervisor/Volunteer roles.

## Features
- [x] Feature 1: Families (R1–R10, eligibility calculation, masked CNICs, status filters, this-month status & shortcut)
- [x] Feature 2: Stock (R11–R15, 5 items, low-stock warnings, Small/Large package capacity)
- [x] Feature 3: Distribution day (R16–R21, searchable masked family picker + manual CNIC box, atomic stock deduction, sequential slips)
- [x] Feature 4: Monthly report (R22–R26, area breakdown, stock used, unserved eligible list, Excel-ready masked CSV download)
- [ ] Change 1 (pending client change card)
- [ ] Change 2 (pending client change card)
- [x] Optional level 2: database (Supabase PostgreSQL with 4 relational tables in `db/schema.sql`)
- [x] Optional level 3: login (Supabase Auth HTTP-only JWT sessions, `proxy.ts` route protection, Supervisor/Volunteer roles via `SUPERVISOR_EMAILS`)

## How to run it
```bash
npm install
npm run dev
```
Then open http://localhost:3000

*(For local Supabase persistence & auth, copy `.env.example` to `.env.local`, fill in your Supabase keys + `SUPERVISOR_EMAILS`, and run `db/schema.sql` in the Supabase SQL Editor.)*

## How to run the tests
```bash
npm test
```
Runs all **71 automated Vitest tests** across 7 test files (pure business rules in `lib/ration-desk.ts` require no database connection).

## Made by
Hasnain Iqbal · SMIT BootCamp 8.0
