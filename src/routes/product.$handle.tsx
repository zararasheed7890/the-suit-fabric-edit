import { useEffect, useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2, Minus, Plus, ZoomIn } from "lucide-react";
import { motion } from "motion/react";
import type { MouseEvent } from "react";
import { toast } from "sonner";
import { burstPetals, easeOut, Reveal, SplitText, Tick, Tilt } from "@/components/motion/fx";
import { PhotoZoom } from "@/components/PhotoZoom";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { brand } from "@/lib/brand";
import { clampRentalDays, formatMoney, formatRentalDate, rentalTotal } from "@/lib/rental";
import { isRental, productQueryOptions } from "@/lib/shopify";
import { useCartStore } from "@/stores/cartStore";

export const Route = createFileRoute("/product/$handle")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(productQueryOptions(params.handle)),
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: brand.name }, { name: "robots", content: "noindex" }] };
    }
    const title = `${loaderData.node.title} — ${brand.name}`;
    const description = loaderData.node.description.slice(0, 155) || brand.description;
    const image = loaderData.node.images.edges[0]?.node.url;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
    };
  },
  component: ProductPage,
  errorComponent: RouteError,
  notFoundComponent: RouteNotFound,
});

function ProductPage() {
  const { handle } = Route.useParams();
  const { data: product } = useSuspenseQuery(productQueryOptions(handle));
  const { node } = product;
  const rental = isRental(product);
  const variants = node.variants.edges.map((e) => e.node);
  const firstAvailable = variants.find((v) => v.availableForSale) ?? variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [count, setCount] = useState(1);
  const [rentalDate, setRentalDate] = useState("");
  // Today is only known in the browser; set after mount so server and client HTML match.
  const [today, setToday] = useState("");
  useEffect(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    setToday(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
  }, []);
  const needsDate = rental && !rentalDate;
  const addItem = useCartStore((s) => s.addItem);
  const isLoading = useCartStore((s) => s.isLoading);

  const variant = variants.find((v) => v.id === variantId) ?? firstAvailable;
  const images = node.images.edges.map((e) => e.node);
  const [photo, setPhoto] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const image = images[photo] ?? images[0];
  const unit = variant ? parseFloat(variant.price.amount) : 0;
  const currency = variant?.price.currencyCode ?? "PKR";
  const total = rental ? rentalTotal(unit, count) : unit * count;
  const hasChoices = variants.length > 1;

  const change = (next: number) => setCount(rental ? clampRentalDays(next) : Math.max(1, next));

  const handleAdd = async (e: MouseEvent<HTMLButtonElement>) => {
    if (!variant) return;
    const r = e.currentTarget.getBoundingClientRect();
    await addItem({
      product,
      variantId: variant.id,
      variantTitle: variant.title,
      price: variant.price,
      quantity: count,
      rentalDate: rental ? rentalDate : null,
      selectedOptions: variant.selectedOptions,
    });
    burstPetals(r.left + r.width / 2, r.top);
    toast.success(
      rental
        ? `${node.title} added from ${formatRentalDate(rentalDate)} for ${count} day${count === 1 ? "" : "s"}`
        : `${node.title} added to your bag`,
    );
  };

  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-5 py-14 md:grid-cols-2">
      <div className="self-start">
        <Tilt max={5}>
          <button
            type="button"
            aria-label={`See the full photo of ${node.title}`}
            onClick={() => setZoomOpen(true)}
            className={`arch relative block aspect-4/5 w-full cursor-zoom-in overflow-hidden shadow-soft ${rental ? "bg-blush" : "bg-sage"}`}
            style={{ viewTransitionName: `photo-${node.handle}` }}
          >
            {image && (
              <motion.img
                key={image.url}
                initial={{ scale: 1.2 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.6, ease: easeOut }}
                src={image.url}
                alt={image.altText ?? node.title}
                fetchPriority="high"
                width={1152}
                height={1440}
                className="size-full object-cover"
              />
            )}
            {image && (
              <span className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-card/90 px-4 py-1.5 text-xs whitespace-nowrap text-foreground shadow-soft backdrop-blur-sm">
                <ZoomIn className="size-3.5" /> Tap to see the full photo
              </span>
            )}
          </button>
        </Tilt>
        <PhotoZoom
          images={images}
          index={photo}
          onIndexChange={setPhoto}
          open={zoomOpen}
          onOpenChange={setZoomOpen}
          title={node.title}
        />
        {images.length > 1 && (
          <div className="mt-5 flex justify-center gap-3">
            {images.map((img, i) => (
              <button
                key={img.url}
                type="button"
                aria-label={img.altText ?? `Photo ${i + 1}`}
                aria-pressed={i === photo}
                onClick={() => setPhoto(i)}
                className="arch h-24 w-18 overflow-hidden border-2 border-transparent opacity-60 transition-all hover:opacity-100 aria-pressed:border-primary aria-pressed:opacity-100"
              >
                <img src={img.url} alt="" loading="lazy" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <Reveal className="md:pt-10" delay={0.25}>
        <Link
          to={rental ? "/rent" : "/unstitched"}
          className="eyebrow text-primary hover:underline"
        >
          {rental ? "Party & shadi wear · rent by the day" : "Unstitched · yours to keep"}
        </Link>
        <h1 className="mt-3 text-5xl">
          <SplitText text={node.title} start={3} />
        </h1>
        <p className="mt-4 text-2xl text-primary">
          {formatMoney(unit, currency)}
          {rental && <span className="text-base text-muted-foreground"> per day</span>}
        </p>
        <p className="mt-6 whitespace-pre-line text-muted-foreground">{node.description}</p>

        {hasChoices && (
          <div className="mt-8">
            <p className="eyebrow mb-3 text-muted-foreground">
              {node.options[0]?.name ?? "Option"}
            </p>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  disabled={!v.availableForSale}
                  aria-pressed={v.id === variant?.id}
                  onClick={() => setVariantId(v.id)}
                  className="rounded-full border border-border px-5 py-2 text-sm transition-colors hover:border-primary disabled:opacity-40 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  {v.title}
                </button>
              ))}
            </div>
          </div>
        )}

        {rental && (
          <div className="mt-8">
            <label htmlFor="rental-date" className="eyebrow mb-3 block text-muted-foreground">
              Which day do you need it?
            </label>
            <input
              id="rental-date"
              type="date"
              value={rentalDate}
              min={today || undefined}
              onChange={(e) => setRentalDate(e.target.value)}
              className="rounded-full border border-border bg-card px-5 py-2.5 text-base outline-hidden transition-shadow focus:border-primary focus:shadow-soft"
            />
            {rentalDate && (
              <p className="mt-3 font-hand text-2xl text-sage-deep">
                <Tick value={`see you on ${formatRentalDate(rentalDate)} ✿`} />
              </p>
            )}
          </div>
        )}

        <div className="mt-8">
          <p className="eyebrow mb-3 text-muted-foreground">
            {rental ? "How many days?" : "Quantity"}
          </p>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
              aria-label={rental ? "One day less" : "One less"}
              onClick={() => change(count - 1)}
            >
              <Minus className="size-4" />
            </Button>
            <span className="min-w-20 text-center text-lg" data-testid="count">
              <Tick value={rental ? `${count} day${count === 1 ? "" : "s"}` : count} />
            </span>
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
              aria-label={rental ? "One day more" : "One more"}
              onClick={() => change(count + 1)}
            >
              <Plus className="size-4" />
            </Button>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
          <span className="text-muted-foreground">
            {rental ? `Rental for ${count} day${count === 1 ? "" : "s"}` : "Total"}
          </span>
          <span className="font-display text-3xl" data-testid="product-total">
            <Tick value={formatMoney(total, currency)} />
          </span>
        </div>

        <Button
          size="lg"
          className="mt-6 w-full rounded-full"
          onClick={handleAdd}
          disabled={isLoading || !variant?.availableForSale || needsDate}
        >
          {isLoading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : !variant?.availableForSale ? (
            "Unavailable"
          ) : needsDate ? (
            "Pick your day first"
          ) : rental ? (
            "Add rental to bag"
          ) : (
            "Add to bag"
          )}
        </Button>
        <p className="mt-3 text-center text-sm text-muted-foreground">
          No online payment. Your order goes to us on WhatsApp and we arrange payment there.
        </p>
      </Reveal>
    </main>
  );
}
