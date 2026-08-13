import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Trash2, Plus, RotateCcw } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import {
  formatPrice,
  removeProduct,
  resetProducts,
  upsertProduct,
  useProducts,
  type Product,
} from "@/lib/products";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — Wọ Àrá" },
      { name: "description", content: "Manage the Wọ Àrá collection: add, edit and retire pieces." },
      { property: "og:title", content: "Admin — Wọ Àrá" },
      { property: "og:description", content: "Manage the Wọ Àrá collection: add, edit and retire pieces." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

const empty = (): Product => ({
  id: `p${Date.now()}`,
  name: "",
  price: 0,
  category: "Palazzo",
  image: "https://placehold.co/900x1200/e7e2d9/3a352e?text=Wo+Ara",
  description: "",
  inStock: true,
});

const field =
  "mt-1 w-full border border-input bg-background px-3 py-2 text-sm outline-none focus:border-accent";

function Admin() {
  const products = useProducts();
  const [draft, setDraft] = useState<Product | null>(null);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    upsertProduct({ ...draft, price: Number(draft.price) || 0 });
    setDraft(null);
  };

  return (
    <SiteShell>
      <section className="px-5 py-12 sm:px-10 lg:px-16">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border pb-5">
          <div className="min-w-0">
            <p className="wordmark text-[11px] text-accent">Admin</p>
            <h1 className="mt-2 truncate text-3xl sm:text-4xl">Collection manager</h1>
          </div>
          <button
            onClick={() => setDraft(empty())}
            className="inline-flex shrink-0 items-center gap-2 bg-primary px-4 py-3 wordmark text-[11px] text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" /> <span className="hidden sm:inline">New piece</span>
          </button>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Changes publish instantly to the{" "}
          <Link to="/" className="hairline-link text-foreground">
            shop page
          </Link>
          .
        </p>

        {draft && (
          <form onSubmit={save} className="mt-8 border border-border bg-card p-5 sm:p-8">
            <h2 className="text-2xl">{products.some((p) => p.id === draft.id) ? "Edit piece" : "New piece"}</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="block text-xs text-muted-foreground">
                Name
                <input
                  required
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  className={field}
                />
              </label>
              <label className="block text-xs text-muted-foreground">
                Price (NGN)
                <input
                  type="number"
                  min={0}
                  value={draft.price}
                  onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
                  className={field}
                />
              </label>
              <label className="block text-xs text-muted-foreground">
                Category
                <input
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  className={field}
                />
              </label>
              <label className="block text-xs text-muted-foreground">
                Image URL
                <input
                  value={draft.image}
                  onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                  className={field}
                />
              </label>
              <label className="block text-xs text-muted-foreground sm:col-span-2">
                Description
                <textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className={field}
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={draft.inStock}
                  onChange={(e) => setDraft({ ...draft, inStock: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent)]"
                />
                In stock
              </label>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button className="bg-primary px-6 py-3 wordmark text-[11px] text-primary-foreground hover:opacity-90">
                Save
              </button>
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="border border-border px-6 py-3 wordmark text-[11px] text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="mt-10 space-y-4">
          {products.map((p) => (
            <article
              key={p.id}
              className="grid grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-4 border border-border bg-card p-3 sm:p-4"
            >
              <img src={p.image} alt={p.name} className="h-20 w-16 shrink-0 bg-secondary object-cover" />
              <div className="min-w-0">
                <h3 className="truncate text-lg">{p.name || "Untitled"}</h3>
                <p className="truncate text-xs text-muted-foreground">
                  {p.category} · {formatPrice(p.price)} · {p.inStock ? "In stock" : "Sold"}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  aria-label={`Edit ${p.name}`}
                  onClick={() => setDraft(p)}
                  className="border border-border p-2 hover:border-accent hover:text-accent"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  aria-label={`Delete ${p.name}`}
                  onClick={() => removeProduct(p.id)}
                  className="border border-border p-2 hover:border-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        <button
          onClick={resetProducts}
          className="mt-10 inline-flex items-center gap-2 wordmark text-[11px] text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset to original four
        </button>
      </section>
    </SiteShell>
  );
}
