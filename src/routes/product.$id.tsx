import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { formatPrice, useProducts } from "@/lib/products";

export const Route = createFileRoute("/product/$id")({
  head: () => ({
    meta: [
      { title: "Piece — Wọ Àrá" },
      { name: "description", content: "A hand-printed palazzo piece from the current Wọ Àrá run." },
      { property: "og:title", content: "Piece — Wọ Àrá" },
      { property: "og:description", content: "A hand-printed palazzo piece from the current Wọ Àrá run." },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const product = useProducts().find((p) => p.id === id);

  if (!product) {
    return (
      <SiteShell>
        <div className="px-5 py-24 sm:px-10 lg:px-16">
          <h1 className="text-3xl">This piece is no longer listed.</h1>
          <Link to="/" className="mt-6 inline-block hairline-link wordmark text-xs">
            Back to shop
          </Link>
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <div className="px-5 py-10 sm:px-10 lg:px-16">
        <Link to="/" className="inline-flex items-center gap-2 wordmark text-[11px] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Shop
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <img
            src={product.image}
            alt={product.name}
            className="aspect-[3/4] w-full bg-secondary object-cover"
          />
          <div className="lg:pt-6">
            <p className="wordmark text-[10px] text-accent">{product.category}</p>
            <h1 className="mt-3 text-4xl sm:text-5xl">{product.name}</h1>
            <p className="mt-4 text-lg text-muted-foreground">{formatPrice(product.price)}</p>
            <p className="mt-8 max-w-md text-sm leading-relaxed text-muted-foreground">
              {product.description}
            </p>
            <button
              disabled={!product.inStock}
              className="mt-10 w-full bg-primary px-8 py-4 wordmark text-[11px] text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
            >
              {product.inStock ? "Reserve this piece" : "Sold out"}
            </button>
            <p className="mt-6 text-xs text-muted-foreground">
              Free delivery within Lagos. Worldwide shipping quoted at checkout.
            </p>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
