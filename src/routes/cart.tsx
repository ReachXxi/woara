import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, MessageCircle } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { cartTotal, clearCart, ngn, removeLine, setQty, usd, useCart } from "@/lib/cart";
import { useContent } from "@/lib/content";
import { trackCheckout, usePageView } from "@/lib/analytics";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — Wọ Àrá" },
      { name: "description", content: "Review your Wọ Àrá selection in USD and Naira, then pay over WhatsApp." },
      { property: "og:title", content: "Your Cart — Wọ Àrá" },
      { property: "og:description", content: "Review your selection and check out over WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const lines = useCart();
  const { settings } = useContent();
  usePageView("/cart");

  const total = cartTotal(lines);
  const naira = total * settings.ngnRate;

  function pay() {
    if (!lines.length) return;
    const body = lines
      .map((l) => `• ${l.name} × ${l.qty} — ${usd(l.price * l.qty)}`)
      .join("\n");
    const msg = `${settings.checkoutMessage}\n\n${body}\n\nTotal: ${usd(total)} (${ngn(naira)})`;
    trackCheckout(usd(total));
    const url = `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener");
    clearCart();
  }

  return (
    <SiteShell>
      <section className="px-5 py-14 sm:px-10 lg:px-16">
        <p className="wordmark text-[11px] text-accent">Your selection</p>
        <h1 className="mt-4 text-4xl sm:text-5xl">
          <span className="gold-text">Cart</span>
        </h1>

        {lines.length === 0 ? (
          <p className="mt-10 text-sm text-muted-foreground">
            Your cart is empty.{" "}
            <Link to="/" className="hairline-link text-accent">
              Browse the collection
            </Link>
            .
          </p>
        ) : (
          <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-start">
            <ul className="space-y-4">
              {lines.map((l) => (
                <li
                  key={l.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-sm border border-border bg-card p-4"
                >
                  <img src={l.image} alt={l.name} className="h-20 w-16 shrink-0 rounded-sm object-cover" />
                  <div className="min-w-0">
                    <p className="truncate text-sm">{l.name}</p>
                    <p className="mt-1 text-xs text-accent">{usd(l.price)}</p>
                    <div className="mt-3 inline-flex items-center gap-3 rounded-sm border border-border px-2 py-1">
                      <button aria-label="Decrease" onClick={() => setQty(l.id, l.qty - 1)}>
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm">{l.qty}</span>
                      <button aria-label="Increase" onClick={() => setQty(l.id, l.qty + 1)}>
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm">{usd(l.price * l.qty)}</p>
                    <button
                      onClick={() => removeLine(l.id)}
                      className="mt-3 text-muted-foreground hover:text-destructive"
                      aria-label={`Remove ${l.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="rounded-sm border border-accent/30 bg-card p-6 glow-ring">
              <h2 className="text-xl">Order summary</h2>
              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex items-baseline justify-between">
                  <dt className="text-muted-foreground">Total (USD)</dt>
                  <dd className="text-lg text-accent">{usd(total)}</dd>
                </div>
                <div className="flex items-baseline justify-between">
                  <dt className="text-muted-foreground">Total (NGN)</dt>
                  <dd>{ngn(naira)}</dd>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Converted at ₦{settings.ngnRate.toLocaleString()} / $1.
                </p>
              </dl>

              <button
                onClick={pay}
                className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-sm bg-accent px-8 py-4 wordmark text-[11px] text-accent-foreground transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle className="h-4 w-4" /> Pay on WhatsApp
              </button>
              <p className="mt-3 text-[11px] text-muted-foreground">
                Sends your full selection to {settings.whatsapp} and clears the cart.
              </p>
            </aside>
          </div>
        )}
      </section>
    </SiteShell>
  );
}
