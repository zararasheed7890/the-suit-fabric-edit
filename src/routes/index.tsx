import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import heroImg from "@/assets/hero.jpg";
import {
  Curtain,
  Drift,
  easeOut,
  Float,
  Flower,
  Magnetic,
  Reveal,
  Ribbon,
  Rise,
  ScrollSpin,
  SplitText,
  Stitch,
  Tilt,
} from "@/components/motion/fx";
import { ProductGrid } from "@/components/ProductCard";
import { SavingsCalculator } from "@/components/SavingsCalculator";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { brand } from "@/lib/brand";
import { formatMoney } from "@/lib/rental";
import { productsQueryOptions, sizedImage, type ShopifyProduct } from "@/lib/shopify";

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

// Fixed spots so the server and the browser draw the same petals.
const driftingPetals = [
  { left: "6%", size: 14, delay: 0, time: 13, color: "var(--blush-deep)" },
  { left: "19%", size: 10, delay: 4, time: 17, color: "var(--primary)" },
  { left: "34%", size: 16, delay: 8, time: 15, color: "var(--sage-deep)" },
  { left: "48%", size: 9, delay: 2, time: 19, color: "var(--blush-deep)" },
  { left: "63%", size: 13, delay: 6, time: 14, color: "var(--primary)" },
  { left: "77%", size: 11, delay: 10, time: 18, color: "var(--blush-deep)" },
  { left: "90%", size: 15, delay: 3, time: 16, color: "var(--sage-deep)" },
];

/** A smaller dress photo that swings out from behind the main one and keeps swaying. */
function FanPhoto({
  product,
  side,
  x,
  rotate,
  delay,
}: {
  product: ShopifyProduct;
  side: "left" | "right";
  x: MotionValue<number>;
  rotate: MotionValue<number>;
  delay: number;
}) {
  const image = product.node.images.edges[0]?.node;
  if (!image) return null;
  const left = side === "left";
  return (
    <motion.div
      className={`absolute z-0 w-[62%] ${left ? "-left-[32%] top-[16%]" : "-right-[32%] top-[30%]"}`}
      style={{ x, rotate }}
    >
      <motion.div
        initial={{ opacity: 0, x: left ? "70%" : "-70%", scale: 0.6 }}
        animate={{ opacity: 1, x: "0%", scale: 1 }}
        transition={{ type: "spring", stiffness: 60, damping: 11, delay }}
      >
        <Float y={left ? 14 : 10} rotate={left ? -2 : 2} time={left ? 7 : 5.5} delay={delay}>
          <Link
            to="/product/$handle"
            params={{ handle: product.node.handle }}
            aria-label={product.node.title}
            className="arch group/fan block aspect-4/5 overflow-hidden border-4 border-card bg-blush shadow-soft"
          >
            <img
              src={sizedImage(image.url, 500)}
              alt={image.altText ?? product.node.title}
              width={500}
              height={625}
              className="size-full object-cover object-top transition-[scale] duration-700 group-hover/fan:scale-110"
            />
          </Link>
        </Float>
      </motion.div>
    </motion.div>
  );
}

