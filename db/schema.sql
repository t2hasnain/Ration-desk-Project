-- Ration Desk relational schema for Supabase PostgreSQL
-- Run this once in Supabase Dashboard -> SQL Editor.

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
  ('flour', 0),
  ('rice', 0),
  ('sugar', 0),
  ('oil', 0),
  ('daal', 0)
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
