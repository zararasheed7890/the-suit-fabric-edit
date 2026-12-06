import { Link } from "@tanstack/react-router";
import { motion, useScroll, useSpring } from "motion/react";
import { CartDrawer } from "@/components/CartDrawer";
import { Ribbon } from "@/components/motion/fx";
import { brand } from "@/lib/brand";

const navLink =
  "relative text-sm tracking-wide text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-500 hover:after:scale-x-100 data-[status=active]:after:scale-x-100";

export function SiteHeader() {
  const { scrollYProgress } = useScroll();
  const thread = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <header
      className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md"
      style={{ viewTransitionName: "site-header" }}
    >
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 sm:grid-cols-[1fr_auto_1fr]">
        <nav className="hidden items-center gap-7 sm:flex">
          <Link to="/rent" className={navLink}>
            Rent a suit
          </Link>
          <Link to="/unstitched" className={navLink}>
            Buy unstitched
          </Link>
        </nav>
        <Link to="/" className="group min-w-0 truncate font-display text-2xl italic sm:text-3xl">
          {brand.rentWord}{" "}
          <span className="inline-block text-primary not-italic transition-transform duration-700 ease-out group-hover:rotate-[360deg] group-hover:scale-125">
            o
          </span>{" "}
          {brand.buyWord}
        </Link>
        <div className="flex items-center justify-end">
          <CartDrawer />
        </div>
      </div>
      <nav className="flex justify-center gap-8 border-t border-border/60 py-2 sm:hidden">
        <Link to="/rent" className={navLink}>
          Rent a suit
        </Link>
        <Link to="/unstitched" className={navLink}>
          Buy unstitched
        </Link>
      </nav>
      {/* A thread that runs across as the page is read. */}
      <motion.div
        aria-hidden
        className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-primary"
        style={{ scaleX: thread }}
      />
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 overflow-hidden bg-secondary/60">
      <Ribbon
        items={[brand.rentWord, brand.buyWord, brand.tagline]}
        className="border-b border-border/60 text-secondary-foreground/70"
      />
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-5 py-12 text-center">
        <p className="font-display text-3xl italic" aria-label={brand.name}>
          {brand.name.split("").map((ch, i) => (
            <span
              key={i}
              aria-hidden
              className="inline-block whitespace-pre transition-[translate,color] duration-300 hover:-translate-y-2 hover:text-primary"
            >
              {ch}
            </span>
          ))}
        </p>
        <p className="eyebrow text-muted-foreground">{brand.tagline}</p>
        <div className="mt-3 flex gap-6 text-sm text-muted-foreground">
          <Link to="/rent" className="hover:text-foreground">
            Rent a suit
          </Link>
          <Link to="/unstitched" className="hover:text-foreground">
            Buy unstitched
          </Link>
          <Link to="/admin" className="hover:text-foreground">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
