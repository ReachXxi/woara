import { useEffect } from "react";
import { createStore } from "./store";

export type Analytics = {
  pageViews: Record<string, number>;
  productClicks: Record<string, number>;
  adClicks: Record<string, number>;
  addToCart: number;
  checkouts: number;
  events: { t: number; type: string; label: string }[];
};

const seed: Analytics = {
  pageViews: {},
  productClicks: {},
  adClicks: {},
  addToCart: 0,
  checkouts: 0,
  events: [],
};

export const analyticsStore = createStore<Analytics>("wo-ara-analytics-v1", seed);
export const useAnalytics = () => analyticsStore.use();

function log(type: string, label: string) {
  analyticsStore.set((a) => ({
    ...a,
    events: [{ t: Date.now(), type, label }, ...a.events].slice(0, 100),
  }));
}

export function trackPageView(path: string) {
  analyticsStore.set((a) => ({ ...a, pageViews: { ...a.pageViews, [path]: (a.pageViews[path] ?? 0) + 1 } }));
  log("view", path);
}

export function trackProductClick(id: string) {
  analyticsStore.set((a) => ({
    ...a,
    productClicks: { ...a.productClicks, [id]: (a.productClicks[id] ?? 0) + 1 },
  }));
  log("product", id);
}

export function trackAdClick(id: string) {
  analyticsStore.set((a) => ({ ...a, adClicks: { ...a.adClicks, [id]: (a.adClicks[id] ?? 0) + 1 } }));
  log("ad", id);
}

export function trackAddToCart(name: string) {
  analyticsStore.set((a) => ({ ...a, addToCart: a.addToCart + 1 }));
  log("cart", name);
}

export function trackCheckout(total: string) {
  analyticsStore.set((a) => ({ ...a, checkouts: a.checkouts + 1 }));
  log("checkout", total);
}

export function usePageView(path: string) {
  useEffect(() => {
    trackPageView(path);
  }, [path]);
}

export const sum = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0);
