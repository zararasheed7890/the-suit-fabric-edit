// Shared motion pieces for the whole shop. Keep animation building blocks here, not in pages.
import { Fragment, useEffect, useId, useRef, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "@/lib/utils";

export const easeOut = [0.22, 1, 0.36, 1] as const;
const easeInOut = [0.76, 0, 0.24, 1] as const;

/** Soft rise-and-focus as the block scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 40,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

/** One word (or phrase) swinging up from behind a hidden edge. */
export function Rise({
  children,
  i = 0,
  className,
}: {
  children: ReactNode;
  i?: number;
  className?: string;
}) {
  // The hidden edge itself watches for the scroll: the word starts outside it, where it can't be seen.
  return (
    <motion.span
      className="-mx-[0.06em] -mb-[0.14em] inline-block overflow-hidden px-[0.06em] pb-[0.14em] align-bottom"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true }}
    >
      <motion.span
        className={cn("inline-block origin-bottom-left", className)}
        variants={{
          hidden: { y: "115%", rotate: 8 },
          shown: {
            y: "0%",
            rotate: 0,
            transition: { duration: 0.95, delay: 0.1 + i * 0.075, ease: easeOut },
          },
        }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

/** A heading whose words rise in one after another. */
export function SplitText({ text, start = 0 }: { text: string; start?: number }) {
  return (
    <>
      {text.split(" ").map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <Rise i={start + i}>{word}</Rise>{" "}
        </Fragment>
      ))}
    </>
  );
}

/** A fabric panel that lifts off a photo. Place inside a `relative overflow-hidden` frame. */
export function Curtain({ delay = 0, className }: { delay?: number; className?: string }) {
  return (
    <motion.span
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 z-10 bg-blush-deep", className)}
      initial={{ y: "0%" }}
      whileInView={{ y: "-102%" }}
      viewport={{ once: true }}
      transition={{ duration: 1.15, delay, ease: easeInOut }}
    />
  );
}

