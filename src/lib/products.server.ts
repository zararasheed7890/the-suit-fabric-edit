import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { PRODUCT_COLUMNS, toProduct, type Product, type ProductKind } from "./products";

// Public, read-only client: products are readable by everyone.
function publicClient() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("The shop's backend is not connected");
  return createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function listProducts(kind: ProductKind): Promise<Product[]> {
  const { data, error } = await publicClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("kind", kind)
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("listProducts failed:", error.message);
    throw new Error("Could not load the products");
  }
  return data.map(toProduct);
}

export async function getProductByHandle(handle: string): Promise<Product | null> {
  const { data, error } = await publicClient()
    .from("products")
    .select(PRODUCT_COLUMNS)
    .eq("handle", handle)
    .maybeSingle();
  if (error) {
    console.error("getProductByHandle failed:", error.message);
    throw new Error("Could not load the product");
  }
  return data ? toProduct(data) : null;
}
