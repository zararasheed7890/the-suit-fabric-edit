import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Reveal, SplitText, Stitch } from "@/components/motion/fx";
import { ProductGrid } from "@/components/ProductCard";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { brand } from "@/lib/brand";
import { productsQueryOptions } from "@/lib/products.queries";

const title = `Rent party & shadi wear — ${brand.name}`;
const description =
  "Party and shadi guest wear in small and medium, not bridal. Pick the dress, pick your day, pay per day.";

export const Route = createFileRoute("/rent")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions("rent")),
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
  component: RentPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function RentPage() {
  const { data: products } = useSuspenseQuery(productsQueryOptions("rent"));
  return (
    <main className="mx-auto max-w-6xl px-5 py-16">
      <div className="mx-auto mb-14 max-w-xl text-center">
        <Reveal y={16}>
          <p className="eyebrow text-primary">Rent by the day</p>
        </Reveal>
        <h1 className="mt-3 text-5xl sm:text-6xl">
          <SplitText text="Shadi season, sorted" />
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
