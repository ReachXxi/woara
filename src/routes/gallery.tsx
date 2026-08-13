import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/SiteShell";
import { useContent } from "@/lib/content";
import { usePageView } from "@/lib/analytics";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Wọ Àrá" },
      { name: "description", content: "Wọ Àrá pieces in the studio, on the street and on the people who wear them." },
      { property: "og:title", content: "Gallery — Wọ Àrá" },
      { property: "og:description", content: "Wọ Àrá pieces in the studio and on the street." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Gallery,
});

function Gallery() {
  const gallery = useContent().gallery;
  usePageView("/gallery");

  return (
    <SiteShell>
      <section className="px-5 py-16 sm:px-10 lg:px-16">
        <p className="wordmark text-[11px] text-accent">Look book</p>
        <h1 className="mt-4 text-4xl sm:text-5xl">
          <span className="gold-text">{gallery.title}</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm text-muted-foreground">{gallery.blurb}</p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {gallery.items.map((g) => (
            <figure key={g.id} className="group overflow-hidden rounded-sm bg-secondary glow-ring">
              <img
                src={g.image}
                alt={g.caption}
                loading="lazy"
                className="aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <figcaption className="truncate px-4 py-3 text-xs text-muted-foreground">{g.caption}</figcaption>
            </figure>
          ))}
        </div>
        {gallery.items.length === 0 && (
          <p className="mt-12 text-sm text-muted-foreground">No images yet — add some from the admin.</p>
        )}
      </section>
    </SiteShell>
  );
}
