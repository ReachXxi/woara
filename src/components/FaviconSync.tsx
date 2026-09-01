import { useEffect } from "react";
import { useContent } from "@/lib/content";

/** Keeps the browser favicon in sync with the logo set in the admin. */
export function FaviconSync() {
  const logo = useContent().logo;

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (logo.mode !== "image" || !logo.image) return;

    const links = Array.from(
      document.querySelectorAll<HTMLLinkElement>("link[rel~='icon'], link[rel='apple-touch-icon']"),
    );
    links.forEach((l) => l.remove());

    const icon = document.createElement("link");
    icon.rel = "icon";
    icon.href = logo.image;
    document.head.appendChild(icon);

    const apple = document.createElement("link");
    apple.rel = "apple-touch-icon";
    apple.href = logo.image;
    document.head.appendChild(apple);
  }, [logo.mode, logo.image]);

  return null;
}
