import {
  ITEMS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type FamilyInput,
  type Item,
  type MonthlyReport,
  type Result,
  type Status,
} from "./ration-desk";
import { getSupabaseAdmin } from "./supabase-server";

export type FamilyRow = {
  id: number;
  cnic: string;
  name: string;
  phone: string;
  area: string;
  members: number;
  income: number;
  status: Status;
  approved_by?: string | null;
  approved_at?: string | null;
};

export type StockRow = {
  item: Item;
  quantity: number;
};

export type DistributionRow = {
  id?: number;
  slip: string;
  cnic: string;
  dist_date: string;
  dist_month: string;
  area: string;
  flour: number;
  rice: number;
  sugar: number;
  oil: number;
  daal: number;
};

export type DeskDbRows = {
  families: FamilyRow[];
  stock: StockRow[];
  distributions: DistributionRow[];
  lastSlip: number;
};

export type DeskRepository = {
  loadRows(): Promise<DeskDbRows>;
  insertFamily(row: Omit<FamilyRow, "id" | "approved_by" | "approved_at">): Promise<void>;
  updateStockQuantity(item: Item, quantity: number): Promise<void>;
  saveDistribution(
    row: Omit<DistributionRow, "id">,
    newStock: Record<Item, number>,
    lastSlip: number
  ): Promise<void>;
};

export type PublicFamily = {
  id: number;
  name: string;
  maskedCnic: string;
  area: string;
  members: number;
  status: Status;
  approvedBy: string | null;
  thisMonthSlip: string | null;
};

export type PublicSlip = {
  slip: string;
  familyId: number | null;
  name: string;
  maskedCnic: string;
  area: string;
  date: string;
  month: string;
  size: "Small" | "Large";
  package: Record<Item, number>;
};

export type DeskSnapshot = {
  month: string;
  families: PublicFamily[];
  stock: Record<Item, number>;
  lowStock: Item[];
  slips: PublicSlip[];
  report: {
    familiesServed: number;
    byArea: MonthlyReport["byArea"];
    stockUsed: MonthlyReport["stockUsed"];
    notServed: Array<{ id: number; name: string; maskedCnic: string }>;
  };
};

