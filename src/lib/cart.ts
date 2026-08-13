import { createStore } from "./store";

export type CartLine = {
  id: string;
  name: string;
  price: number;
  image: string;
  qty: number;
};

export const cartStore = createStore<CartLine[]>("wo-ara-cart-v1", []);
export const useCart = () => cartStore.use();

export function addToCart(line: Omit<CartLine, "qty">, qty: number) {
  cartStore.set((c) => {
    const found = c.find((l) => l.id === line.id);
    if (found) return c.map((l) => (l.id === line.id ? { ...l, qty: l.qty + qty } : l));
    return [...c, { ...line, qty }];
  });
}

export function setQty(id: string, qty: number) {
  cartStore.set((c) =>
    qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty } : l)),
  );
}

export function removeLine(id: string) {
  cartStore.set((c) => c.filter((l) => l.id !== id));
}

export function clearCart() {
  cartStore.set([]);
}

export const cartTotal = (lines: CartLine[]) => lines.reduce((s, l) => s + l.price * l.qty, 0);
export const cartCount = (lines: CartLine[]) => lines.reduce((s, l) => s + l.qty, 0);

export const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

export const ngn = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);
