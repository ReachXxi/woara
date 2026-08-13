import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/SiteShell";
import { formatPrice, useProducts } from "@/lib/products";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Wọ Àrá — Hand-printed Adire & Ankara Palazzo" },
      {
        name: "description",
        content:
          "Small-run palazzo trousers in hand-printed adire and ankara, cut in Lagos. Shop the current four-piece drop.",
      },
      { property: "og:title", content: "Wọ Àrá — Hand-printed Adire & Ankara Palazzo" },
      {
        property: "og:description",
        content: "Small-run palazzo trousers in hand-printed adire and ankara, cut in Lagos.",
      },
    ],
  }),
  component: Shop,
});

function Shop() {
  const products = useProducts();

  return (
    <SiteShell>
      <section className="border-b border-border px-5 pb-16 pt-14 sm:px-10 lg:px-16 lg:pt-24">
        <p className="wordmark text-[11px] text-accent">Drop 01 — Lagos</p>
        <h1 className="mt-5 max-w-3xl text-4xl leading-[1.05] sm:text-6xl lg:text-7xl">
          Cloth that carries a name. Wide legs, old dye, new cut.
        </h1>
        <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Every pair is printed by hand, so no two panels fall the same way. Four pieces in this run — when
          they are gone, they are gone.
        </p>
      </section>

      <section className="px-5 py-14 sm:px-10 lg:px-16">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 border-b border-border pb-4">
          <h2 className="truncate text-2xl sm:text-3xl">The Collection</h2>
          <span className="shrink-0 wordmark text-[11px] text-muted-foreground">
            {products.length} piece{products.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((p) => (
            <Link key={p.id} to="/product/$id" params={{ id: p.id }} className="group block">
              <div className="relative overflow-hidden bg-secondary">
                <img
                  src={p.image}
                  alt={p.name}
                  loading="lazy"
                  className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                {!p.inStock && (
                  <span className="absolute left-4 top-4 wordmark bg-primary px-3 py-1 text-[10px] text-primary-foreground">
                    Sold
                  </span>
                )}
              </div>
              <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3">
                <h3 className="truncate text-lg">{p.name}</h3>
                <span className="shrink-0 text-sm text-muted-foreground">{formatPrice(p.price)}</span>
              </div>
              <p className="mt-1 wordmark text-[10px] text-accent">{p.category}</p>
            </Link>
          ))}
        </div>

        {products.length === 0 && (
          <p className="mt-16 text-sm text-muted-foreground">
            No pieces published yet. Add one from the{" "}
            <Link to="/admin" className="hairline-link text-foreground">
              admin
            </Link>
            .
          </p>
        )}
      </section>
    </SiteShell>
  );
}
