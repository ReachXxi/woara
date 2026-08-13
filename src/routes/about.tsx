import { createFileRoute } from "@tanstack/react-router";
import { SiteShell } from "@/components/SiteShell";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Atelier — Wọ Àrá" },
      {
        name: "description",
        content: "How Wọ Àrá cuts small runs of hand-printed adire and ankara palazzo in Lagos.",
      },
      { property: "og:title", content: "Atelier — Wọ Àrá" },
      {
        property: "og:description",
        content: "How Wọ Àrá cuts small runs of hand-printed adire and ankara palazzo in Lagos.",
      },
    ],
  }),
  component: About,
});

function About() {
  return (
    <SiteShell>
      <section className="px-5 py-16 sm:px-10 lg:px-16 lg:py-24">
        <p className="wordmark text-[11px] text-accent">The Atelier</p>
        <h1 className="mt-5 max-w-2xl text-4xl leading-tight sm:text-6xl">
          Wọ Àrá means to wear wonder.
        </h1>
        <div className="mt-10 grid max-w-3xl gap-8 text-sm leading-relaxed text-muted-foreground sm:grid-cols-2">
          <p>
            We work with dyers and printers across Abeokuta and Lagos, buying cloth in short lengths and
            cutting what the cloth allows. That means runs of four, six, sometimes one.
          </p>
          <p>
            Every palazzo is drafted for movement — a full leg, a soft waist, pockets deep enough to be
            useful. Nothing is lined, nothing is stiff, nothing is made twice the same.
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
