import { describe, expect, it } from "vitest";
import { rentalTotal } from "@/lib/rental";

describe("rental pricing", () => {
  it("charges the per-day price for each day the client chooses", () => {
    expect(rentalTotal(1500, 1)).toBe(1500);
    expect(rentalTotal(1500, 3)).toBe(4500);
  });

  it("never charges for less than one day", () => {
    expect(rentalTotal(1500, 0)).toBe(1500);
  });
});
