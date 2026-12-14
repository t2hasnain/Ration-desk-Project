import type { Family, MonthlyReport } from "./ration-desk";

/** Turns a monthly report into CSV text that opens in Excel. CNICs are always masked. */
export function formatMonthlyReportCsv(
  month: string,
  report: MonthlyReport,
  getFamily: (cnic: string) => Family | undefined
): string {
  throw new Error("Not built yet");
}
