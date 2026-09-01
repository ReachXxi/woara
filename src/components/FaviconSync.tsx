import { useEffect } from "react";
import { useContent } from "@/lib/content";

function setFavicon(href: string) {
  const links = Array.from(
    document.querySelectorAll<HTMLLinkElement>("link[rel~='icon'], link[rel='apple-touch-icon']"),
  );
  links.forEach((l) => l.remove());

  const icon = document.createElement("link");
  icon.rel = "icon";
  icon.href = href;
  document.head.appendChild(icon);

  const apple = document.createElement("link");
  apple.rel = "apple-touch-icon";
  apple.href = href;
  document.head.appendChild(apple);
}

/** Keeps the browser favicon in sync with the logo set in the admin. */
export function FaviconSync() {
  const logo = useContent().logo;

  useEffect(() => {
    if (typeof document === "undefined") return;

    if (logo.mode === "image" && logo.image) {
      setFavicon(logo.image);
      return;
    }

    // Text logo — draw the initials on a small canvas using the live theme colours.
    const initial = (logo.primary || "W").trim().charAt(0).toUpperCase();
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const bg = styles.getPropertyValue("--background").trim();
    const accent = styles.getPropertyValue("--accent").trim();

    ctx.fillStyle = bg ? `hsl(${bg})` : "#0b1020";
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = accent ? `hsl(${accent})` : "#d4af37";
    ctx.font = "bold 40px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initial, 32, 36);

    setFavicon(canvas.toDataURL("image/png"));
  }, [logo.mode, logo.image, logo.primary]);

  return null;
}
