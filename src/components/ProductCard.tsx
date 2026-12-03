import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/rental";
import { isRental, type ShopifyProduct } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

export function ProductCard({ product }: { product: ShopifyProduct }) {
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);
  const { node } = product;
  const rental = isRental(product);
  const image = node.images.edges[0]?.node;
  const variant =
    node.variants.edges.find((v) => v.node.availableForSale)?.node ?? node.variants.edges[0]?.node;
  const sizes = node.options.find((o) => o.name === "Size")?.values ?? [];
  const price = node.priceRange.minVariantPrice;

  const handleAdd = async () => {
    if (!variant) return;
    await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: 1,
      rentalDate: null,
      selectedOptions: variant.selectedOptions,
    });
    toast.success(`${node.title} added to your bag`);
  };

  return (
    <article className="group flex flex-col">
      <Link to="/product/$handle" params={{ handle: node.handle }} className="block">
        <div
          className={`arch aspect-4/5 overflow-hidden ${rental ? "bg-blush" : "bg-sage"} shadow-soft`}
        >
          {image && (
            <img
              src={image.url}
              alt={image.altText ?? node.title}
              loading="lazy"
              width={800}
              height={1000}
              className="size-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
        </div>
        <div className="mt-4 text-center">
          <p className="eyebrow text-muted-foreground">
            {rental ? `Party & shadi · ${sizes.join(" / ") || "One size"}` : "Unstitched"}
          </p>
          <h3 className="mt-1 text-2xl">{node.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{node.description}</p>
          <p className="mt-2 font-medium text-primary">
            {formatMoney(price.amount, price.currencyCode)}
            {rental && <span className="font-normal text-muted-foreground"> / day</span>}
          </p>
        </div>
      </Link>
      {rental ? (
        <Button asChild variant="outline" className="mx-auto mt-3 rounded-full px-6">
          <Link to="/product/$handle" params={{ handle: node.handle }}>
            Pick your day
          </Link>
        </Button>
      ) : (
        <Button
          variant="outline"
          className="mx-auto mt-3 rounded-full px-6"
          onClick={handleAdd}
          disabled={isLoading || !variant?.availableForSale}
        >
          {isLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : !variant?.availableForSale ? (
            "Unavailable"
          ) : (
            "Add to bag"
          )}
        </Button>
      )}
    </article>
  );
}

export function ProductGrid({ products }: { products: ShopifyProduct[] }) {
  if (products.length === 0) {
    return (
      <p className="arch mx-auto max-w-sm border border-dashed border-border px-8 py-16 text-center text-muted-foreground">
        No products found
      </p>
    );
  }
  return (
    <div
      className={
        products.length === 1
          ? "mx-auto max-w-sm"
          : "grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
      }
    >
      {products.map((p) => (
        <ProductCard key={p.node.id} product={p} />
      ))}
    </div>
  );
}
