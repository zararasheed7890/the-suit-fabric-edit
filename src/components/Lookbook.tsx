import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useSpring, useTransform, type Variants } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { Magnetic } from "@/components/motion/fx";
import { Button } from "@/components/ui/button";
import { looksInShop, type LookPose, type ShopLook } from "@/lib/lookbook";
import { CURRENCY, type Product } from "@/lib/products";
import { formatMoney } from "@/lib/rental";

const WIPE = [0.77, 0, 0.18, 1] as const;
const OUT = [0.16, 1, 0.3, 1] as const;
const WIPE_SECONDS = 1.15;
const ZOOM = 2.4;
const LENS = 224;

// The new pose wipes in from the side it comes from while the old one is wiped away.
const layerMotion: Variants = {
  enter: (d: number) => ({ clipPath: d > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" }),
  center: { clipPath: "inset(0% 0% 0% 0%)" },
  exit: (d: number) => ({ clipPath: d > 0 ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" }),
};
const figureMotion: Variants = {
  enter: (d: number) => ({ x: `${d * 16}%`, scale: 1.06, filter: "blur(6px)" }),
  center: { x: "0%", scale: 1, filter: "blur(0px)" },
  exit: (d: number) => ({ x: `${d * -22}%`, scale: 0.94, filter: "blur(4px)" }),
};
const markMotion: Variants = {
  show: { transition: { staggerChildren: 0.022 } },
  exit: { transition: { staggerChildren: 0.01 } },
};
const letterMotion: Variants = {
  hidden: { y: "108%" },
  show: { y: "0%", transition: { duration: 0.85, ease: OUT } },
  exit: { y: "-108%", transition: { duration: 0.4, ease: [0.7, 0, 0.84, 0] } },
};

function poseVars(pose: LookPose): CSSProperties {
  const [x0, y0, x1, y1] = pose.box;
  return {
    "--bh": y1 - y0,
    "--bw": x1 - x0,
    "--y1": y1,
    "--cx": (x0 + x1) / 2,
  } as CSSProperties;
}

function two(n: number): string {
  return String(n).padStart(2, "0");
}

interface LensState {
  x: number;
  y: number;
  ix: number;
  iy: number;
  w: number;
  h: number;
}

function Dots({
  look,
  active,
  onPick,
  className,
}: {
  look: ShopLook;
  active: number;
  onPick: (i: number) => void;
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-1.5 ${className ?? ""}`}>
      {look.poses.map((p, i) => (
        <button
          key={p.id}
          type="button"
          aria-label={`Pose ${i + 1}: ${p.title}`}
          aria-current={i === active}
          onClick={() => onPick(i)}
          className="group/dot flex h-6 items-center"
        >
          <span
            className={`block h-0.5 rounded-full transition-[width,background-color] duration-500 ${
              i === active ? "w-9 bg-primary" : "w-4 bg-primary/25 group-hover/dot:bg-primary/60"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

/** The top of the home page: the rent dresses as cut-out models you drag through, pose by pose. */
export function Lookbook({ products }: { products: Product[] }) {
  const looks = looksInShop(products);
  const [at, setAt] = useState({ look: 0, pose: 0 });
  const [dir, setDir] = useState(1);
  const [moved, setMoved] = useState(false);
  const [open, setOpen] = useState(false);
  const [lens, setLens] = useState<LensState | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const lockRef = useRef(0);
  const holdRef = useRef<number | null>(null);

  // Where the mouse is over the stage, from -0.5 to 0.5: the model leans one way, the words the other.
  const px = useSpring(0, { stiffness: 60, damping: 18 });
  const py = useSpring(0, { stiffness: 60, damping: 18 });
  const figX = useTransform(px, (v) => v * -18);
  const figY = useTransform(py, (v) => v * -10);
  const figTurn = useTransform(px, (v) => v * 4);
  const markX = useTransform(px, (v) => v * 46);
  const markY = useTransform(py, (v) => v * 22);

  // Fetch the other poses quietly so a swipe never waits for a picture.
  useEffect(() => {
    const t = window.setTimeout(() => {
      for (const l of looksInShop(products)) {
        for (const p of l.poses) new Image().src = p.src;
      }
    }, 1200);
    return () => window.clearTimeout(t);
  }, [products]);

  const look = looks[at.look] ?? looks[0];
  if (!look) {
    return (
      <section className="hero-wash px-5 py-24 text-center">
        <h1 className="font-hand text-4xl text-primary">Don't buy the suit. Borrow the night.</h1>
        <Button asChild size="lg" className="mt-8 rounded-full px-8">
          <Link to="/rent">See dresses to rent</Link>
        </Button>
      </section>
    );
  }
  const pose = look.poses[at.pose] ?? look.poses[0];
  if (!pose) return null;
  const poseNo = look.poses.indexOf(pose);
  const lookNo = looks.indexOf(look);
  const nextLookNo = (lookNo + 1) % looks.length;
  const nextLook = looks[nextLookNo];
  const nextCover = nextLook?.poses[0];
  const markLength = Math.max(...look.mark.map((w) => w.length));

  const go = (lookI: number, poseI: number, d: number) => {
    if (Date.now() < lockRef.current) return;
    const l = (lookI + looks.length) % looks.length;
    const count = looks[l]?.poses.length ?? 1;
    const p = (poseI + count) % count;
    if (l === lookNo && p === poseNo) return;
    lockRef.current = Date.now() + WIPE_SECONDS * 1000;
    setDir(d);
    setMoved(true);
    setAt({ look: l, pose: p });
  };
  // Past the last pose of a dress, carry on to the next dress.
  const step = (d: 1 | -1) => {
    const target = poseNo + d;
    if (target >= look.poses.length) go(lookNo + 1, 0, 1);
    else if (target < 0) {
      const prev = (lookNo - 1 + looks.length) % looks.length;
      go(prev, (looks[prev]?.poses.length ?? 1) - 1, -1);
    } else go(lookNo, target, d);
  };
  const pickLook = (i: number) => {
    setOpen(false);
    go(i, 0, i >= lookNo ? 1 : -1);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
  };

  const lensAt = (clientX: number, clientY: number): LensState | null => {
    const sec = sectionRef.current;
    const img = sec?.querySelector<HTMLImageElement>(`img[data-pose="${pose.id}"]`);
    if (!sec || !img) return null;
    const s = sec.getBoundingClientRect();
    const r = img.getBoundingClientRect();
    if (clientX < r.left || clientX > r.right || clientY < r.top || clientY > r.bottom) return null;
    return {
      x: clientX - s.left,
      y: clientY - s.top,
      ix: clientX - r.left,
      iy: clientY - r.top,
      w: r.width,
      h: r.height,
    };
  };
  const stopHold = () => {
    if (holdRef.current !== null) window.clearTimeout(holdRef.current);
    holdRef.current = null;
  };
  const onStageDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const { clientX, clientY } = e;
    stopHold();
    holdRef.current = window.setTimeout(() => setLens(lensAt(clientX, clientY)), 220);
  };
  const onStageMove = (e: PointerEvent<HTMLDivElement>) => {
    if (lens) setLens(lensAt(e.clientX, e.clientY));
  };
  const endLens = () => {
    stopHold();
    setLens(null);
  };

  return (
    <section
      ref={sectionRef}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="Dresses to rent"
      onKeyDown={onKeyDown}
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
      className="lookbook hero-wash relative isolate h-[calc(100svh-6.5rem)] max-h-[940px] min-h-[600px] overflow-hidden outline-hidden select-none sm:h-[calc(100svh-4.5rem)] sm:min-h-[620px]"
    >
      {/* The dress's three words, huge and pale, behind the model. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[34%] -translate-y-1/2 sm:top-[48%]"
        style={{ x: markX, y: markY }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={look.handle}
            variants={markMotion}
            initial="hidden"
            animate="show"
            exit="exit"
            className="lookbook-mark flex flex-col items-center font-display leading-[0.82] text-primary/12 uppercase"
            style={{ "--n": markLength } as CSSProperties}
          >
            {look.mark.map((word, w) => (
              <span
                key={word}
                className={`flex overflow-hidden ${w === 1 ? "italic text-blush-deep/70" : ""}`}
              >
                {word.split("").map((ch, i) => (
                  <motion.span key={i} variants={letterMotion} className="inline-block">
                    {ch}
                  </motion.span>
                ))}
              </span>
            ))}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* The model. Drag sideways to change pose; hold the mouse on her to look closer. */}
      <motion.div
        className="absolute inset-0 cursor-grab active:cursor-grabbing"
        drag={lens ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.35}
        dragSnapToOrigin
        onDragStart={stopHold}
        onDragEnd={(_, info) => {
          if (info.offset.x < -70) step(1);
          else if (info.offset.x > 70) step(-1);
        }}
        onPointerDown={onStageDown}
        onPointerMove={onStageMove}
        onPointerUp={endLens}
        onPointerCancel={endLens}
        onPointerLeave={endLens}
      >
        <motion.div
          className="absolute inset-0"
          style={{ x: figX, y: figY, rotateY: figTurn, transformPerspective: 1400 }}
        >
          <AnimatePresence initial={false} custom={dir}>
            <motion.div
              key={pose.id}
              custom={dir}
              variants={layerMotion}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: WIPE_SECONDS, ease: WIPE }}
              className="absolute inset-0 overflow-hidden"
            >
              <motion.div
                custom={dir}
                variants={figureMotion}
                transition={{ duration: WIPE_SECONDS, ease: WIPE }}
                className="lookbook-pose absolute inset-0"
                style={poseVars(pose)}
              >
                <div className="lookbook-shadow" />
                <img
                  data-pose={pose.id}
                  src={pose.src}
                  alt={`${look.product.title} — ${pose.title}`}
                  width={896}
                  height={1200}
                  draggable={false}
                  fetchPriority={moved ? "auto" : "high"}
                  className="lookbook-fig"
                />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* A thread that crosses the stage with each change. */}
      {moved && (
        <motion.div
          key={pose.id}
          aria-hidden
          className="pointer-events-none absolute inset-y-0 w-px bg-primary/50"
          initial={{ left: dir > 0 ? "100%" : "0%", opacity: 1 }}
          animate={{ left: dir > 0 ? "0%" : "100%", opacity: [1, 1, 0] }}
          transition={{ duration: WIPE_SECONDS, ease: WIPE }}
        />
      )}

      {/* Top: where you are, the shop's line, every dress. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-5 sm:grid-cols-[1fr_auto_1fr] sm:p-8">
        <div aria-live="polite">
          <p className="flex items-baseline font-sans text-4xl leading-none font-light tabular-nums sm:text-5xl">
            <span className="sr-only">
              Pose {poseNo + 1} of {look.poses.length}
            </span>
            <span aria-hidden className="flex h-[1em] overflow-hidden">
              {two(poseNo + 1)
                .split("")
                .map((digit, i) => (
                  <span
                    key={i}
                    className="flex flex-col transition-transform duration-700 ease-out"
                    style={{
                      transform: `translateY(-${Number(digit)}em)`,
                      transitionDelay: `${i * 70}ms`,
                    }}
                  >
                    {Array.from({ length: 10 }, (_, d) => (
                      <span key={d} className="h-[1em]">
                        {d}
                      </span>
                    ))}
                  </span>
                ))}
            </span>
            <span aria-hidden className="ml-1 text-base text-muted-foreground">
              /{two(look.poses.length)}
            </span>
          </p>
          <div className="mt-3 h-px w-24 bg-primary/20">
            <div
              className="h-full origin-left bg-primary transition-transform duration-700"
              style={{ transform: `scaleX(${(poseNo + 1) / look.poses.length})` }}
            />
          </div>
        </div>
        <h1 className="order-last col-span-2 -rotate-1 text-center font-hand text-2xl leading-tight text-primary sm:order-none sm:col-span-1 sm:text-3xl">
          Don't buy the suit. Borrow the night.
        </h1>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="pointer-events-auto rounded-full border border-primary/25 bg-card/70 px-4 py-2 text-sm backdrop-blur-sm transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            All dresses ({two(lookNo + 1)}/{two(looks.length)})
          </button>
        </div>
      </div>

      {(["prev", "next"] as const).map((side) => (
        <button
          key={side}
          type="button"
          aria-label={side === "prev" ? "Previous pose" : "Next pose"}
          onClick={() => step(side === "prev" ? -1 : 1)}
          className={`absolute top-[38%] grid size-11 place-items-center rounded-full border border-primary/25 bg-card/70 text-primary backdrop-blur-sm transition-[scale,background-color,color] duration-300 hover:scale-110 hover:bg-primary hover:text-primary-foreground sm:top-1/2 sm:size-12 ${
            side === "prev" ? "left-3 sm:left-8" : "right-3 sm:right-8"
          }`}
        >
          <svg width="8" height="12" viewBox="0 0 7 10" fill="currentColor" aria-hidden>
            <polygon points={side === "prev" ? "7,0 0,5 7,10" : "0,0 7,5 0,10"} />
          </svg>
        </button>
      ))}

      {/* Bottom: the dress, its price and the way to rent it; then the next dress. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 p-5 sm:p-8">
        <div className="min-w-0">
          <Dots
            look={look}
            active={poseNo}
            onPick={(i) => go(lookNo, i, i > poseNo ? 1 : -1)}
            className="pointer-events-auto mb-1 sm:hidden"
          />
          <p className="eyebrow truncate text-muted-foreground">
            Look {two(lookNo + 1)} · {pose.title}
          </p>
          <div className="overflow-hidden pb-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h2
                key={look.handle}
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                exit={{ y: "-110%" }}
                transition={{ duration: 0.5, ease: OUT }}
                className="mt-1 max-w-md text-3xl leading-[1.05] italic sm:text-5xl"
              >
                {look.product.title}
              </motion.h2>
            </AnimatePresence>
          </div>
          <p className="mt-1 text-sm sm:text-base">
            <span className="font-medium text-primary">
              {formatMoney(look.product.price, CURRENCY)}
            </span>
            <span className="text-muted-foreground"> a day · {look.product.size}</span>
          </p>
          <div className="pointer-events-auto mt-4 inline-block">
            <Magnetic>
              <Button asChild size="lg" className="rounded-full px-7">
                <Link to="/product/$handle" params={{ handle: look.product.handle }}>
                  {look.product.available ? "Rent this dress" : "Booked for now — see it"}
                </Link>
              </Button>
            </Magnetic>
          </div>
        </div>
        {nextLook && nextCover && looks.length > 1 && (
          <button
            type="button"
            aria-label={`Next dress: ${nextLook.product.title}`}
            onClick={() => pickLook(nextLookNo)}
            className="group/next pointer-events-auto flex items-end gap-4 text-right"
          >
            <span className="hidden sm:block">
              <span className="eyebrow block text-muted-foreground">
                Next · {two(nextLookNo + 1)}{" "}
                <span className="inline-block transition-transform duration-500 group-hover/next:translate-x-1 group-hover/next:-translate-y-1">
                  ↗
                </span>
              </span>
              <span className="mt-1 block max-w-44 font-display text-xl leading-tight italic">
                {nextLook.product.title}
              </span>
            </span>
            <span className="arch block h-24 w-[4.5rem] overflow-hidden border-2 border-card bg-blush shadow-soft sm:h-36 sm:w-28">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={nextCover.id}
                  src={nextCover.src}
                  alt=""
                  loading="lazy"
                  width={896}
                  height={1200}
                  draggable={false}
                  initial={{ y: "100%" }}
                  animate={{ y: "0%" }}
                  exit={{ y: "-100%" }}
                  transition={{ duration: 0.6, ease: OUT }}
                  className="size-full object-cover object-top pt-2 transition-[scale] duration-700 group-hover/next:scale-110"
                />
              </AnimatePresence>
            </span>
          </button>
        )}
      </div>

      <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 items-center gap-6 sm:flex">
        <span className="eyebrow hidden text-muted-foreground lg:block">Drag to browse</span>
        <Dots look={look} active={poseNo} onPick={(i) => go(lookNo, i, i > poseNo ? 1 : -1)} />
        <span className="eyebrow hidden text-muted-foreground lg:block">Hold to zoom</span>
      </div>

      {lens && (
        <div
          aria-hidden
          className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-4 border-card bg-background shadow-soft"
          style={{ left: lens.x, top: lens.y, width: LENS, height: LENS }}
        >
          <img
            src={pose.src}
            alt=""
            draggable={false}
            className="absolute max-w-none"
            style={{
              width: lens.w * ZOOM,
              height: lens.h * ZOOM,
              left: LENS / 2 - lens.ix * ZOOM,
              top: LENS / 2 - lens.iy * ZOOM,
            }}
          />
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-card/85 px-2 py-0.5 text-xs">
            {ZOOM}×
          </span>
        </div>
      )}

      {/* Every dress at once. */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="All dresses"
            className="absolute inset-0 z-40 overflow-y-auto bg-background/95 p-5 backdrop-blur-md sm:p-8"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(100% 0% 0% 0%)" }}
            transition={{ duration: 0.7, ease: WIPE }}
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
              <p className="eyebrow truncate">Choose a dress · {looks.length} to rent</p>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="grid size-10 place-items-center rounded-full border border-primary/25 text-xl transition-[rotate,background-color,color] duration-500 hover:rotate-90 hover:bg-primary hover:text-primary-foreground"
              >
                ×
              </button>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-7">
              {looks.map((l, i) => {
                const cover = l.poses[0];
                return (
                  <motion.button
                    key={l.handle}
                    type="button"
                    onClick={() => pickLook(i)}
                    className="group/card text-left"
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: OUT, delay: 0.25 + i * 0.055 }}
                  >
                    <span
                      className={`arch block aspect-3/4 overflow-hidden bg-blush transition-shadow duration-500 group-hover/card:shadow-soft ${
                        i === lookNo ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""
                      }`}
                    >
                      {cover && (
                        <img
                          src={cover.src}
                          alt=""
                          loading="lazy"
                          width={896}
                          height={1200}
                          className="size-full object-cover object-top pt-3 transition-[scale] duration-700 group-hover/card:scale-108"
                        />
                      )}
                    </span>
                    <span className="mt-3 block font-display text-lg leading-tight">
                      {l.product.title}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {formatMoney(l.product.price, CURRENCY)} a day · {l.poses.length} poses
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
