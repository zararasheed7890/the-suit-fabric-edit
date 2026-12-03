import { describe, expect, it } from "vitest";
import { savingsFromRenting } from "@/lib/rental";
import { buildOrderMessage, whatsappOrderUrl, type OrderLine } from "@/lib/whatsapp";

const rental: OrderLine = {
  title: "Blush Suit",
  option: "Small",
  rental: true,
  quantity: 3,
  unitPrice: 1500,
  currency: "PKR",
  rentalDate: "2026-12-12",
};
const fabric: OrderLine = {
  title: "Printed Lawn",
  option: "",
  rental: false,
  quantity: 1,
  unitPrice: 2950,
  currency: "PKR",
  rentalDate: null,
};

describe("WhatsApp order", () => {
  it("forwards the dress, the chosen day, the days and the price for a rental", () => {
    const msg = buildOrderMessage("Shop", [rental]);
    expect(msg).toContain("Blush Suit (Small)");
    expect(msg).toContain("from Sat, 12 Dec 2026 for 3 days");
    expect(msg).toContain("Rs. 4,500");
  });

  it("uses the same message for unstitched purchases and totals everything", () => {
    const msg = buildOrderMessage("Shop", [rental, fabric]);
    expect(msg).toContain("Printed Lawn × 1 — Rs. 2,950");
    expect(msg).toContain("Total: Rs. 7,450");
  });

  it("opens a WhatsApp chat with the shop's number and the order as text", () => {
    const url = whatsappOrderUrl("+92 300 1234567", "hello there");
    expect(url).toBe("https://wa.me/923001234567?text=hello%20there");
  });
});

describe("rent instead of buy", () => {
  it("keeps the difference for every function", () => {
    expect(savingsFromRenting(20000, 1500, 4)).toBe(74000);
  });
});
