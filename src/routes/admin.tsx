import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Trash2, Lock, LogOut, RotateCcw } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { ImageField } from "@/components/ImageField";
import {
  removeProduct,
  resetProducts,
  upsertProduct,
  useProducts,
  type Product,
} from "@/lib/products";
import { contentStore, defaultContent, uid, updateContent, useContent } from "@/lib/content";
import { analyticsStore, sum, useAnalytics } from "@/lib/analytics";
import { usd } from "@/lib/cart";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Studio Admin — Wọ Àrá" },
      { name: "description", content: "Manage Wọ Àrá products, landing page content, ads and settings." },
      { property: "og:title", content: "Studio Admin — Wọ Àrá" },
      { property: "og:description", content: "Manage products, content, ads and settings." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

const TABS = ["Dashboard", "Products", "Landing Page", "Ads", "Settings"] as const;
type Tab = (typeof TABS)[number];

const AUTH_KEY = "wo-ara-admin-auth";

/* ---------- small form primitives ---------- */

function Field({
  label,
  value,
  onChange,
  textarea,
  type = "text",
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  textarea?: boolean;
  type?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="wordmark text-[10px] text-muted-foreground">{label}</span>
      {textarea ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          className="w-full rounded-sm border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-sm border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
        />
      )}
    </label>
  );
}