/** One of the two big doors into the shop: words on one side, a dress peeking up on the other. */
function Door({
  to,
  tone,
  flowerTone,
  spin,
  eyebrow,
  word,
  text,
  cta,
  product,
}: {
  to: "/rent" | "/unstitched";
  tone: string;
  flowerTone: string;
  spin: number;
  eyebrow: string;
  word: string;
  text: string;
  cta: string;
  product: ShopifyProduct | undefined;
}) {
  const image = product?.node.images.edges[0]?.node;
  return (
    <Tilt sheenClassName="rounded-3xl" max={5}>
      <Link
        to={to}
        className={`group relative grid min-h-80 grid-cols-[minmax(0,1fr)_40%] items-end gap-5 overflow-hidden rounded-3xl p-8 sm:p-10 ${tone}`}
      >
        <ScrollSpin
          speed={spin}
          className={`absolute -top-20 -left-20 size-64 transition-[scale] duration-700 group-hover:scale-125 ${flowerTone}`}
        >
          <Flower className="size-full" />
        </ScrollSpin>
        <div className="relative self-center">
          <p className="eyebrow opacity-70">{eyebrow}</p>
          <h2 className="mt-3 text-5xl italic sm:text-6xl">
            <SplitText text={word} />
          </h2>
          <p className="mt-3 max-w-xs opacity-80">{text}</p>
          <span className="mt-6 inline-block border-b border-current pb-0.5 text-sm transition-[letter-spacing] duration-500 group-hover:tracking-widest">
            {cta}
          </span>
        </div>
        {image && (
          <Float y={8} rotate={1} time={6.5} className="relative -mb-20 sm:-mb-24">
            <div className="arch relative aspect-3/4 rotate-4 overflow-hidden border-4 border-card shadow-soft transition-[translate,rotate] duration-700 ease-out group-hover:-translate-y-12 group-hover:-rotate-2">
              <Drift amount={6}>
                <img
                  src={sizedImage(image.url, 500)}
                  alt=""
                  loading="lazy"
                  width={500}
                  height={667}
                  className="size-full object-cover object-top"
                />
              </Drift>
              <Curtain delay={0.3} className={to === "/rent" ? "" : "bg-sage-deep"} />
            </div>
          </Float>
        )}
      </Link>
    </Tilt>
  );
}

