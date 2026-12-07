// The home page lookbook: cut-out studio poses of the rent dresses, matched to shop products by handle.
import mint01 from "@/assets/lookbook/mint-01.webp.asset.json";
import mint02 from "@/assets/lookbook/mint-02.webp.asset.json";
import mint03 from "@/assets/lookbook/mint-03.webp.asset.json";
import mint04 from "@/assets/lookbook/mint-04.webp.asset.json";
import mint05 from "@/assets/lookbook/mint-05.webp.asset.json";
import navy01 from "@/assets/lookbook/navy-01.webp.asset.json";
import navy02 from "@/assets/lookbook/navy-02.webp.asset.json";
import noir01 from "@/assets/lookbook/noir-01.webp.asset.json";
import noir02 from "@/assets/lookbook/noir-02.webp.asset.json";
import onyx01 from "@/assets/lookbook/onyx-01.webp.asset.json";
import onyx02 from "@/assets/lookbook/onyx-02.webp.asset.json";
import plum01 from "@/assets/lookbook/plum-01.webp.asset.json";
import plum02 from "@/assets/lookbook/plum-02.webp.asset.json";
import rose01 from "@/assets/lookbook/rose-01.webp.asset.json";
import rose02 from "@/assets/lookbook/rose-02.webp.asset.json";
import taupe01 from "@/assets/lookbook/taupe-01.webp.asset.json";
import taupe02 from "@/assets/lookbook/taupe-02.webp.asset.json";
import type { Product } from "./products";

/** Where the model stands inside the picture, as fractions of its size: left, top, right, bottom. */
export type Box = readonly [number, number, number, number];

/** Every cut-out is 896 x 1200. */
export const CUTOUT_RATIO = 896 / 1200;

export interface LookPose {
  id: string;
  title: string;
  src: string;
  box: Box;
}

export interface Look {
  /** The shop product this dress is rented as. */
  handle: string;
  /** Three short words written large behind the model. */
  mark: readonly [string, string, string];
  poses: readonly LookPose[];
}

export const LOOKS: readonly Look[] = [
  {
    handle: "pista-green-lace-gown",
    mark: ["Mint", "Green", "Lace"],
    poses: [
      { id: "mint-01", title: "Front silhouette", src: mint01.url, box: [0.2344, 0.0117, 0.7623, 0.99] },
      { id: "mint-02", title: "Three-quarter stride", src: mint02.url, box: [0.029, 0.0092, 0.8281, 0.9883] },
      { id: "mint-03", title: "Bodice and pleats", src: mint03.url, box: [0.0792, 0.0092, 0.7801, 0.9908] },
      { id: "mint-04", title: "Back turn", src: mint04.url, box: [0.1217, 0.01, 0.8326, 0.99] },
      { id: "mint-05", title: "Full flare", src: mint05.url, box: [0.0112, 0.0158, 0.99, 0.985] },
    ],
  },
  {
    handle: "gul-e-bahar-pastel-floral-gown",
    mark: ["Rose", "Blush", "Gown"],
    poses: [
      { id: "rose-01", title: "Front coat silhouette", src: rose01.url, box: [0.0826, 0.0075, 0.9989, 0.99] },
      { id: "rose-02", title: "Three-quarter stride", src: rose02.url, box: [0.1574, 0.0283, 0.9844, 0.9775] },
    ],
  },
  {
    handle: "neelam-navy-mirror-work-gown",
    mark: ["Navy", "Gold", "Gown"],
    poses: [
      { id: "navy-01", title: "Front slit silhouette", src: navy01.url, box: [0.0491, 0.005, 0.9029, 0.9992] },
      { id: "navy-02", title: "Chiffon border stride", src: navy02.url, box: [0.058, 0.0092, 0.8348, 0.98] },
    ],
  },
  {
    handle: "jamun-sequin-jacket-gown",
    mark: ["Plum", "Velvet", "Coat"],
    poses: [
      { id: "plum-01", title: "Open coat front", src: plum01.url, box: [0.1641, 0.0058, 0.8929, 0.98] },
      { id: "plum-02", title: "Sequin back flow", src: plum02.url, box: [0.0446, 0.0083, 0.9542, 0.9942] },
    ],
  },
  {
    handle: "siyah-angrakha-gown",
    mark: ["Onyx", "Gota", "Maxi"],
    poses: [
      { id: "onyx-01", title: "Studio stride", src: onyx01.url, box: [0.1339, 0.01, 0.8371, 0.9858] },
      { id: "onyx-02", title: "Angled look", src: onyx02.url, box: [0.0971, 0.0092, 0.7578, 0.985] },
    ],
  },
  {
    handle: "zarnigar-brocade-lehenga-set",
    mark: ["Taupe", "Brocade", "Gown"],
    poses: [
      { id: "taupe-01", title: "Asymmetric tunic front", src: taupe01.url, box: [0.173, 0.0083, 0.8873, 0.9808] },
      { id: "taupe-02", title: "Brocade flare turn", src: taupe02.url, box: [0.026, 0.0083, 0.9754, 0.985] },
    ],
  },
  {
    handle: "raat-ki-rani-black-gold-gown",
    mark: ["Noir", "Floral", "Gown"],
    poses: [
      { id: "noir-01", title: "Front button placket", src: noir01.url, box: [0.0748, 0.0042, 0.8672, 0.9867] },
      { id: "noir-02", title: "Scalloped hem", src: noir02.url, box: [0.077, 0.0058, 0.8672, 0.99] },
    ],
  },
];

export interface ShopLook extends Look {
  product: Product;
}

/** Only dresses still in the shop are shown, so a look never leads to a dress that was removed. */
export function looksInShop(products: readonly Product[]): ShopLook[] {
  const out: ShopLook[] = [];
  for (const look of LOOKS) {
    const product = products.find((p) => p.handle === look.handle);
    if (product) out.push({ ...look, product });
  }
  return out;
}
