import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

export function Modal({
  open,
  onClose,
  children,
  wide,
  label,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
  label?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={label ?? "Dialog"}
      className="fixed inset-0 z-[70] grid place-items-center bg-background/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${wide ? "max-w-3xl" : "max-w-md"} animate-fade-up rounded-sm border border-accent/30 bg-card p-6 glow-ring`}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 rounded-sm border border-border p-1.5 text-muted-foreground hover:text-accent"
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

function embedUrl(url: string) {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}?autoplay=1&rel=0`;
  const vm = url.match(/vimeo\.com\/(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1`;
  return "";
}

export function VideoModal({ open, onClose, url, title }: { open: boolean; onClose: () => void; url: string; title: string }) {
  const embed = embedUrl(url);
  return (
    <Modal open={open} onClose={onClose} wide label={title}>
      <p className="wordmark text-[10px] text-accent">Preview</p>
      <h3 className="mt-2 truncate text-xl">{title}</h3>
      <div className="mt-4 aspect-video w-full overflow-hidden rounded-sm bg-secondary">
        {embed ? (
          <iframe
            src={embed}
            title={title}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            className="h-full w-full"
          />
        ) : url ? (
          <video src={url} controls autoPlay playsInline className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-xs text-muted-foreground">No video added yet.</div>
        )}
      </div>
    </Modal>
  );
}
