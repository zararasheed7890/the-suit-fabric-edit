import { queryOptions } from "@tanstack/react-query";
import { notFound } from "@tanstack/react-router";
import type { ProductKind } from "./products";
import { fetchProduct, fetchProducts } from "./products.functions";

export const productsQueryOptions = (kind: ProductKind) =>
  queryOptions({
    queryKey: ["products", kind],
    queryFn: () => fetchProducts({ data: { kind } }),
    staleTime: 60_000,
  });

export const productQueryOptions = (handle: string) =>
  queryOptions({
    queryKey: ["product", handle],
    queryFn: async () => {
      const product = await fetchProduct({ data: { handle } });
      if (!product) throw notFound();
      return product;
    },
    staleTime: 60_000,
  });
