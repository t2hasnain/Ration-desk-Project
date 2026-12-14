import type { DeskData, FamilyInput, Item, Result, Status } from "./ration-desk";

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

export function rowsToDeskData(_rows: DeskDbRows): DeskData {
  throw new Error("Not built yet");
}

export async function registerFamilyWithRepo(
  _repo: DeskRepository,
  _input: FamilyInput
): Promise<Result<{ status: Status }>> {
  throw new Error("Not built yet");
}

export async function addStockWithRepo(
  _repo: DeskRepository,
  _item: string,
  _quantity: number
): Promise<Result> {
  throw new Error("Not built yet");
}

export async function distributeWithRepo(
  _repo: DeskRepository,
  _cnic: string,
  _date: string
): Promise<Result<{ slip: string; package: Record<Item, number> }>> {
  throw new Error("Not built yet");
}