function Panel({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="rounded-sm border border-border bg-card p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border pb-3">
        <h2 className="truncate text-lg">{title}</h2>
        {action}
      </div>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function Btn({
  children,
  onClick,
  tone = "ghost",
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  tone?: "gold" | "ghost" | "danger";
  type?: "button" | "submit";
}) {
  const cls =
    tone === "gold"
      ? "bg-accent text-accent-foreground"
      : tone === "danger"
        ? "border border-destructive/50 text-destructive"
        : "border border-border text-muted-foreground hover:border-accent hover:text-accent";
  return (
    <button
      type={type}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 wordmark text-[10px] transition-transform hover:-translate-y-0.5 ${cls}`}
    >
      {children}
    </button>
  );
}

/* ---------- login ---------- */

function Login({ onOk }: { onOk: () => void }) {
  const password = useContent().settings.adminPassword;
  const [v, setV] = useState("");
  const [err, setErr] = useState("");

  return (
    <SiteShell>
      <section className="mx-auto max-w-sm px-5 py-24">
        <p className="wordmark text-[11px] text-accent">Restricted</p>
        <h1 className="mt-4 text-3xl">
          <span className="gold-text">Studio login</span>
        </h1>
        <form
          className="mt-8 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (v === password) {
              sessionStorage.setItem(AUTH_KEY, "1");
              onOk();
            } else setErr("Wrong password.");
          }}
        >
          <Field label="Password" type="password" value={v} onChange={setV} />
          {err && <p className="text-xs text-destructive">{err}</p>}
          <Btn tone="gold" type="submit">
            <Lock className="h-3.5 w-3.5" /> Enter studio
          </Btn>
        </form>
      </section>
    </SiteShell>
  );
}

/* ---------- tabs ---------- */

function Dashboard() {
  const a = useAnalytics();
  const products = useProducts();
  const views = sum(a.pageViews);
  const clicks = sum(a.productClicks);
  const adClicks = sum(a.adClicks);

  const stats = [
    { label: "Page views", value: views },
    { label: "Product clicks", value: clicks },
    { label: "Ad clicks", value: adClicks },
    { label: "Add to cart", value: a.addToCart },
    { label: "Checkouts", value: a.checkouts },
    { label: "Live products", value: products.length },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-sm border border-border bg-card p-5 glow-ring">
            <p className="wordmark text-[10px] text-muted-foreground">{s.label}</p>
            <p className="mt-2 text-3xl text-accent">{s.value}</p>
          </div>
        ))}
      </div>

      <Panel title="Views by page">
        <ul className="space-y-2 text-sm">
          {Object.entries(a.pageViews).length === 0 && (
            <li className="text-muted-foreground">No traffic recorded yet.</li>
          )}
          {Object.entries(a.pageViews)
            .sort((x, y) => y[1] - x[1])
            .map(([k, v]) => (
              <li key={k} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-border pb-2">
                <span className="truncate text-muted-foreground">{k}</span>
                <span className="text-accent">{v}</span>
              </li>
            ))}
        </ul>
      </Panel>

      <Panel title="Product clicks">
        <ul className="space-y-2 text-sm">
          {products.map((p) => (
            <li key={p.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b border-border pb-2">
              <span className="truncate text-muted-foreground">
                {p.name} · {usd(p.price)}
              </span>
              <span className="text-accent">{a.productClicks[p.id] ?? 0}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel
        title="Recent activity"
        action={<Btn onClick={() => analyticsStore.reset()}><RotateCcw className="h-3 w-3" /> Reset</Btn>}
      >
        <ul className="space-y-1.5 text-xs">
          {a.events.length === 0 && <li className="text-muted-foreground">Nothing yet.</li>}
          {a.events.slice(0, 20).map((e, i) => (
            <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3">
              <span className="wordmark text-[10px] text-accent">{e.type}</span>
              <span className="truncate text-muted-foreground">{e.label}</span>
              <span className="text-muted-foreground">{new Date(e.t).toLocaleTimeString()}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

const blank = (): Product => ({
  id: uid(),
  name: "",
  price: 0,
  category: "Palazzo",
  image: "",
  description: "",
  inStock: true,
});

function ProductsTab() {
  const products = useProducts();
  const [draft, setDraft] = useState<Product | null>(null);

  return (
    <div className="space-y-6">
      <Panel
        title={draft ? (products.some((p) => p.id === draft.id) ? "Edit piece" : "New piece") : "Pieces"}
        action={
          draft ? (
            <Btn onClick={() => setDraft(null)}>Cancel</Btn>
          ) : (
            <Btn tone="gold" onClick={() => setDraft(blank())}>
              <Plus className="h-3 w-3" /> New piece
            </Btn>
          )
        }
      >
        {draft ? (
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              upsertProduct(draft);
              setDraft(null);
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
              <Field
                label="Price (USD)"
                type="number"
                value={draft.price}
                onChange={(v) => setDraft({ ...draft, price: Number(v) || 0 })}
              />
              <Field label="Category" value={draft.category} onChange={(v) => setDraft({ ...draft, category: v })} />
              <label className="flex items-center gap-3 pt-6 text-sm">
                <input
                  type="checkbox"
                  checked={draft.inStock}
                  onChange={(e) => setDraft({ ...draft, inStock: e.target.checked })}
                />
                In stock
              </label>
            </div>
            <ImageField value={draft.image} onChange={(v) => setDraft({ ...draft, image: v })} label="Product image" />
            <Field
              label="Description"
              textarea
              value={draft.description}
              onChange={(v) => setDraft({ ...draft, description: v })}
            />
            <Btn tone="gold" type="submit">
              Save piece
            </Btn>
          </form>
        ) : (
          <ul className="space-y-3">
            {products.map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 rounded-sm border border-border p-3"
              >
                <img src={p.image} alt="" className="h-16 w-14 shrink-0 rounded-sm object-cover" />
                <div className="min-w-0">
                  <p className="truncate text-sm">{p.name}</p>
                  <p className="text-xs text-accent">
                    {usd(p.price)} · {p.category} · {p.inStock ? "In stock" : "Sold"}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Btn onClick={() => setDraft(p)}>Edit</Btn>
                  <Btn tone="danger" onClick={() => removeProduct(p.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Btn>
                </div>
              </li>
            ))}
            {products.length === 0 && <li className="text-sm text-muted-foreground">No pieces yet.</li>}
          </ul>
        )}
      </Panel>

      <Btn onClick={() => resetProducts()}>
        <RotateCcw className="h-3 w-3" /> Restore default pieces
      </Btn>
    </div>
  );
}

function LandingTab() {
  const c = useContent();

  return (
    <div className="space-y-6">
      <Panel
        title="Hero slider"
        action={
          <Btn
            tone="gold"
            onClick={() =>
              updateContent((x) => {
                x.hero.slides.push({
                  id: uid(),
                  image: "",
                  eyebrow: "New slide",
                  title: "Headline",
                  subtitle: "Supporting line",
                  ctaLabel: "Shop now",
                });
                return x;
              })
            }
          >
            <Plus className="h-3 w-3" /> Add slide
          </Btn>
        }
      >
        <Field
          label="Slide interval (ms)"
          type="number"
          value={c.hero.intervalMs}
          onChange={(v) => updateContent((x) => ((x.hero.intervalMs = Number(v) || 5000), x))}
        />
        {c.hero.slides.map((s, i) => (
          <div key={s.id} className="space-y-4 rounded-sm border border-border p-4">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <p className="wordmark text-[10px] text-accent">Slide {i + 1}</p>
              <Btn
                tone="danger"
                onClick={() => updateContent((x) => ((x.hero.slides = x.hero.slides.filter((y) => y.id !== s.id)), x))}
              >
                <Trash2 className="h-3 w-3" />
              </Btn>
            </div>
            <ImageField
              value={s.image}
              label="Slide image"
              onChange={(v) =>
                updateContent((x) => {
                  const t = x.hero.slides.find((y) => y.id === s.id);
                  if (t) t.image = v;
                  return x;
                })
              }
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Eyebrow"
                value={s.eyebrow}
                onChange={(v) =>
                  updateContent((x) => {
                    const t = x.hero.slides.find((y) => y.id === s.id);
                    if (t) t.eyebrow = v;
                    return x;
                  })
                }
              />
              <Field
                label="CTA label"
                value={s.ctaLabel}
                onChange={(v) =>
                  updateContent((x) => {
                    const t = x.hero.slides.find((y) => y.id === s.id);
                    if (t) t.ctaLabel = v;
                    return x;
                  })
                }
              />
            </div>
            <Field
              label="Title"
              value={s.title}
              onChange={(v) =>
                updateContent((x) => {
                  const t = x.hero.slides.find((y) => y.id === s.id);
                  if (t) t.title = v;
                  return x;
                })
              }
            />
            <Field
              label="Subtitle"
              textarea
              value={s.subtitle}
              onChange={(v) =>
                updateContent((x) => {
                  const t = x.hero.slides.find((y) => y.id === s.id);
                  if (t) t.subtitle = v;
                  return x;
                })
              }
            />
          </div>
        ))}
      </Panel>

      <Panel title="Collection section">
        <Field
          label="Title"
          value={c.collection.title}
          onChange={(v) => updateContent((x) => ((x.collection.title = v), x))}
        />
        <Field
          label="Blurb"
          textarea
          value={c.collection.blurb}
          onChange={(v) => updateContent((x) => ((x.collection.blurb = v), x))}
        />
      </Panel>

      <Panel
        title="About Us"
        action={
          <Btn onClick={() => updateContent((x) => ((x.about.body = [...x.about.body, "New paragraph"]), x))}>
            <Plus className="h-3 w-3" /> Paragraph
          </Btn>
        }
      >
        <Field label="Eyebrow" value={c.about.eyebrow} onChange={(v) => updateContent((x) => ((x.about.eyebrow = v), x))} />
        <Field label="Title" value={c.about.title} onChange={(v) => updateContent((x) => ((x.about.title = v), x))} />
        <ImageField
          value={c.about.image}
          label="About image"
          onChange={(v) => updateContent((x) => ((x.about.image = v), x))}
        />
        {c.about.body.map((p, i) => (
          <div key={i} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
            <Field
              label={`Paragraph ${i + 1}`}
              textarea
              value={p}
              onChange={(v) => updateContent((x) => ((x.about.body[i] = v), x))}
            />
            <Btn tone="danger" onClick={() => updateContent((x) => ((x.about.body = x.about.body.filter((_, j) => j !== i)), x))}>
              <Trash2 className="h-3 w-3" />
            </Btn>
          </div>
        ))}
      </Panel>

      <Panel
        title="Gallery"
        action={
          <Btn
            tone="gold"
            onClick={() => updateContent((x) => ((x.gallery.items = [...x.gallery.items, { id: uid(), image: "", caption: "New image" }]), x))}
          >
            <Plus className="h-3 w-3" /> Add image
          </Btn>
        }
      >
        <Field label="Title" value={c.gallery.title} onChange={(v) => updateContent((x) => ((x.gallery.title = v), x))} />
        <Field
          label="Blurb"
          textarea
          value={c.gallery.blurb}
          onChange={(v) => updateContent((x) => ((x.gallery.blurb = v), x))}
        />
        {c.gallery.items.map((g) => (
          <div key={g.id} className="space-y-3 rounded-sm border border-border p-4">
            <ImageField
              value={g.image}
              label="Gallery image"
              onChange={(v) =>
                updateContent((x) => {
                  const t = x.gallery.items.find((y) => y.id === g.id);
                  if (t) t.image = v;
                  return x;
                })
              }
            />
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
              <Field
                label="Caption"
                value={g.caption}
                onChange={(v) =>
                  updateContent((x) => {
                    const t = x.gallery.items.find((y) => y.id === g.id);
                    if (t) t.caption = v;
                    return x;
                  })
                }
              />
              <Btn
                tone="danger"
                onClick={() => updateContent((x) => ((x.gallery.items = x.gallery.items.filter((y) => y.id !== g.id)), x))}
              >
                <Trash2 className="h-3 w-3" />
              </Btn>
            </div>
          </div>
        ))}
      </Panel>

      <Panel title="Contact Us">
        <Field label="Title" value={c.contact.title} onChange={(v) => updateContent((x) => ((x.contact.title = v), x))} />
        <Field
          label="Blurb"
          textarea
          value={c.contact.blurb}
          onChange={(v) => updateContent((x) => ((x.contact.blurb = v), x))}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" value={c.contact.email} onChange={(v) => updateContent((x) => ((x.contact.email = v), x))} />
          <Field label="Phone" value={c.contact.phone} onChange={(v) => updateContent((x) => ((x.contact.phone = v), x))} />
          <Field label="Address" value={c.contact.address} onChange={(v) => updateContent((x) => ((x.contact.address = v), x))} />
          <Field
            label="Instagram URL"
            value={c.contact.instagram}
            onChange={(v) => updateContent((x) => ((x.contact.instagram = v), x))}
          />
        </div>
      </Panel>
    </div>
  );
}

function AdsTab() {
  const ads = useContent().ads;
  return (
    <Panel
      title="Ad banners"
      action={
        <Btn
          tone="gold"
          onClick={() =>
            updateContent((x) => {
              x.ads.push({
                id: uid(),
                active: true,
                image: "",
                title: "New promotion",
                text: "Describe the offer",
                ctaLabel: "Shop now",
                ctaUrl: "/",
              });
              return x;
            })
          }
        >
          <Plus className="h-3 w-3" /> New ad
        </Btn>
      }
    >
      {ads.length === 0 && <p className="text-sm text-muted-foreground">No ads yet.</p>}
      {ads.map((ad) => (
        <div key={ad.id} className="space-y-4 rounded-sm border border-border p-4">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <label className="flex items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={ad.active}
                onChange={(e) =>
                  updateContent((x) => {
                    const t = x.ads.find((y) => y.id === ad.id);
                    if (t) t.active = e.target.checked;
                    return x;
                  })
                }
              />
              Active on every page
            </label>
            <Btn tone="danger" onClick={() => updateContent((x) => ((x.ads = x.ads.filter((y) => y.id !== ad.id)), x))}>
              <Trash2 className="h-3 w-3" />
            </Btn>
          </div>
          <ImageField
            value={ad.image}
            label="Ad image"
            onChange={(v) =>
              updateContent((x) => {
                const t = x.ads.find((y) => y.id === ad.id);
                if (t) t.image = v;
                return x;
              })
            }
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Title"
              value={ad.title}
              onChange={(v) =>
                updateContent((x) => {
                  const t = x.ads.find((y) => y.id === ad.id);
                  if (t) t.title = v;
                  return x;
                })
              }
            />
            <Field
              label="CTA label"
              value={ad.ctaLabel}
              onChange={(v) =>
                updateContent((x) => {
                  const t = x.ads.find((y) => y.id === ad.id);
                  if (t) t.ctaLabel = v;
                  return x;
                })
              }
            />
          </div>
          <Field
            label="Text"
            value={ad.text}
            onChange={(v) =>
              updateContent((x) => {
                const t = x.ads.find((y) => y.id === ad.id);
                if (t) t.text = v;
                return x;
              })
            }
          />
          <Field
            label="CTA link"
            value={ad.ctaUrl}
            onChange={(v) =>
              updateContent((x) => {
                const t = x.ads.find((y) => y.id === ad.id);
                if (t) t.ctaUrl = v;
                return x;
              })
            }
          />
        </div>
      ))}
    </Panel>
  );
}

function SettingsTab() {
  const s = useContent().settings;
  return (
    <div className="space-y-6">
      <Panel title="Store settings">
        <Field
          label="WhatsApp number (checkout)"
          value={s.whatsapp}
          onChange={(v) => updateContent((x) => ((x.settings.whatsapp = v), x))}
        />
        <Field
          label="Checkout message"
          textarea
          value={s.checkoutMessage}
          onChange={(v) => updateContent((x) => ((x.settings.checkoutMessage = v), x))}
        />
        <Field
          label="Naira per $1"
          type="number"
          value={s.ngnRate}
          onChange={(v) => updateContent((x) => ((x.settings.ngnRate = Number(v) || 0), x))}
        />
        <Field label="Sidebar tagline" value={s.tagline} onChange={(v) => updateContent((x) => ((x.settings.tagline = v), x))} />
        <Field
          label="Admin password"
          value={s.adminPassword}
          onChange={(v) => updateContent((x) => ((x.settings.adminPassword = v), x))}
        />
      </Panel>
      <Btn tone="danger" onClick={() => contentStore.set(structuredClone(defaultContent))}>
        <RotateCcw className="h-3 w-3" /> Reset all landing page content
      </Btn>
    </div>
  );
}

/* ---------- shell ---------- */

function Admin() {
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<Tab>("Dashboard");

  useEffect(() => {
    setAuthed(sessionStorage.getItem(AUTH_KEY) === "1");
  }, []);

  if (!authed) return <Login onOk={() => setAuthed(true)} />;

  return (
    <SiteShell>
      <section className="px-5 py-12 sm:px-10 lg:px-16">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <p className="wordmark text-[11px] text-accent">Studio</p>
            <h1 className="mt-3 text-3xl sm:text-4xl">
              <span className="gold-text">Admin</span>
            </h1>
          </div>
          <Btn
            onClick={() => {
              sessionStorage.removeItem(AUTH_KEY);
              setAuthed(false);
            }}
          >
            <LogOut className="h-3 w-3" /> Log out
          </Btn>
        </div>

        <div className="mt-8 flex flex-wrap gap-2 border-b border-border pb-3">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-sm px-4 py-2 wordmark text-[10px] transition-colors ${
                tab === t ? "bg-accent text-accent-foreground" : "border border-border text-muted-foreground hover:text-accent"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mt-8 max-w-4xl">
          {tab === "Dashboard" && <Dashboard />}
          {tab === "Products" && <ProductsTab />}
          {tab === "Landing Page" && <LandingTab />}
          {tab === "Ads" && <AdsTab />}
          {tab === "Settings" && <SettingsTab />}
        </div>
      </section>
    </SiteShell>
  );
}
