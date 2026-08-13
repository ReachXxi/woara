import { Link } from "@tanstack/react-router";
import { Menu, X, Instagram } from "lucide-react";
import { useState, type ReactNode } from "react";

const nav = [
  { to: "/", label: "Shop" },
  { to: "/about", label: "Atelier" },
  { to: "/admin", label: "Admin" },
];

function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`wordmark inline-flex items-baseline gap-2 text-foreground ${className}`}>
      <span className="text-lg sm:text-xl">WỌ</span>
      <span className="text-lg sm:text-xl text-accent">ÀRÁ</span>
    </Link>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background lg:pr-[264px]">
      {/* Mobile bar */}
      <header className="sticky top-0 z-40 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border bg-background/90 px-5 py-4 backdrop-blur lg:hidden">
        <Wordmark />
        <button
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 rounded-sm border border-border p-2 text-foreground"
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {open && (
        <nav className="fixed inset-x-0 top-[61px] z-40 border-b border-border bg-background px-5 py-6 lg:hidden">
          <ul className="space-y-4">
            {nav.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="wordmark text-sm text-muted-foreground"
                  activeProps={{ className: "wordmark text-sm text-foreground" }}
                  activeOptions={{ exact: n.to === "/" }}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Right sidebar (desktop) */}
      <aside className="fixed right-0 top-0 z-40 hidden h-screen w-[264px] flex-col justify-between border-l border-border bg-card px-8 py-10 lg:flex">
        <div>
          <Wordmark className="text-xl" />
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Hand-printed adire &amp; ankara palazzo, cut in small runs in Lagos.
          </p>
        </div>

        <nav>
          <ul className="space-y-5">
            {nav.map((n) => (
              <li key={n.to}>
                <Link
                  to={n.to}
                  className="wordmark hairline-link text-sm text-muted-foreground transition-colors hover:text-foreground"
                  activeProps={{ className: "wordmark hairline-link text-sm text-foreground" }}
                  activeOptions={{ exact: n.to === "/" }}
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3 text-xs text-muted-foreground">
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 hairline-link hover:text-foreground"
          >
            <Instagram className="h-3.5 w-3.5" /> @wo.ara
          </a>
          <p>© {new Date().getFullYear()} Wọ Àrá</p>
        </div>
      </aside>

      <main>{children}</main>

      <footer className="border-t border-border px-5 py-10 sm:px-10 lg:hidden">
        <Wordmark />
        <p className="mt-3 text-xs text-muted-foreground">© {new Date().getFullYear()} Wọ Àrá — Lagos</p>
      </footer>
    </div>
  );
}