/** Reconstructs DeskData for createRationDesk(saved) from relational table rows. */
export function rowsToDeskData(rows: DeskDbRows): DeskData {
  const stock: Record<Item, number> = { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
  for (const row of rows.stock) {
    if (ITEMS.includes(row.item)) {
      stock[row.item] = row.quantity;
    }
  }

  const familyMembers = new Map(rows.families.map((f) => [f.cnic, f.members]));

  return {
    families: rows.families.map((f) => ({
      name: f.name,
      cnic: f.cnic,
      phone: f.phone,
      area: f.area,
      members: f.members,
      income: f.income,
      status: f.status,
    })),
    stock,
    distributions: rows.distributions.map((d) => ({
      slip: d.slip,
      cnic: d.cnic,
      date: d.dist_date,
      month: d.dist_month,
      area: d.area,
      packageSize: (familyMembers.get(d.cnic) ?? 4) <= 4 ? "Small" : "Large",
      package: {
        flour: d.flour,
        rice: d.rice,
        sugar: d.sugar,
        oil: d.oil,
        daal: d.daal,
      },
    })),
    lastSlip: rows.lastSlip,
  };
}

export async function registerFamilyWithRepo(
  repo: DeskRepository,
  input: FamilyInput
): Promise<Result<{ status: Status }>> {
  const rows = await repo.loadRows();
  const desk = createRationDesk(rowsToDeskData(rows));
  const result = desk.registerFamily(input);
  if (!result.ok) return result;

  await repo.insertFamily({
    cnic: input.cnic,
    name: input.name.trim(),
    phone: input.phone,
    area: input.area,
    members: input.members,
    income: input.income,
    status: result.status,
  });
  return result;
}

export async function addStockWithRepo(
  repo: DeskRepository,
  item: string,
  quantity: number
): Promise<Result> {
  const rows = await repo.loadRows();
  const desk = createRationDesk(rowsToDeskData(rows));
  const result = desk.addStock(item, quantity);
  if (!result.ok) return result;

  const updated = desk.getStock();
  await repo.updateStockQuantity(item as Item, updated[item as Item]);
  return result;
}

export async function distributeWithRepo(
  repo: DeskRepository,
  cnic: string,
  date: string
): Promise<Result<{ slip: string; package: Record<Item, number> }>> {
  const rows = await repo.loadRows();
  const desk = createRationDesk(rowsToDeskData(rows));
  const result = desk.distribute(cnic, date);
  if (!result.ok) return result;

  const family = desk.getFamily(cnic);
  const newStock = desk.getStock();
  const nextSlip = rows.lastSlip + 1;

  await repo.saveDistribution(
    {
      slip: result.slip,
      cnic,
      dist_date: date,
      dist_month: date.slice(0, 7),
      area: family?.area ?? "",
      flour: result.package.flour,
      rice: result.package.rice,
      sugar: result.package.sugar,
      oil: result.package.oil,
      daal: result.package.daal,
    },
    newStock,
    nextSlip
  );

  return result;
}

/** Creates a Supabase-backed DeskRepository using the server-only client. */
export function createSupabaseRepository(): DeskRepository {
  return {
    async loadRows(): Promise<DeskDbRows> {
      const supabase = getSupabaseAdmin();
      const [famRes, stockRes, distRes, metaRes] = await Promise.all([
        supabase.from("families").select("*").order("id", { ascending: true }),
        supabase.from("stock").select("item, quantity"),
        supabase.from("distributions").select("*").order("id", { ascending: true }),
        supabase.from("desk_meta").select("last_slip").eq("id", 1).maybeSingle(),
      ]);

      if (famRes.error) throw new Error(famRes.error.message);
      if (stockRes.error) throw new Error(stockRes.error.message);
      if (distRes.error) throw new Error(distRes.error.message);
      if (metaRes.error) throw new Error(metaRes.error.message);

      return {
        families: (famRes.data ?? []) as FamilyRow[],
        stock: (stockRes.data ?? []) as StockRow[],
        distributions: (distRes.data ?? []) as DistributionRow[],
        lastSlip: metaRes.data?.last_slip ?? 0,
      };
    },

    async insertFamily(row) {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase.from("families").insert(row);
      if (error) throw new Error(error.message);
    },

    async updateStockQuantity(item, quantity) {
      const supabase = getSupabaseAdmin();
      const { error } = await supabase
        .from("stock")
        .upsert({ item, quantity }, { onConflict: "item" });
      if (error) throw new Error(error.message);
    },

    async saveDistribution(row, newStock, lastSlip) {
      const supabase = getSupabaseAdmin();
      const { error: distErr } = await supabase.from("distributions").insert(row);
      if (distErr) throw new Error(distErr.message);

      const stockRows = ITEMS.map((item) => ({ item, quantity: newStock[item] }));
      const { error: stockErr } = await supabase
        .from("stock")
        .upsert(stockRows, { onConflict: "item" });
      if (stockErr) throw new Error(stockErr.message);

      const { error: metaErr } = await supabase
        .from("desk_meta")
        .upsert({ id: 1, last_slip: lastSlip }, { onConflict: "id" });
      if (metaErr) throw new Error(metaErr.message);
    },
  };
}

/** Builds a browser-safe snapshot (never exposes raw CNICs). */
export async function loadDeskSnapshot(month: string): Promise<DeskSnapshot> {
  const repo = createSupabaseRepository();
  const rows = await repo.loadRows();
  const desk = createRationDesk(rowsToDeskData(rows));

  const monthDists = rows.distributions.filter((d) => d.dist_month === month);
  const slipByCnic = new Map(monthDists.map((d) => [d.cnic, d.slip]));
  const familyByCnic = new Map(rows.families.map((f) => [f.cnic, f]));

  const families: PublicFamily[] = rows.families.map((f) => ({
    id: f.id,
    name: f.name,
    maskedCnic: maskCnic(f.cnic),
    area: f.area,
    members: f.members,
    status: f.status,
    approvedBy: f.approved_by ?? null,
    thisMonthSlip: slipByCnic.get(f.cnic) ?? null,
  }));

  const slips: PublicSlip[] = [...monthDists].reverse().map((d) => {
    const fam = familyByCnic.get(d.cnic);
    return {
      slip: d.slip,
      familyId: fam?.id ?? null,
      name: fam?.name ?? "",
      maskedCnic: maskCnic(d.cnic),
      area: d.area,
      date: d.dist_date,
      month: d.dist_month,
      size: (fam?.members ?? 4) <= 4 ? "Small" : "Large",
      package: {
        flour: d.flour,
        rice: d.rice,
        sugar: d.sugar,
        oil: d.oil,
        daal: d.daal,
      },
    };
  });

  const rawReport = desk.getMonthlyReport(month);
  const notServed = rawReport.notServed.map((cnic) => {
    const fam = familyByCnic.get(cnic);
    return {
      id: fam?.id ?? 0,
      name: fam?.name ?? "",
      maskedCnic: maskCnic(cnic),
    };
  });

  return {
    month,
    families,
    stock: desk.getStock(),
    lowStock: desk.getLowStockItems(),
    slips,
    report: {
      familiesServed: rawReport.familiesServed,
      byArea: rawReport.byArea,
      stockUsed: rawReport.stockUsed,
      notServed,
    },
  };
}

/** Resolves a safe familyId to its CNIC on the server for distribution. */
export async function resolveFamilyCnicById(familyId: number): Promise<string | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("families")
    .select("cnic")
    .eq("id", familyId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data?.cnic ?? null;
}

/** Loads a single family row by ID for server-side approval checks. */
export async function getFamilyRowById(familyId: number): Promise<FamilyRow | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("families")
    .select("*")
    .eq("id", familyId)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as FamilyRow | null) ?? null;
}

/** Marks a "review" family as "eligible" and records the approving supervisor. */
export async function markFamilyApprovedInDb(
  familyId: number,
  approvedBy: string
): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("families")
    .update({
      status: "eligible",
      approved_by: approvedBy,
      approved_at: new Date().toISOString(),
    })
    .eq("id", familyId)
    .eq("status", "review");
  if (error) throw new Error(error.message);
}