function Index() {
  const { scrollY } = useScroll();
  const photoY = useTransform(scrollY, [0, 700], [0, 90]);
  const stickerSpin = useTransform(scrollY, [0, 700], [-8, 30]);
  // Where the mouse is over the top of the page, from -0.5 to 0.5.
  const px = useSpring(0, { stiffness: 50, damping: 16 });
  const py = useSpring(0, { stiffness: 50, damping: 16 });
  const cloudX = useTransform(px, (v) => v * 90);
  const cloudY = useTransform(py, (v) => v * 70);
  const cloudBackX = useTransform(px, (v) => v * -70);
  const frameX = useTransform(px, (v) => v * -34);
  const frameY = useTransform(py, (v) => v * -26);
  const stickerX = useTransform(px, (v) => v * 44);
  const stickerY = useTransform(py, (v) => v * 30);
  // The two side photos fan further apart as the page scrolls and lean with the mouse.
  const fanLeftX = useTransform(
    [scrollY, px],
    ([s = 0, p = 0]: number[]) => Math.min(s, 600) * -0.07 + p * 50,
  );
  const fanRightX = useTransform(
    [scrollY, px],
    ([s = 0, p = 0]: number[]) => Math.min(s, 600) * 0.07 + p * 70,
  );
  const fanLeftTurn = useTransform(scrollY, [0, 600], [-9, -18]);
  const fanRightTurn = useTransform(scrollY, [0, 600], [8, 17]);

  const { data: rentals } = useSuspenseQuery(productsQueryOptions("rent"));
  const { data: fabrics } = useSuspenseQuery(productsQueryOptions("unstitched"));
  const rents = rentals.map((r) => parseFloat(r.node.priceRange.minVariantPrice.amount));
  const currency = rentals[0]?.node.priceRange.minVariantPrice.currencyCode ?? "PKR";
  const lowestRent = rents.length > 0 ? Math.min(...rents) : null;
  const typicalRent =
    rents.length > 0 ? Math.round(rents.reduce((a, b) => a + b, 0) / rents.length / 50) * 50 : null;

  return (
    <main>
      <section
        className="hero-wash relative overflow-hidden"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          px.set((e.clientX - r.left) / r.width - 0.5);
          py.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          px.set(0);
          py.set(0);
        }}
      >
        <motion.div
          className="absolute -left-24 top-10 -z-10 size-72"
          style={{ x: cloudX, y: cloudY }}
        >
          <div className="breathe size-full rounded-full bg-blush blur-3xl" />
        </motion.div>
        <motion.div
          className="absolute -right-20 bottom-0 -z-10 size-80"
          style={{ x: cloudBackX, y: cloudY }}
        >
          <div className="breathe size-full rounded-full bg-sage blur-3xl [animation-delay:-4s]" />
        </motion.div>
        <div aria-hidden>
          {driftingPetals.map((p) => (
            <span
              key={p.left}
              className="petal-drift"
              style={{
                left: p.left,
                width: p.size,
                height: p.size,
                background: p.color,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.time}s`,
              }}
            />
          ))}
        </div>
        <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 md:grid-cols-2 md:py-20">
          <div>
            <motion.p
              className="font-hand text-3xl text-primary"
              initial={{ opacity: 0, x: -30, rotate: -6 }}
              animate={{ opacity: 1, x: 0, rotate: -2 }}
              transition={{ type: "spring", stiffness: 90, damping: 9, delay: 0.2 }}
            >
              shadi season again?
            </motion.p>
            <h1 className="mt-2 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
              <Rise i={0}>Don't</Rise>{" "}
              <Rise i={1}>
                <span className="strike">buy</span>
              </Rise>{" "}
              <Rise i={2}>the</Rise> <Rise i={3}>suit.</Rise>
              <br />
              <Rise i={5}>
                <em className="text-primary">Borrow</em>
              </Rise>{" "}
              <Rise i={6}>the</Rise> <Rise i={7}>night.</Rise>
            </h1>
            <Reveal delay={0.75}>
              <p className="mt-6 max-w-md text-lg text-muted-foreground">
                Party and shadi wear to rent by the day, so nobody has to know it isn't yours. And
                when you do want something to keep, unstitched dresses at prices that don't hurt.
              </p>
            </Reveal>
            <Reveal delay={0.95} className="mt-8 flex flex-wrap gap-3">
              <Magnetic>
                <Button asChild size="lg" className="rounded-full px-8">
                  <Link to="/rent">Rent a suit</Link>
                </Button>
              </Magnetic>
              <Magnetic>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="rounded-full border-sage-deep/40 px-8"
                >
                  <Link to="/unstitched">Buy unstitched</Link>
                </Button>
              </Magnetic>
            </Reveal>
          </div>
          <motion.div
            className="relative mx-auto my-6 w-[62%] max-w-sm md:w-[66%]"
            style={{ y: photoY }}
          >
            <ScrollSpin speed={0.08} className="absolute -inset-[34%] -z-10 text-blush-deep/25">
              <Flower className="size-full" />
            </ScrollSpin>
            {rentals[0] && (
              <FanPhoto
                product={rentals[0]}
                side="left"
                x={fanLeftX}
                rotate={fanLeftTurn}
                delay={0.9}
              />
            )}
            {rentals[1] && (
              <FanPhoto
                product={rentals[1]}
                side="right"
                x={fanRightX}
                rotate={fanRightTurn}
                delay={1.1}
              />
            )}
            <motion.div
              className="arch absolute -right-4 top-6 z-10 size-full border border-primary/30"
              style={{ x: frameX, y: frameY }}
            />
            <Float y={9} rotate={0.8} time={8} className="relative z-10">
              <Tilt max={6}>
                <div className="arch relative aspect-4/5 overflow-hidden border-4 border-card shadow-soft">
                  <Drift amount={7}>
                    <motion.img
                      src={heroImg}
                      alt="A woman in a blush embroidered suit beside rolls of floral lawn fabric"
                      fetchPriority="high"
                      width={1152}
                      height={1440}
                      className="size-full object-cover"
                      initial={{ scale: 1.3 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 1.8, ease: easeOut }}
                    />
                  </Drift>
                  <Curtain delay={0.1} />
                </div>
              </Tilt>
            </Float>
            <motion.div
              aria-hidden
              className="absolute -top-6 -right-8 z-30 size-24 rounded-full bg-card text-primary shadow-soft sm:size-28"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 140, damping: 10, delay: 1.5 }}
            >
              <svg viewBox="0 0 120 120" className="spin-slow size-full">
                <defs>
                  <path id="stamp-ring" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" />
                </defs>
                <text className="fill-current font-sans text-[10px] uppercase" textLength="262">
                  <textPath href="#stamp-ring" textLength="262">
                    wear it · love it · return it ·
                  </textPath>
                </text>
              </svg>
              <Flower className="absolute inset-0 m-auto size-9 text-blush-deep" />
            </motion.div>
            {lowestRent !== null && (
              <motion.div
                className="absolute -left-4 bottom-10 z-30 sm:-left-10"
                style={{ x: stickerX, y: stickerY, rotate: stickerSpin }}
              >
                <motion.div
                  className="rounded-full bg-primary px-6 py-4 text-center text-primary-foreground shadow-soft"
                  initial={{ scale: 0, rotate: -120 }}
                  animate={{ scale: 1, rotate: 0 }}
                  whileHover={{ scale: 1.12, rotate: 8 }}
                  transition={{ type: "spring", stiffness: 160, damping: 9, delay: 1.2 }}
                >
                  <p className="font-hand text-xl leading-none">rent from</p>
                  <p className="font-display text-3xl leading-tight">
                    {formatMoney(lowestRent, currency)}
                  </p>
                  <p className="eyebrow">a day</p>
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      <div className="-mx-4 -rotate-1 overflow-hidden">
        <Ribbon
          items={["mehndi", "baraat", "walima", "dawat", "not bridal, just fabulous"]}
          className="bg-primary text-primary-foreground"
        />
      </div>

      <section className="mx-auto mt-16 grid max-w-6xl gap-6 px-5 md:grid-cols-2">
        <Reveal>
          <Door
            to="/rent"
            tone="bg-blush text-secondary-foreground"
            flowerTone="text-blush-deep/45"
            spin={0.12}
            eyebrow="For the occasion"
            word={brand.rentWord}
            text="Party and shadi guest wear to rent — not bridal. Mostly medium, some small. Pay only for the days you wear it."
            cta="See suits to rent"
            product={rentals[2] ?? rentals[0]}
          />
        </Reveal>
        <Reveal delay={0.15}>
          <Door
            to="/unstitched"
            tone="bg-sage text-accent-foreground"
            flowerTone="text-sage-deep/30"
            spin={-0.12}
            eyebrow="For keeps"
            word={brand.buyWord}
            text="Unstitched dresses from the brands you love, at prices that are kind to your budget."
            cta="See unstitched dresses"
            product={fabrics[0]}
          />
        </Reveal>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-24">
        <div className="mb-12 text-center">
          <Reveal y={16}>
            <p className="font-hand text-2xl text-primary">mehndi · baraat · walima · dawat</p>
          </Reveal>
          <h2 className="mt-1 text-4xl sm:text-5xl">
            <SplitText text="Dressed for someone else's big day" />
          </h2>
        </div>
        <ProductGrid products={rentals.slice(0, 3)} />
      </section>

      {typicalRent !== null && (
        <section className="mx-auto max-w-6xl px-5 pt-28">
          <SavingsCalculator rentPerDay={typicalRent} currency={currency} />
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

      <div className="-mx-4 mt-24 rotate-1 overflow-hidden">
        <Ribbon
          reverse
          items={["lawn", "cambric", "khaddar", "straight to your darzi"]}
          className="bg-sage text-accent-foreground"
        />
      </div>

      <section className="mx-auto max-w-6xl px-5 pt-16">
        <div className="mb-12 text-center">
          <Reveal y={16}>
            <p className="font-hand text-2xl text-sage-deep">this one you keep</p>
          </Reveal>
          <h2 className="mt-1 text-4xl sm:text-5xl">
            <SplitText text="Unstitched, for your darzi" />
          </h2>
        </div>
        <ProductGrid products={fabrics.slice(0, 3)} />
      </section>
    </main>
  );
}
