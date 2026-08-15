import { createStore } from "./store";
import { uid } from "./content";

export type OrderItem = {
  id: string;
  name: string;
  price: number;
  qty: number;
  image: string;
};

export type OrderStatus = "pending" | "approved" | "cancelled";

export type Order = {
  id: string;
  ref: string;
  createdAt: number;
  approvedAt?: number;
  name: string;
  phone: string;
  note: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  vat: number;
  shipping: number;
  total: number;
  ngnRate: number;
  status: OrderStatus;
  receipt: string;
};

export const ordersStore = createStore<Order[]>("wo-ara-orders-v1", []);
export const useOrders = () => ordersStore.use();

export function createOrder(o: Omit<Order, "id" | "ref" | "createdAt" | "status" | "receipt">) {
  const order: Order = {
    ...o,
    id: uid(),
    ref: `WA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    createdAt: Date.now(),
    status: "pending",
    receipt: "",
  };
  ordersStore.set((list) => [order, ...list]);
  return order;
}

export function updateOrder(id: string, patch: Partial<Order>) {
  ordersStore.set((list) => list.map((o) => (o.id === id ? { ...o, ...patch } : o)));
}

export function approveOrder(id: string) {
  updateOrder(id, { status: "approved", approvedAt: Date.now() });
}

export function removeOrder(id: string) {
  ordersStore.set((list) => list.filter((o) => o.id !== id));
}

export const orderDate = (t: number) => new Date(t).toLocaleString();
