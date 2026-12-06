// The shop's own catalogue: the owner manages it from the admin panel, saved in Lovable Cloud.
import type { Database } from "@/integrations/supabase/types";

export type ProductKind = "rent" | "unstitched";
export const CURRENCY = "PKR";
export const PHOTO_BUCKET = "product-photos";

export interface Product {
  id: string;
  handle: string;
  title: string;
  description: string;
  kind: ProductKind;
  // Rupees: per day for a rental, per piece for unstitched.
  price: number;
  size: string;
  images: string[];
  available: boolean;
}

export type ProductRow = Pick<
  Database["public"]["Tables"]["products"]["Row"],
  | "id"
  | "handle"
  | "title"
  | "description"
  | "kind"
  | "price"
  | "size"
  | "images"
  | "is_available"
>;

export const PRODUCT_COLUMNS =
  "id, handle, title, description, kind, price, size, images, is_available";

export function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    handle: row.handle,
    title: row.title,
    description: row.description,
    kind: row.kind === "unstitched" ? "unstitched" : "rent",
    price: row.price,
    size: row.size,
    images: row.images,
    available: row.is_available,
  };
}

export function isRental(product: Product): boolean {
  return product.kind === "rent";
}

/** "Gulabi Sequin Frock!" -> "gulabi-sequin-frock"; used for a product's web address. */
export function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "dress"
  );
}
