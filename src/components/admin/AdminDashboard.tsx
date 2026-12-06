import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { formatMoney } from "@/lib/rental";
import { CURRENCY } from "@/lib/products";
import { ProductEditor, type EditableProduct } from "./ProductEditor";

export function AdminDashboard({ email }: { email: string }) {
  const queryClient = useQueryClient();
  const [products, setProducts] = useState<EditableProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "rent" | "unstitched">("all");
  const [editing, setEditing] = useState<EditableProduct | "new" | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("id, handle, title, description, kind, price, size, images, is_available, sort_order")
      .order("kind")
      .order("sort_order")
      .order("created_at", { ascending: false });
    if (error) toast.error("Could not load products");
    else setProducts(data as EditableProduct[]);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const afterChange = async () => {
    setEditing(null);
    await load();
    await queryClient.invalidateQueries({ queryKey: ["products"] });
    await queryClient.invalidateQueries({ queryKey: ["product"] });
  };

  const toggleAvailable = async (p: EditableProduct) => {
    const { error } = await supabase
      .from("products")
      .update({ is_available: !p.is_available })
      .eq("id", p.id);
    if (error) { toast.error(error.message); return; }
    toast.success(p.is_available ? `${p.title} hidden as unavailable` : `${p.title} is available`);
    await afterChange();
  };

  const shown = products.filter((p) => filter === "all" || p.kind === filter);

  if (editing) {
    return (
      <ProductEditor
        product={editing === "new" ? null : editing}
        onCancel={() => setEditing(null)}
        onSaved={afterChange}
      />
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-primary">Shop admin</p>
          <h1 className="mt-1 text-4xl">Products</h1>
          <p className="mt-1 truncate text-sm text-muted-foreground">Signed in as {email}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-full" onClick={() => supabase.auth.signOut()}>
            Sign out
          </Button>
          <Button className="rounded-full" onClick={() => setEditing("new")}>
            Add product
          </Button>
        </div>
      </div>

      <div className="mt-8 flex gap-2" role="group" aria-label="Filter products">
        {(["all", "rent", "unstitched"] as const).map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-4 py-2 text-sm capitalize transition-colors ${filter === f ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}
          >
            {f === "rent" ? "To rent" : f}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-10 text-muted-foreground">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="mt-10 text-muted-foreground">No products yet. Add your first one.</p>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {shown.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 sm:gap-4"
            >
              <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-blush sm:size-20">
                {p.images[0] && (
                  <img
                    src={p.images[0]}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover object-top"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{p.title}</p>
                <p className="text-sm text-muted-foreground">
                  {p.kind === "rent" ? "Rent" : "Unstitched"} · {formatMoney(p.price, CURRENCY)}
                  {p.kind === "rent" ? "/day" : ""} · {p.size}
                </p>
                <button
                  type="button"
                  onClick={() => toggleAvailable(p)}
                  className={`mt-1 text-xs underline ${p.is_available ? "text-sage-deep" : "text-destructive"}`}
                >
                  {p.is_available ? "Available" : "Unavailable"} — tap to change
                </button>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 rounded-full"
                onClick={() => setEditing(p)}
              >
                Edit
              </Button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
