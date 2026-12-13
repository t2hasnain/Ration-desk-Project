import type { DeskData } from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk-data";

export function loadDeskData(): DeskData | undefined {
  if (typeof window === "undefined") return undefined;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as DeskData;
  } catch {
    return undefined;
  }
}

export function saveDeskData(data: DeskData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
