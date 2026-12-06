import { useState, type ChangeEvent, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { PHOTO_BUCKET, slugify, type ProductKind } from "@/lib/products";

export interface EditableProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  kind: ProductKind;
  price: number;
  size: string;
  images: string[];
  is_available: boolean;
  sort_order: number;
}

// Photos that ship with the site, so the owner can reuse them without uploading.
const libraryPhotos = [
  "navy-mirror",
  "plum-jacket",
  "black-gold",
  "pista-lace",
  "black-angrakha",
  "purple-sequin",
  "taupe-brocade",
  "pastel-floral",
  "gulabi-front",
  "gulabi-back",
  "unstitched-lawn",
  "unstitched-chiffon",
].map((n) => `/images/${n}.webp`);

const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

export function ProductEditor({
  product,
  onCancel,
  onSaved,
}: {
  product: EditableProduct | null;
  onCancel: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [title, setTitle] = useState(product?.title ?? "");
  const [kind, setKind] = useState<ProductKind>(product?.kind ?? "rent");
  const [price, setPrice] = useState(String(product?.price ?? ""));
  const [size, setSize] = useState(product?.size ?? "Medium");
  const [description, setDescription] = useState(product?.description ?? "");
  const [available, setAvailable] = useState(product?.is_available ?? true);
  const [sortOrder, setSortOrder] = useState(String(product?.sort_order ?? 0));
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [urlDraft, setUrlDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);

  const upload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    setUploading(true);
    try {
      const added: string[] = [];
      for (const file of files) {
        if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image`);
        if (file.size > 8 * 1024 * 1024) throw new Error(`${file.name} is bigger than 8 MB`);
        const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
        const path = `${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from(PHOTO_BUCKET)
          .upload(path, file, { contentType: file.type });
        if (error) throw error;
        const { data, error: signError } = await supabase.storage
          .from(PHOTO_BUCKET)
          .createSignedUrl(path, TEN_YEARS);
        if (signError || !data) throw signError ?? new Error("Could not get photo link");
        added.push(data.signedUrl);
      }
      setImages((prev) => [...prev, ...added]);
      toast.success(`${added.length} photo${added.length > 1 ? "s" : ""} uploaded`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const addUrl = () => {
    const url = urlDraft.trim();
    if (!/^(https:\/\/|\/)/.test(url)) { toast.error("Paste a link starting with https://"); return; }
    setImages((prev) => [...prev, url]);
    setUrlDraft("");
  };

  const move = (i: number, dir: -1 | 1) => {
    setImages((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j]!, next[i]!];
      return next;
    });
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const priceNum = Math.round(Number(price));
    if (!title.trim()) { toast.error("Give the product a name"); return; }
    if (!Number.isFinite(priceNum) || priceNum < 0) { toast.error("Enter a valid price"); return; }
    setSaving(true);
    const fields = {
      title: title.trim().slice(0, 120),
      kind,
      price: priceNum,
      size: size.trim().slice(0, 40) || "Medium",
      description: description.trim().slice(0, 2000),
      is_available: available,
      sort_order: Math.round(Number(sortOrder)) || 0,
      images,
    };
    const { error } = product
      ? await supabase.from("products").update(fields).eq("id", product.id)
      : await supabase
          .from("products")
          .insert({ ...fields, handle: `${slugify(fields.title)}-${crypto.randomUUID().slice(0, 4)}` });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(product ? "Changes saved" : "Product added");
    await onSaved();
  };

  const remove = async () => {
    if (!product) return;
    if (!window.confirm(`Delete "${product.title}"? This can't be undone.`)) return;
    const { error } = await supabase.from("products").delete().eq("id", product.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Product deleted");
    await onSaved();
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-5">
      <button type="button" onClick={onCancel} className="text-sm text-muted-foreground underline">
        Back to products
      </button>
      <h1 className="mt-3 text-4xl">{product ? "Edit product" : "Add product"}</h1>

      <form onSubmit={save} className="mt-8 flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <Label htmlFor="p-title">Name</Label>
          <Input
            id="p-title"
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="h-11"
          />
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Type</legend>
          <div className="grid grid-cols-2 gap-2">
            {(["rent", "unstitched"] as const).map((k) => (
              <label
                key={k}
                className={`flex cursor-pointer items-center justify-center rounded-xl border px-4 py-3 text-sm ${kind === k ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}
              >
                <input
                  type="radio"
                  name="kind"
                  value={k}
                  checked={kind === k}
                  onChange={() => setKind(k)}
                  className="sr-only"
                />
                {k === "rent" ? "To rent (per day)" : "Unstitched (to buy)"}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="p-price">Price (Rs.){kind === "rent" ? " per day" : ""}</Label>
            <Input
              id="p-price"
              type="number"
              inputMode="numeric"
              min={0}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="h-11"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="p-size">Size</Label>
            <Input
              id="p-size"
              list="size-options"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className="h-11"
            />
            <datalist id="size-options">
              <option value="Small" />
              <option value="Medium" />
              <option value="Large" />
              <option value="Unstitched" />
            </datalist>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="p-desc">Description</Label>
          <Textarea
            id="p-desc"
            rows={5}
            maxLength={2000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
              className="size-4 accent-primary"
            />
            Available
          </label>
          <div className="flex flex-col gap-2">
            <Label htmlFor="p-order">Order (lower shows first)</Label>
            <Input
              id="p-order"
              type="number"
              inputMode="numeric"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="h-11"
            />
          </div>
        </div>

        <section className="flex flex-col gap-3" aria-labelledby="photos-heading">
          <h2 id="photos-heading" className="text-sm font-medium">
            Photos <span className="text-muted-foreground">(first one is the main photo)</span>
          </h2>
          {images.length > 0 && (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {images.map((src, i) => (
                <li key={`${src}-${i}`} className="flex flex-col gap-1">
                  <div className="relative aspect-4/5 overflow-hidden rounded-xl bg-blush">
                    <img src={src} alt="" className="size-full object-cover object-top" />
                    {i === 0 && (
                      <span className="absolute top-1 left-1 rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">
                        Main
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between text-xs">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="px-1 py-1 disabled:opacity-30" aria-label="Move photo earlier">
                      ←
                    </button>
                    <button
                      type="button"
                      onClick={() => setImages((p) => p.filter((_, j) => j !== i))}
                      className="px-1 py-1 text-destructive"
                    >
                      Remove
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} className="px-1 py-1 disabled:opacity-30" aria-label="Move photo later">
                      →
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="rounded-full" disabled={uploading}>
              <label className="cursor-pointer">
                {uploading ? "Uploading…" : "Upload photos"}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={upload}
                  className="sr-only"
                  disabled={uploading}
                />
              </label>
            </Button>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => setShowLibrary((v) => !v)}
              aria-expanded={showLibrary}
            >
              {showLibrary ? "Hide photo library" : "Pick from library"}
            </Button>
          </div>

          {showLibrary && (
            <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {libraryPhotos.map((src) => (
                <li key={src}>
                  <button
                    type="button"
                    onClick={() => setImages((p) => (p.includes(src) ? p : [...p, src]))}
                    className={`block aspect-4/5 w-full overflow-hidden rounded-lg border-2 ${images.includes(src) ? "border-primary" : "border-transparent"}`}
                    aria-label={`Add ${src.split("/").pop()}`}
                  >
                    <img src={src} alt="" loading="lazy" className="size-full object-cover object-top" />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex gap-2">
            <Input
              placeholder="…or paste a photo link"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              className="h-11"
              aria-label="Photo link"
            />
            <Button type="button" variant="outline" className="h-11" onClick={addUrl}>
              Add
            </Button>
          </div>
        </section>

        <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-border bg-background/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
          <Button type="submit" size="lg" className="flex-1 rounded-full" disabled={saving || uploading}>
            {saving ? "Saving…" : product ? "Save changes" : "Add product"}
          </Button>
          {product && (
            <Button type="button" size="lg" variant="outline" className="rounded-full text-destructive" onClick={remove}>
              Delete
            </Button>
          )}
        </div>
      </form>
    </main>
  );
}
