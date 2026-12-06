import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { easeOut } from "@/components/motion/fx";

type Slide = { src: string; alt: string; kind: "rent" | "unstitched"; label: string };

// Alternates a dress to rent with an unstitched panel, so both halves of the shop show up.
const slides: Slide[] = [
  {
    src: "/images/navy-mirror.webp",
    alt: "Navy mirror-work anarkali with a gold border, to rent",
    kind: "rent",
    label: "Navy mirror anarkali",
  },
  {
    src: "/images/unstitched-lawn.webp",
    alt: "Unstitched blush floral lawn shirt panel with a sage dupatta",
    kind: "unstitched",
    label: "Blush lawn 3-piece",
  },
  {
    src: "/images/plum-jacket.webp",
    alt: "Plum gown with an embroidered long jacket, to rent",
    kind: "rent",
    label: "Plum jacket gown",
  },
  {
    src: "/images/unstitched-chiffon.webp",
    alt: "Unstitched plum chiffon panels with gold embroidery on a rail",
    kind: "unstitched",
    label: "Plum chiffon panels",
  },
  {
    src: "/images/black-gold.webp",
    alt: "Black gown with gold floral embroidery, to rent",
    kind: "rent",
    label: "Black & gold floral",
  },
  {
    src: "/images/pastel-floral.webp",
    alt: "Pink and sky-blue embroidered gown, to rent",
    kind: "rent",
    label: "Pastel floral gown",
  },
];

const HOLD_MS = 3800;

export function HeroShowcase() {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), HOLD_MS);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const next = new Image();
    next.src = slides[(index + 1) % slides.length]!.src;
  }, [index]);

  const slide = slides[index]!;
  const rent = slide.kind === "rent";

  return (
    <div className="arch relative aspect-4/5 overflow-hidden border-4 border-card bg-blush shadow-soft">
      <AnimatePresence initial={false}>
        <motion.img
          key={slide.src}
          src={slide.src}
          alt={slide.alt}
          width={900}
          height={1125}
          fetchPriority={index === 0 ? "high" : "auto"}
          className="absolute inset-0 size-full object-cover object-top"
          initial={
            reduce
              ? { opacity: 0 }
              : { clipPath: "inset(100% 0% 0% 0% round 50% 50% 0 0)", scale: 1.18 }
          }
          animate={
            reduce
              ? { opacity: 1 }
              : { clipPath: "inset(0% 0% 0% 0% round 0% 0% 0 0)", scale: 1 }
          }
          exit={reduce ? { opacity: 0 } : { scale: 0.96, opacity: 0.4 }}
          transition={{ duration: 1.1, ease: easeOut }}
        />
      </AnimatePresence>

      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-2 bg-gradient-to-t from-foreground/55 to-transparent px-4 pt-16 pb-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.label}
            className="flex flex-col items-center gap-1 text-center"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45, ease: easeOut }}
          >
            <span
              className={`eyebrow rounded-full px-3 py-1 ${rent ? "bg-primary text-primary-foreground" : "bg-sage text-accent-foreground"}`}
            >
              {rent ? "To rent" : "Unstitched"}
            </span>
            <span className="font-display text-xl text-primary-foreground italic">
              {slide.label}
            </span>
          </motion.div>
        </AnimatePresence>
        <div className="flex gap-1.5" role="tablist" aria-label="Showcase slides">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show ${s.label}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 rounded-full transition-all duration-500 ${i === index ? "w-6 bg-primary-foreground" : "w-1.5 bg-primary-foreground/50"}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
