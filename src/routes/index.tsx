import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import heroImg from "@/assets/hero.jpg";
import { ProductGrid } from "@/components/ProductCard";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { brand } from "@/lib/brand";
import { formatMoney } from "@/lib/rental";
import { productsQueryOptions } from "@/lib/shopify";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(productsQueryOptions("rent")),
      context.queryClient.ensureQueryData(productsQueryOptions("unstitched")),
    ]);
  },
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
  const { data: fabrics } = useSuspenseQuery(productsQueryOptions("unstitched"));
  const rents = rentals.map((r) => parseFloat(r.node.priceRange.minVariantPrice.amount));
  const currency = rentals[0]?.node.priceRange.minVariantPrice.currencyCode ?? "PKR";
  const lowestRent = rents.length > 0 ? Math.min(...rents) : null;
  const typicalRent =
    rents.length > 0 ? Math.round(rents.reduce((a, b) => a + b, 0) / rents.length / 50) * 50 : null;

  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="absolute -left-24 top-10 -z-10 size-72 rounded-full bg-blush blur-3xl" />
        <div className="absolute -right-20 bottom-0 -z-10 size-80 rounded-full bg-sage blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 md:grid-cols-2 md:py-20">
          <div>
            <p className="font-hand text-3xl text-primary">shadi season again?</p>
            <h1 className="mt-2 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
              Don't <span className="line-through decoration-primary/60 decoration-2">buy</span> the
              suit.
              <br />
              <em className="text-primary">Borrow</em> the night.
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              Party and shadi wear to rent by the day, so nobody has to know it isn't yours. And
              when you do want something to keep, unstitched dresses at prices that don't hurt.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full px-8">
                <Link to="/rent">Rent a suit</Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-sage-deep/40 px-8"
              >
                <Link to="/unstitched">Buy unstitched</Link>
              </Button>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="arch absolute -right-4 top-6 size-full border border-primary/30" />
            <img
              src={heroImg}
              alt="A woman in a blush embroidered suit beside rolls of floral lawn fabric"
              fetchPriority="high"
              width={1152}
              height={1440}
              className="arch relative aspect-4/5 w-full object-cover shadow-soft"
            />
            {lowestRent !== null && (
              <div className="absolute -left-4 bottom-10 rotate-[-8deg] rounded-full bg-primary px-6 py-4 text-center text-primary-foreground shadow-soft sm:-left-10">
                <p className="font-hand text-xl leading-none">rent from</p>
                <p className="font-display text-3xl leading-tight">
                  {formatMoney(lowestRent, currency)}
                </p>
                <p className="eyebrow">a day</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-5 md:grid-cols-2">
        <Link
          to="/rent"
          className="group rounded-3xl bg-blush p-10 transition-transform hover:-translate-y-1"
        >
          <p className="eyebrow text-secondary-foreground/70">For the occasion</p>
          <h2 className="mt-3 text-5xl italic">{brand.rentWord}</h2>
          <p className="mt-3 max-w-xs text-secondary-foreground/80">
            Party and shadi guest wear to rent — not bridal. Mostly medium, some small. Pay only for
            the days you wear it.
          </p>
          <span className="mt-6 inline-block border-b border-current pb-0.5 text-sm">
            See suits to rent
          </span>
        </Link>
        <Link
          to="/unstitched"
          className="group rounded-3xl bg-sage p-10 transition-transform hover:-translate-y-1"
        >
          <p className="eyebrow text-accent-foreground/70">For keeps</p>
          <h2 className="mt-3 text-5xl italic">{brand.buyWord}</h2>
          <p className="mt-3 max-w-xs text-accent-foreground/80">
            Unstitched dresses from the brands you love, at prices that are kind to your budget.
          </p>
          <span className="mt-6 inline-block border-b border-current pb-0.5 text-sm">
            See unstitched dresses
          </span>
        </Link>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-24">
        <div className="mb-12 text-center">
          <p className="font-hand text-2xl text-primary">mehndi · baraat · walima · dawat</p>
          <h2 className="mt-1 text-4xl sm:text-5xl">Dressed for someone else's big day</h2>
        </div>
        <ProductGrid products={rentals.slice(0, 3)} />
      </section>

      {typicalRent !== null && (
        <section className="mx-auto max-w-6xl px-5 pt-28">
          <SavingsCalculator rentPerDay={typicalRent} currency={currency} />
        </section>
      )}

      <section className="mx-auto max-w-6xl px-5 pt-24">
        <div className="grid gap-8 rounded-3xl border border-border bg-card p-8 sm:grid-cols-3 sm:p-12">
          {steps.map((s) => (
            <div key={s.n}>
              <p className="font-display text-5xl italic text-blush-deep">{s.n}</p>
              <h3 className="mt-2 text-2xl">{s.title}</h3>
              <p className="mt-1 text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-24">
        <div className="mb-12 text-center">
          <p className="font-hand text-2xl text-sage-deep">this one you keep</p>
          <h2 className="mt-1 text-4xl sm:text-5xl">Unstitched, for your darzi</h2>
        </div>
        <ProductGrid products={fabrics.slice(0, 3)} />
      </section>
    </main>
  );
}
