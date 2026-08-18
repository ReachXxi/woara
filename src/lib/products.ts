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
const DRAFT_KEY = "wo-ara-products-draft-v1";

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
/** Unsaved admin edits — `null` means the shop and the admin agree. */
let draft: Product[] | null = null;
const listeners = new Set<() => void>();

const normalize = (list: Product[]) =>
  list.map((p) => ({
    ...p,
    images: Array.isArray(p.images) ? p.images : [],
    video: typeof p.video === "string" ? p.video : "",
  }));

function persist() {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(products));
  if (draft) localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  else localStorage.removeItem(DRAFT_KEY);
}

function emit() {
  persist();
  listeners.forEach((l) => l());
}

function hydrate() {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Product[];
      if (Array.isArray(parsed) && parsed.length) products = normalize(parsed);
    }
    const rawDraft = localStorage.getItem(DRAFT_KEY);
    const parsedDraft = rawDraft ? (JSON.parse(rawDraft) as Product[]) : null;
    draft = Array.isArray(parsedDraft) ? normalize(parsedDraft) : null;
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
    if (e.key === KEY || e.key === DRAFT_KEY) {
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

/** What shoppers see — only changes when the admin saves. */
export function useProducts() {
  return useSyncExternalStore(
    subscribe,
    () => products,
    () => seedProducts,
  );
}

/** What the admin edits: pending changes if any, otherwise the live list. */
export function useAdminProducts() {
  return useSyncExternalStore(
    subscribe,
    () => draft ?? products,
    () => seedProducts,
  );
}

export function useHasProductDraft() {
  return useSyncExternalStore(
    subscribe,
    () => draft !== null,
    () => false,
  );
}

const editable = () => draft ?? products;

export function upsertProduct(product: Product) {
  const list = editable();
  const i = list.findIndex((p) => p.id === product.id);
  draft = i === -1 ? [...list, product] : list.map((p) => (p.id === product.id ? product : p));
  emit();
}

export function removeProduct(id: string) {
  draft = editable().filter((p) => p.id !== id);
  emit();
}

export function resetProducts() {
  draft = seedProducts;
  emit();
}

export function importProducts(list: Product[], mode: "merge" | "replace") {
  if (mode === "replace") draft = normalize(list);
  else {
    const next = [...editable()];
    for (const p of normalize(list)) {
      const i = next.findIndex((x) => x.id === p.id);
      if (i === -1) next.push(p);
      else next[i] = p;
    }
    draft = next;
  }
  emit();
}

/** Push pending product edits live. */
export function publishProductDraft() {
  if (draft) products = draft;
  draft = null;
  emit();
}

export function discardProductDraft() {
  draft = null;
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
