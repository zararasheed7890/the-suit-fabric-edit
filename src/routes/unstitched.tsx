import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { burstPetals, Float, Reveal, Ribbon, SplitText, Stitch } from "@/components/motion/fx";
import { RouteError, RouteNotFound } from "@/components/RouteStates";
import { Button } from "@/components/ui/button";
import { brand } from "@/lib/brand";
import { buildNotifyMessage, whatsappOrderUrl } from "@/lib/whatsapp";

const title = `Unstitched dresses, coming soon — ${brand.name}`;
const description =
  "Unstitched dresses at gentle prices are on their way. Pick the fabrics you are waiting for and we will tell you on WhatsApp.";

export const Route = createFileRoute("/unstitched")({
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

const fabrics = [
  { name: "Lawn", tone: "bg-blush" },
  { name: "Cambric", tone: "bg-sage" },
  { name: "Khaddar", tone: "bg-secondary" },
  { name: "Chiffon", tone: "bg-accent" },
];

function UnstitchedPage() {
  const [wanted, setWanted] = useState<string[]>([]);
  const toggle = (name: string, x: number, y: number) => {
    setWanted((w) => {
      if (w.includes(name)) return w.filter((n) => n !== name);
      burstPetals(x, y);
      return [...w, name];
    });
  };

  return (
    <main className="overflow-hidden">
      <section className="hero-wash mx-auto max-w-6xl px-5 py-16 text-center">
        <Reveal y={16}>
          <p className="font-hand text-3xl text-sage-deep">the darzi is still measuring…</p>
        </Reveal>
        <h1 className="mt-2 text-6xl italic sm:text-8xl">
          <SplitText text="Coming soon" />
        </h1>
        <Reveal delay={0.35}>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Unstitched dresses at gentle prices are on their way. Tap the fabrics you are waiting
            for and we'll tell you the day they land.
          </p>
        </Reveal>
        <Stitch className="mx-auto mt-6 max-w-xs" />

        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-5 sm:grid-cols-4">
          {fabrics.map((f, i) => {
            const on = wanted.includes(f.name);
            return (
              <Float key={f.name} y={8} rotate={i % 2 ? 2 : -2} time={5 + i} delay={i * 0.4}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    toggle(f.name, r.left + r.width / 2, r.top + r.height / 3);
                  }}
                  className={`arch grid aspect-3/4 w-full place-items-center border-4 shadow-soft transition-[scale,rotate,border-color] duration-500 hover:scale-105 ${f.tone} ${
                    on ? "rotate-3 border-primary" : "border-card"
                  }`}
                >
                  <span>
                    <span className="block font-display text-3xl italic">{f.name}</span>
                    <span className="eyebrow mt-2 block text-muted-foreground">
                      {on ? "on your list ✓" : "tap to want"}
                    </span>
                  </span>
                </button>
              </Float>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full px-8">
            <a
              href={whatsappOrderUrl(brand.whatsappNumber, buildNotifyMessage(brand.name, wanted))}
              target="_blank"
              rel="noreferrer"
            >
              Tell me on WhatsApp
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full px-8">
            <Link to="/rent">Rent a suit meanwhile</Link>
          </Button>
        </div>
      </section>
      <div className="-mx-4 mt-10 rotate-1 overflow-hidden">
        <Ribbon
          reverse
          items={["lawn", "cambric", "khaddar", "chiffon", "coming soon"]}
          className="bg-sage text-accent-foreground"
        />
      </div>
    </main>
  );
}
