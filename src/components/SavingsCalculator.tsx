import { motion } from "motion/react";
import { useState } from "react";
import { ClientOnly, Link } from "@tanstack/react-router";
import { easeOut, Reveal, SplitText, Tick } from "@/components/motion/fx";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { formatMoney, savingsFromRenting } from "@/lib/rental";

const moods = [
  "Just the one dawat",
  "A cousin's shadi",
  "Two shadis, back to back",
  "The whole khandaan is getting married",
  "December. Enough said.",
];

// Interactive "why buy it for one night?" maths, using the shop's real per-day rent.
export function SavingsCalculator({
  rentPerDay,
  currency,
}: {
  rentPerDay: number;
  currency: string;
}) {
  const [functions, setFunctions] = useState(4);
  const [buyPrice, setBuyPrice] = useState(20000);
  const buying = buyPrice * functions;
  const renting = rentPerDay * functions;
  const saved = savingsFromRenting(buyPrice, rentPerDay, functions);
  const mood = moods[Math.min(moods.length - 1, Math.floor((functions - 1) / 2))];

  return (
    <div className="grid items-center gap-12 md:grid-cols-[1.1fr_0.9fr]">
      <Reveal>
        <p className="font-hand text-3xl text-primary">be honest…</p>
        <h2 className="mt-1 text-4xl sm:text-5xl">
          <SplitText text="You'll wear it once, post it once, and never touch it again." />
        </h2>
        <p className="mt-4 max-w-md text-muted-foreground">
          So why pay full price for it? Slide and see what renting leaves in your purse.
        </p>

        <div className="mt-10 space-y-9">
          <div>
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <label id="functions-label" className="eyebrow text-muted-foreground">
                Functions this season
              </label>
              <span className="font-display text-3xl" data-testid="functions">
                <Tick value={functions} />
              </span>
            </div>
            <ClientOnly fallback={<div className="h-4" />}>
              <Slider
                aria-labelledby="functions-label"
                min={1}
                max={10}
                step={1}
                value={[functions]}
                onValueChange={(v) => setFunctions(v[0] ?? 1)}
              />
            </ClientOnly>
            <p className="mt-2 font-hand text-xl text-sage-deep">
              <Tick value={mood ?? ""} />
            </p>
          </div>
          <div>
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <label id="buy-label" className="eyebrow text-muted-foreground">
                A new party suit costs you about
              </label>
              <span className="font-display text-3xl">
                <Tick value={formatMoney(buyPrice, currency)} />
              </span>
            </div>
            <ClientOnly fallback={<div className="h-4" />}>
              <Slider
                aria-labelledby="buy-label"
                min={5000}
                max={80000}
                step={1000}
                value={[buyPrice]}
                onValueChange={(v) => setBuyPrice(v[0] ?? 5000)}
              />
            </ClientOnly>
          </div>
        </div>
      </Reveal>

      {/* The bill prints out of nowhere, then leans further the more functions you add. */}
      <motion.div
        className="mx-auto w-full max-w-sm drop-shadow-xl"
        initial={{ rotate: -2 }}
        animate={{ rotate: -2 + (functions - 4) * 0.7 }}
        transition={{ type: "spring", stiffness: 220, damping: 9 }}
      >
        <motion.div
          className="receipt px-7 pb-12 pt-8"
          initial={{ clipPath: "inset(0% 0% 100% 0%)", y: -40 }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0%)", y: 0 }}
          viewport={{ once: true, margin: "0px 0px -20% 0px" }}
          transition={{ duration: 1.5, ease: easeOut }}
        >
          <p className="text-center font-display text-2xl italic">the cupboard bill</p>
          <p className="eyebrow mt-1 text-center text-muted-foreground">
            {functions} function{functions === 1 ? "" : "s"}
          </p>
          <div className="dotted-rule mt-5 space-y-3 pt-5">
            <div className="flex justify-between gap-4">
              <span>Buying a new suit each time</span>
              <span className="line-through decoration-primary">
                <Tick value={formatMoney(buying, currency)} />
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span>Renting from us, a day each</span>
              <span>
                <Tick value={formatMoney(renting, currency)} />
              </span>
            </div>
          </div>
          <div className="dotted-rule mt-5 pt-5 text-center">
            {saved > 0 ? (
              <>
                <p className="eyebrow text-muted-foreground">Stays in your purse</p>
                <p className="mt-1 font-display text-5xl text-primary" data-testid="saved">
                  <Tick value={formatMoney(saved, currency)} />
                </p>
                <p className="mt-2 font-hand text-2xl text-sage-deep">that's a lot of salami.</p>
              </>
            ) : (
              <p className="font-hand text-2xl text-sage-deep">
                At that price, buy it — try our unstitched.
              </p>
            )}
          </div>
          <Button asChild className="mt-6 w-full rounded-full">
            <Link to="/rent">Fine, show me the dresses</Link>
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
