import { useEffect } from "react";
import { useCartStore } from "@/stores/cartStore";

/** Loads the saved bag after the page is on screen, so server and browser HTML match. */
export function useCartSync() {
  useEffect(() => {
    void useCartStore.persist?.rehydrate();
  }, []);
}
