import { Link } from "@tanstack/react-router";
import { CartDrawer } from "@/components/CartDrawer";
import { brand } from "@/lib/brand";

const navLink =
  "text-sm tracking-wide text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-primary";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 sm:grid-cols-[1fr_auto_1fr]">
        <nav className="hidden items-center gap-7 sm:flex">
          <Link to="/rent" className={navLink}>
            Rent a suit
          </Link>
          <Link to="/unstitched" className={navLink}>
            Buy unstitched
          </Link>
        </nav>
        <Link to="/" className="min-w-0 truncate font-display text-2xl italic sm:text-3xl">
          {brand.rentWord} <span className="text-primary not-italic">o</span> {brand.buyWord}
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
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-secondary/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-5 py-12 text-center">
        <p className="font-display text-3xl italic">{brand.name}</p>
        <p className="eyebrow text-muted-foreground">{brand.tagline}</p>
        <div className="mt-3 flex gap-6 text-sm text-muted-foreground">
          <Link to="/rent" className="hover:text-foreground">
            Rent a suit
          </Link>
          <Link to="/unstitched" className="hover:text-foreground">
            Buy unstitched
          </Link>
        </div>
      </div>
    </footer>
  );
}