/** The picture slides inside its frame as the page scrolls past, like looking through a window. */
export function Drift({
  children,
  className,
  amount = 8,
}: {
  children: ReactNode;
  className?: string;
  amount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${amount}%`, `${amount}%`]);
  return (
    <div ref={ref} className={cn("size-full overflow-hidden", className)}>
      <motion.div className="size-full" style={{ y, scale: 1 + amount / 45 }}>
        {children}
      </motion.div>
    </div>
  );
}

/** Never quite still: a slow bob and sway, like a suit on a hanger in a breeze. */
export function Float({
  children,
  className,
  y = 12,
  rotate = 1.5,
  time = 6,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
  rotate?: number;
  time?: number;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      animate={reduce ? {} : { y: [0, -y, 0], rotate: [0, rotate, 0] }}
      transition={{ duration: time, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

/** Leans towards the pointer in 3D, with a soft light that follows it. */
export function Tilt({
  children,
  className,
  sheenClassName = "arch",
  max = 9,
}: {
  children: ReactNode;
  className?: string;
  sheenClassName?: string;
  max?: number;
}) {
  const rotateX = useSpring(0, { stiffness: 170, damping: 15 });
  const rotateY = useSpring(0, { stiffness: 170, damping: 15 });
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const sheen = useMotionTemplate`radial-gradient(circle at ${mx}% ${my}%, color-mix(in oklab, var(--card) 70%, transparent), transparent 55%)`;

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rotateY.set((px - 0.5) * 2 * max);
    rotateX.set(-(py - 0.5) * 2 * max);
    mx.set(px * 100);
    my.set(py * 100);
  };
  const leave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      className={cn("group/tilt relative", className)}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {children}
      <motion.span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 z-20 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover/tilt:opacity-100",
          sheenClassName,
        )}
        style={{ background: sheen }}
      />
    </motion.div>
  );
}

/** Pulls its child gently towards the pointer. */
export function Magnetic({
  children,
  className,
  strength = 0.3,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const x = useSpring(0, { stiffness: 200, damping: 12 });
  const y = useSpring(0, { stiffness: 200, damping: 12 });
  return (
    <motion.span
      className={cn("inline-block", className)}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}

/** A never-ending ribbon of words that speeds up and leans as the page scrolls. */
export function Ribbon({
  items,
  className,
  reverse = false,
}: {
  items: string[];
  className?: string;
  reverse?: boolean;
}) {
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const skewX = useTransform(velocity, [-2500, 2500], [16, -16]);
  const x = useTransform(base, (v) => `${-(((v % 50) + 50) % 50)}%`);
  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const boost = 1 + Math.min(7, Math.abs(velocity.get()) / 220);
    base.set(base.get() + (reverse ? -1 : 1) * 1.6 * boost * (delta / 1000));
  });
  const run = [...items, ...items, ...items, ...items];

  return (
    <div className={cn("overflow-hidden py-3", className)}>
      <motion.div className="flex w-max" style={{ x, skewX }}>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0" aria-hidden={copy === 1}>
            {run.map((item, i) => (
              <span key={i} className="flex items-center whitespace-nowrap">
                <span className="px-6 font-display text-2xl italic sm:text-3xl">{item}</span>
                <Flower className="size-4 opacity-70" />
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function Flower({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="currentColor" aria-hidden>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <ellipse key={i} cx="50" cy="25" rx="11" ry="24" transform={`rotate(${i * 45} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="9" fill="var(--background)" />
    </svg>
  );
}

/** Turns its child as the page scrolls. */
export function ScrollSpin({
  children,
  className,
  speed = 0.12,
}: {
  children: ReactNode;
  className?: string;
  speed?: number;
}) {
  const { scrollY } = useScroll();
  const rotate = useTransform(scrollY, (v) => v * speed);
  return (
    <motion.div aria-hidden className={className} style={{ rotate }}>
      {children}
    </motion.div>
  );
}

const stitchPath =
  "M0 30 C 100 5, 200 55, 300 30 S 500 5, 600 30 S 800 55, 900 30 S 1100 5, 1200 30";

/** A running stitch that sews itself across the page as you scroll past it. */
export function Stitch({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = `stitch${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 45%"] });
  const pathLength = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });
  return (
    <div ref={ref} className={cn("h-10 w-full text-blush-deep", className)} aria-hidden>
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="size-full">
        <defs>
          <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="60">
            <motion.path
              d={stitchPath}
              fill="none"
              stroke="white"
              strokeWidth="14"
              style={{ pathLength }}
            />
          </mask>
        </defs>
        <path
          d={stitchPath}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeDasharray="16 11"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          mask={`url(#${id})`}
        />
      </svg>
    </div>
  );
}

/** Re-plays a little roll every time the value changes; the text is always the final value. */
export function Tick({ value, className }: { value: string | number; className?: string }) {
  return (
    <span key={value} className={cn("tick inline-block", className)}>
      {value}
    </span>
  );
}

const petalColors = ["var(--blush-deep)", "var(--primary)", "var(--sage-deep)", "var(--blush)"];
const rnd = (a: number, b: number) => a + Math.random() * (b - a);

function spawnPetal(x: number, y: number, burst: boolean) {
  if (document.querySelectorAll(".petal").length > 70) return;
  const el = document.createElement("span");
  el.className = "petal";
  el.setAttribute("aria-hidden", "true");
  const set = (k: string, v: string) => el.style.setProperty(k, v);
  const dx = burst ? rnd(-190, 190) : rnd(-40, 40);
  set("--x", `${x}px`);
  set("--y", `${y}px`);
  set("--mx", `${dx * 0.6}px`);
  set("--my", `${burst ? rnd(-150, -40) : rnd(6, 20)}px`);
  set("--dx", `${dx}px`);
  set("--dy", `${burst ? rnd(90, 260) : rnd(70, 140)}px`);
  set("--r", `${rnd(-360, 360)}deg`);
  set("--s", `${rnd(8, burst ? 18 : 13)}px`);
  set("--d", `${rnd(1.1, burst ? 2 : 1.7)}s`);
  set("--c", petalColors[Math.floor(Math.random() * petalColors.length)] ?? "var(--primary)");
  el.addEventListener("animationend", () => el.remove());
  document.body.appendChild(el);
}

const prefersStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A puff of petals from a point on screen, e.g. when something lands in the bag. */
export function burstPetals(x: number, y: number, count = 22) {
  if (typeof window === "undefined" || prefersStill()) return;
  for (let i = 0; i < count; i++) spawnPetal(x, y, true);
}

/** The mouse sheds a petal now and then as it moves. Mouse only. */
export function PetalTrail() {
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches || prefersStill()) return;
    let lx = 0;
    let ly = 0;
    const onMove = (e: globalThis.PointerEvent) => {
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < 120) return;
      lx = e.clientX;
      ly = e.clientY;
      spawnPetal(e.clientX, e.clientY, false);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}
