import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Lookbook } from "@/components/Lookbook";
import { Magnetic, Reveal, Ribbon, SplitText, Stitch } from "@/components/motion/fx";
import { ProductGrid } from "@/components/ProductCard";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { brand } from "@/lib/brand";
import { CURRENCY } from "@/lib/products";
import { productsQueryOptions } from "@/lib/products.queries";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQueryOptions("rent")),
  head: () => ({
    meta: [
      { title: `${brand.name} — ${brand.tagline}` },
      { name: "description", content: brand.description },
      { property: "og:title", content: `${brand.name} — ${brand.tagline}` },
      { property: "og:description", content: brand.description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

const steps = [
  {
    n: "01",
    title: "Fall for a dress",
    text: "Party and shadi wear in small or medium. No bridal.",
  },
  { n: "02", title: "Tell us the day", text: "Pick the date of the function and how many days." },
  {
    n: "03",
    title: "Send it on WhatsApp",
    text: "Your order lands in our chat. We confirm and sort payment there.",
  },
];

function Index() {
  const { data: rentals } = useSuspenseQuery(productsQueryOptions("rent"));
  const rents = rentals.map((r) => r.price);
  const typicalRent =
    rents.length > 0 ? Math.round(rents.reduce((a, b) => a + b, 0) / rents.length / 50) * 50 : null;

  return (
    <main>
      <Lookbook products={rentals} />

      <div className="-mx-4 -rotate-1 overflow-hidden">
        <Ribbon
          items={["mehndi", "baraat", "walima", "dawat", "not bridal, just fabulous"]}
          className="bg-primary text-primary-foreground"
        />
      </div>

      <section className="mx-auto max-w-6xl px-5 pt-20">
        <div className="mb-12 text-center">
          <Reveal y={16}>
            <p className="font-hand text-2xl text-primary">mehndi · baraat · walima · dawat</p>
          </Reveal>
          <h2 className="mt-1 text-4xl sm:text-5xl">
            <SplitText text="Dressed for someone else's big day" />
          </h2>
        </div>
        <ProductGrid products={rentals.slice(0, 6)} />
        {rentals.length > 6 && (
          <div className="mt-14 text-center">
            <Magnetic>
              <Button asChild size="lg" variant="outline" className="rounded-full px-8">
                <Link to="/rent">See all dresses to rent</Link>
              </Button>
            </Magnetic>
          </div>
        )}
      </section>

      {typicalRent !== null && (
        <section className="mx-auto max-w-6xl px-5 pt-28">
          <SavingsCalculator rentPerDay={typicalRent} currency={CURRENCY} />
        </section>
      )}

      <section className="mx-auto max-w-6xl px-5 pt-20">
        <Stitch className="mb-6" />
        <div className="grid gap-8 rounded-3xl border border-border bg-card p-8 sm:grid-cols-3 sm:p-12">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.18} className="group">
              <p className="origin-bottom-left font-display text-5xl italic text-blush-deep transition-[scale,rotate,color] duration-500 group-hover:-rotate-6 group-hover:scale-125 group-hover:text-primary">
                {s.n}
              </p>
              <h3 className="mt-2 text-2xl">{s.title}</h3>
              <p className="mt-1 text-muted-foreground">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
