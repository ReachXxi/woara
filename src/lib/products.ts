import { useSyncExternalStore } from "react";
import p1 from "@/assets/p1.png.asset.json";
import p2 from "@/assets/p2.png.asset.json";
import p3 from "@/assets/p3.png.asset.json";
import p4 from "@/assets/p4.png.asset.json";

export type Product = {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  images: string[];
  video: string;
  description: string;
  inStock: boolean;
  vatRate?: number | undefined;
  shippingFee?: number | undefined;
  discountPct?: number | undefined;
};

const KEY = "wo-ara-products-v1";

export const seedProducts: Product[] = [
  {
    id: "p1",
    name: "Charcoal Brushstroke Palazzo",
    price: 120,
    category: "Palazzo",
    image: p1.url,
    images: [p1.url, p3.url],
    video: "",
    description:
      "Wide-leg palazzo trousers in a hand-printed charcoal brushstroke adire. Drawstring waist, deep pockets, unlined for breathability.",
    inStock: true,
  },
  {
    id: "p2",
    name: "Amethyst Marble Palazzo",
    price: 135,
    category: "Palazzo",
    image: p2.url,
    images: [p2.url, p4.url],
    video: "",
    description:
      "Purple and gold tie-dye marbling on soft cotton. Elasticated waist with a flowing wide leg that moves with you.",
    inStock: true,
  },
  {
    id: "p3",
    name: "Patchwork Heritage Palazzo",
    price: 180,
    category: "Limited",
    image: p3.url,
    images: [p3.url, p1.url],
    video: "",
    description:
      "A one-of-one patchwork of vintage adire panels — emerald, indigo and ochre stitched into a single statement piece.",
    inStock: true,
  },
  {
    id: "p4",
    name: "Teal Feather Ankara Palazzo",
    price: 145,
    category: "Ankara",
    image: p4.url,
    images: [p4.url, p2.url],
    video: "",
    description:
      "Bold teal and citrine feather-print ankara, cut full through the leg with a relaxed high waist.",
    inStock: true,
  },
];

let products: Product[] = seedProducts;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(products));
  }
}

function hydrate() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Product[];
      if (Array.isArray(parsed) && parsed.length)
        products = parsed.map((p) => ({
          ...p,
          images: Array.isArray(p.images) ? p.images : [],
          video: typeof p.video === "string" ? p.video : "",
        }));
    }
  } catch {
    /* ignore */
  }
}

let hydrated = false;

function subscribe(cb: () => void) {
  if (!hydrated) {
    hydrated = true;
    hydrate();
  }
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      hydrate();
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProducts() {
  return useSyncExternalStore(
    subscribe,
    () => products,
    () => seedProducts,
  );
}

export function upsertProduct(product: Product) {
  const i = products.findIndex((p) => p.id === product.id);
  products = i === -1 ? [...products, product] : products.map((p) => (p.id === product.id ? product : p));
  emit();
}

export function removeProduct(id: string) {
  products = products.filter((p) => p.id !== id);
  emit();
}

export function resetProducts() {
  products = seedProducts;
  emit();
}

export function importProducts(list: Product[], mode: "merge" | "replace") {
  if (mode === "replace") products = list;
  else {
    const next = [...products];
    for (const p of list) {
      const i = next.findIndex((x) => x.id === p.id);
      if (i === -1) next.push(p);
      else next[i] = p;
    }
    products = next;
  }
  emit();
}

export const productCsvHeader = [
  "id",
  "name",
  "price",
  "category",
  "image",
  "images",
  "video",
  "description",
  "inStock",
  "vatRate",
  "shippingFee",
  "discountPct",
];

export const sampleProductCsv = [
  productCsvHeader.join(","),
  'p-sample,"Indigo Wave Palazzo",130,Palazzo,https://example.com/front.jpg,"https://example.com/2.jpg|https://example.com/3.jpg",https://youtu.be/xxxx,"Wide-leg indigo adire palazzo.",true,7.5,0,0',
].join("\n");

export const formatPrice = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
