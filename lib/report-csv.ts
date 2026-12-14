import {
  AREAS,
  ITEMS,
  maskCnic,
  type Family,
  type Item,
  type MonthlyReport,
} from "./ration-desk";

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

/** Wraps a cell in quotes when it has a comma, quote or new line. */
function cell(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function row(...cells: Array<string | number>): string {
  return cells.map(cell).join(",");
}

/** Turns a monthly report into CSV text that opens in Excel. CNICs are always masked. */
export function formatMonthlyReportCsv(
  month: string,
  report: MonthlyReport,
  getFamily: (cnic: string) => Family | undefined
): string {
  const lines: string[] = [
    row("Monthly report", month),
    row("Families served", report.familiesServed),
    "",
    row("Area", "Families served"),
    ...AREAS.map((area) => row(area, report.byArea[area])),
    "",
    row("Item", "Stock used", "Unit"),
    ...ITEMS.map((item) => row(item, report.stockUsed[item], UNITS[item])),
    "",
    row("Eligible families not served", "CNIC"),
    ...report.notServed.map((cnic) => row(getFamily(cnic)?.name ?? "", maskCnic(cnic))),
  ];
  return lines.join("\r\n") + "\r\n";
}
