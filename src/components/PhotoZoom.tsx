// Full-screen photo viewer: shows the whole picture, uncropped, with tap / pinch / wheel zoom.
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { animate, motion, useMotionValue } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { easeOut } from "@/components/motion/fx";

const MAX_ZOOM = 4;
const TAP_ZOOM = 2.5;

type Photo = { url: string; altText: string | null };

const roundButton =
  "grid size-11 place-items-center rounded-full border border-border bg-card/90 text-foreground shadow-soft backdrop-blur-sm transition-colors hover:border-primary hover:text-primary disabled:opacity-40";

function Stage({ src, alt }: { src: string; alt: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const scale = useMotionValue(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const [zoomed, setZoomed] = useState(false);
  // The zoom we are heading for; the live value lags behind while it glides.
  const goal = useRef(1);
  const frame = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ width: number; height: number } | null>(null);

  // Size the photo to fill the screen without cropping, however small or large the file is.
  const measure = () => {
    const box = frame.current;
    const im = img.current;
    if (!box || !im || !im.naturalWidth) return;
    const k = Math.min(box.clientWidth / im.naturalWidth, box.clientHeight / im.naturalHeight);
    setFit({ width: Math.floor(im.naturalWidth * k), height: Math.floor(im.naturalHeight * k) });
  };
  useEffect(() => {
    measure();
    const box = frame.current;
    if (!box) return;
    const watcher = new ResizeObserver(measure);
    watcher.observe(box);
    return () => watcher.disconnect();
  }, []);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef({ moved: false, travel: 0, startDist: 0, startScale: 1 });

  // How far the photo may slide at a given zoom before its edge would leave the screen.
  const limit = (s: number, nx: number, ny: number) => {
    const st = stage.current;
    const im = img.current;
    if (!st || !im) return { x: 0, y: 0 };
    const mx = Math.max(0, (im.offsetWidth * s - st.clientWidth) / 2);
    const my = Math.max(0, (im.offsetHeight * s - st.clientHeight) / 2);
    return { x: Math.min(mx, Math.max(-mx, nx)), y: Math.min(my, Math.max(-my, ny)) };
  };

  // Zoom so the point (cx, cy), measured from the middle of the screen, stays under the finger.
  const zoomTo = (target: number, cx: number, cy: number, smooth: boolean) => {
    const next = Math.min(MAX_ZOOM, Math.max(1, target));
    const k = next / scale.get();
    goal.current = next;
    const p = limit(next, cx - (cx - x.get()) * k, cy - (cy - y.get()) * k);
    scale.stop();
    x.stop();
    y.stop();
    if (smooth) {
      const spring = { type: "spring", stiffness: 220, damping: 26 } as const;
      animate(scale, next, spring);
      animate(x, p.x, spring);
      animate(y, p.y, spring);
    } else {
      scale.set(next);
      x.set(p.x);
      y.set(p.y);
    }
    setZoomed(next > 1.01);
  };

  const fromCentre = (clientX: number, clientY: number) => {
    const r = stage.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: clientX - r.left - r.width / 2, y: clientY - r.top - r.height / 2 };
  };

  const twoFingers = () => {
    const [a, b] = [...pointers.current.values()];
    if (!a || !b) return null;
    return {
      dist: Math.hypot(a.x - b.x, a.y - b.y),
      mid: fromCentre((a.x + b.x) / 2, (a.y + b.y) / 2),
    };
  };

  const down = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 1) {
      gesture.current.moved = false;
      gesture.current.travel = 0;
    } else {
      gesture.current.moved = true;
      gesture.current.startDist = twoFingers()?.dist ?? 0;
      gesture.current.startScale = scale.get();
    }
  };

  const move = (e: PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size >= 2) {
      const pinch = twoFingers();
      if (!pinch || !gesture.current.startDist) return;
      zoomTo(
        (gesture.current.startScale * pinch.dist) / gesture.current.startDist,
        pinch.mid.x,
        pinch.mid.y,
        false,
      );
      return;
    }
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    gesture.current.travel += Math.hypot(dx, dy);
    if (gesture.current.travel > 6) gesture.current.moved = true;
    if (scale.get() > 1 && gesture.current.moved) {
      const p = limit(scale.get(), x.get() + dx, y.get() + dy);
      x.set(p.x);
      y.set(p.y);
    }
  };

  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId)) return;
    if (pointers.current.size === 0 && !gesture.current.moved) {
      const p = fromCentre(e.clientX, e.clientY);
      zoomTo(goal.current > 1.01 ? 1 : TAP_ZOOM, p.x, p.y, true);
    }
  };

  return (
    <>
      <div
        ref={stage}
        data-testid="zoom-stage"
        className={`relative min-h-0 flex-1 touch-none overflow-hidden select-none ${zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onWheel={(e) => {
          const p = fromCentre(e.clientX, e.clientY);
          zoomTo(scale.get() * Math.exp(-e.deltaY * 0.002), p.x, p.y, false);
        }}
      >
        <motion.div
          ref={frame}
          className="absolute inset-3 flex items-center justify-center sm:inset-6"
          initial={{ opacity: 0, scale: 0.8, y: 60 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, ease: easeOut }}
        >
          <motion.img
            ref={img}
            src={src}
            alt={alt}
            draggable={false}
            onLoad={measure}
            style={{ scale, x, y, ...fit }}
            className="max-h-full max-w-full rounded-2xl object-contain shadow-soft"
          />
        </motion.div>
      </div>

      <div className="flex items-center justify-center gap-3 px-4 pt-3">
        <button
          type="button"
          className={roundButton}
          aria-label="Zoom out"
          disabled={!zoomed}
          onClick={() => zoomTo(goal.current / 1.6, 0, 0, true)}
        >
          <ZoomOut className="size-5" />
        </button>
        <p className="font-hand text-xl text-sage-deep">
          {zoomed ? "drag to look around ✿" : "tap the photo to zoom ✿"}
        </p>
        <button
          type="button"
          className={roundButton}
          aria-label="Zoom in"
          onClick={() => zoomTo(goal.current * 1.6, 0, 0, true)}
        >
          <ZoomIn className="size-5" />
        </button>
      </div>
    </>
  );
}

export function PhotoZoom({
  images,
  index,
  onIndexChange,
  open,
  onOpenChange,
  title,
}: {
  images: Photo[];
  index: number;
  onIndexChange: (i: number) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
}) {
  const photo = images[index] ?? images[0];
  const many = images.length > 1;
  const step = (by: number) => onIndexChange((index + by + images.length) % images.length);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            className="fixed inset-0 z-50 bg-background/92 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
          />
        </Dialog.Overlay>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col pb-5 outline-hidden"
          onKeyDown={(e) => {
            if (!many) return;
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <Dialog.Title className="min-w-0 truncate font-display text-xl">
              {title}
              {many && (
                <span className="ml-3 font-sans text-sm text-muted-foreground">
                  {index + 1} / {images.length}
                </span>
              )}
            </Dialog.Title>
            <Dialog.Close className={`${roundButton} shrink-0`} aria-label="Close photo">
              <X className="size-5" />
            </Dialog.Close>
          </div>

          {photo && <Stage key={photo.url} src={photo.url} alt={photo.altText ?? title} />}

          {many && (
            <>
              <button
                type="button"
                className={`${roundButton} absolute top-1/2 left-3 -translate-y-1/2`}
                aria-label="Previous photo"
                onClick={() => step(-1)}
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                className={`${roundButton} absolute top-1/2 right-3 -translate-y-1/2`}
                aria-label="Next photo"
                onClick={() => step(1)}
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
