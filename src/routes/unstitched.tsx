import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Reveal, SplitText, Stitch } from "@/components/motion/fx";
import { ProductGrid } from "@/components/ProductCard";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { brand } from "@/lib/brand";
import { productsQueryOptions } from "@/lib/products.queries";

const title = `Buy unstitched dresses — ${brand.name}`;
const description =
  "Unstitched dresses from well-loved brands at gentle prices, ready for your tailor.";

export const Route = createFileRoute("/unstitched")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions("unstitched")),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UnstitchedPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function UnstitchedPage() {
  const { data: products } = useSuspenseQuery(productsQueryOptions("unstitched"));
  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <div className="mx-auto mb-14 max-w-xl text-center">
        <Reveal y={16}>
          <p className="eyebrow text-primary">Yours to keep</p>
        </Reveal>
        <h1 className="mt-3 text-5xl sm:text-6xl">
          <SplitText text="Unstitched dresses to buy" />
        </h1>
        <Reveal delay={0.35}>
          <p className="mt-4 text-muted-foreground">{description}</p>
        </Reveal>
        <Stitch className="mx-auto mt-6 max-w-xs" />
      </div>
      <ProductGrid products={products} />
    </main>
  );
}
