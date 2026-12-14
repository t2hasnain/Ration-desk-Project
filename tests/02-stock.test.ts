import { describe, expect, it } from "vitest";
import {
  LARGE_PACKAGE,
  SMALL_PACKAGE,
  createRationDesk,
} from "@/lib/ration-desk";

describe("Feature 2: Stock (R11 to R15)", () => {
  it("R11-a: new desk starts with 0 stock for all 5 items", () => {
    const desk = createRationDesk();

    expect(desk.getStock()).toEqual({ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R12-a: adding positive whole stock accumulates item total", () => {
    const desk = createRationDesk();

    expect(desk.addStock("rice", 50)).toMatchObject({ ok: true });
    expect(desk.addStock("rice", 25)).toMatchObject({ ok: true });
    expect(desk.getStock()).toEqual({ flour: 0, rice: 75, sugar: 0, oil: 0, daal: 0 });
  });

  it("R12-b: adding quantity 0 is refused and changes nothing", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 50);

    const result = desk.addStock("rice", 0);

    expect(result.ok).toBe(false);
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-c: adding negative quantity -5 is refused and changes nothing", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 50);

    const result = desk.addStock("rice", -5);

    expect(result.ok).toBe(false);
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-d: adding fractional quantity 2.5 is refused and changes nothing", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 50);

    const result = desk.addStock("rice", 2.5);

    expect(result.ok).toBe(false);
    expect(desk.getStock().rice).toBe(50);
  });

  it("R12-e: adding stock for unknown item is refused and changes nothing", () => {
    const desk = createRationDesk();
    desk.addStock("rice", 50);

    const result = desk.addStock("tea", 10);

    expect(result.ok).toBe(false);
    expect(desk.getStock()).toEqual({ flour: 0, rice: 50, sugar: 0, oil: 0, daal: 0 });
  });

  it("R13-a: small and large package constants match brief quantities", () => {
    expect(SMALL_PACKAGE).toEqual({ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 });
    expect(LARGE_PACKAGE).toEqual({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("R14-a: all 5 items are reported low when stock is 0", () => {
    const desk = createRationDesk();

    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R14-b: item just below threshold (39 flour) is reported low", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 39);
    desk.addStock("rice", 25);
    desk.addStock("sugar", 10);
    desk.addStock("oil", 10);
    desk.addStock("daal", 10);

    expect(desk.getLowStockItems()).toEqual(["flour"]);
  });

  it("R14-c: items exactly at threshold (40/20/8/8/8) are not reported low", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 40);
    desk.addStock("rice", 20);
    desk.addStock("sugar", 8);
    desk.addStock("oil", 8);
    desk.addStock("daal", 8);

    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R14-d: items just above threshold (41/21/9/9/9) are not reported low", () => {
    const desk = createRationDesk();
    desk.addStock("flour", 41);
    desk.addStock("rice", 21);
    desk.addStock("sugar", 9);
    desk.addStock("oil", 9);
    desk.addStock("daal", 9);

    expect(desk.getLowStockItems()).toEqual([]);
  });

  it("R15-a: refused negative addition never lets stock drop below 0", () => {
    const desk = createRationDesk();

    const result = desk.addStock("flour", -10);

    expect(result.ok).toBe(false);
    expect(desk.getStock().flour).toBe(0);
  });
});
