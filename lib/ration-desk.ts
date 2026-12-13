/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  const parts = cnic.split("-");
  if (parts.length !== 3) return cnic;
  return `${parts[0]}-*******-${parts[2]}`;
}

type InternalState = {
  families: Family[];
  stock: Record<Item, number>;
  distributions: unknown[];
  lastSlip: number;
};

function createEmptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function cloneState(saved?: DeskData): InternalState {
  if (!saved || typeof saved !== "object") {
    return {
      families: [],
      stock: createEmptyStock(),
      distributions: [],
      lastSlip: 0,
    };
  }
  const s = saved as Partial<InternalState>;
  return {
    families: Array.isArray(s.families) ? s.families.map((f) => ({ ...f })) : [],
    stock: { ...createEmptyStock(), ...(s.stock ?? {}) },
    distributions: Array.isArray(s.distributions) ? [...s.distributions] : [],
    lastSlip: typeof s.lastSlip === "number" ? s.lastSlip : 0,
  };
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const state = cloneState(saved);

  return {
    registerFamily(): Result<{ status: Status }> {
      throw new Error("Not built yet");
    },
    getFamily(cnic: string): Family | undefined {
      const found = state.families.find((f) => f.cnic === cnic);
      return found ? { ...found } : undefined;
    },
    addStock(): Result {
      throw new Error("Not built yet");
    },
    getStock(): Record<Item, number> {
      return { ...state.stock };
    },
    getLowStockItems(): Item[] {
      throw new Error("Not built yet");
    },
    distribute(): Result<{ slip: string; package: Record<Item, number> }> {
      throw new Error("Not built yet");
    },
    getMonthlyReport(): MonthlyReport {
      throw new Error("Not built yet");
    },
    getData(): DeskData {
      return cloneState(state);
    },
  };
}
