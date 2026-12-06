import { formatMoney, formatRentalDate } from "@/lib/rental";

export interface OrderLine {
  title: string;
  option: string;
  rental: boolean;
  // Days for a rental, pieces for an item to buy.
  quantity: number;
  unitPrice: number;
  currency: string;
  rentalDate: string | null;
}

export function orderTotal(lines: OrderLine[]): number {
  return lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
}

export function buildOrderMessage(shopName: string, lines: OrderLine[]): string {
  const rent = lines.filter((l) => l.rental);
  const buy = lines.filter((l) => !l.rental);
  const currency = lines[0]?.currency ?? "PKR";
  const out: string[] = [`Assalam o Alaikum! I'd like to order from ${shopName}.`, ""];

  if (rent.length > 0) {
    out.push("*TO RENT*");
    for (const l of rent) {
      const days = `${l.quantity} day${l.quantity === 1 ? "" : "s"}`;
      const when = l.rentalDate ? `from ${formatRentalDate(l.rentalDate)} for ${days}` : days;
      out.push(
        `• ${l.title}${l.option ? ` (${l.option})` : ""} — ${when} — ${formatMoney(l.unitPrice * l.quantity, l.currency)}`,
      );
    }
    out.push("");
  }
  if (buy.length > 0) {
    out.push("*TO BUY (unstitched)*");
    for (const l of buy) {
      out.push(
        `• ${l.title}${l.option ? ` (${l.option})` : ""} × ${l.quantity} — ${formatMoney(l.unitPrice * l.quantity, l.currency)}`,
      );
    }
    out.push("");
  }
  out.push(
    `*Total: ${formatMoney(orderTotal(lines), currency)}*`,
    "",
    "Please confirm and share payment details.",
  );
  return out.join("\n");
}

/** A note asking to be told when the unstitched side opens, naming the fabrics the customer wants. */
export function buildNotifyMessage(shopName: string, fabrics: string[]): string {
  const wanted = fabrics.length > 0 ? ` I'm waiting for: ${fabrics.join(", ")}.` : "";
  return `Assalam o Alaikum! Please tell me when unstitched dresses arrive at ${shopName}.${wanted}`;
}

export function whatsappOrderUrl(number: string, message: string): string {
  const digits = number.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
