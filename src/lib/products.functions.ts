import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getProductByHandle, listProducts } from "./products.server";

export const fetchProducts = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ kind: z.enum(["rent", "unstitched"]) }).parse(d))
  .handler(async ({ data }) => listProducts(data.kind));

export const fetchProduct = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ handle: z.string().min(1).max(120) }).parse(d))
  .handler(async ({ data }) => getProductByHandle(data.handle));
