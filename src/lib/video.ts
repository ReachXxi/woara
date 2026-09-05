export type ResolvedVideo = {
  /** "iframe" = platform player, "file" = direct video file, "none" = nothing usable. */
  kind: "iframe" | "file" | "none";
  src: string;
  /** Vertical players (reels, shorts, tiktok) look best in a 9:16 frame. */
  portrait: boolean;
  provider: string;
  /** True when the video starts playing on its own, with no post card or play button. */
  instant: boolean;
};

const clean = (raw: string) => raw.trim().replace(/^@/, "");

function id(url: string, re: RegExp) {
  const m = url.match(re);
  return m?.[1] ?? "";
}

/**
 * Turns almost any pasted video link into something we can actually render:
 * YouTube, Vimeo, Instagram, TikTok, X/Twitter, Facebook, Dailymotion,
 * Streamable, Loom, Wistia, Twitch, Google Drive, or a direct file.
 */
export function resolveVideo(raw: string, opts: { autoplay?: boolean; loop?: boolean; muted?: boolean } = {}): ResolvedVideo {
  const url = clean(raw ?? "");
  if (!url) return { kind: "none", src: "", portrait: false, instant: INSTANT, provider: "" };

  const autoplay = opts.autoplay !== false;
  const muted = opts.muted ?? false;
  const loop = opts.loop ?? false;
  const flag = (on: boolean) => (on ? "1" : "0");

  // Already an embed/player URL — trust it.
  if (/\/(embed|player|plugins\/video\.php|embed\/v2)\//.test(url) && /^https?:\/\//.test(url)) {
    return { kind: "iframe", src: url, portrait: /tiktok|reel|shorts/.test(url), instant: INSTANT, provider: "embed" };
  }

  // Direct file or stream
  if (/\.(mp4|webm|ogg|ogv|mov|m4v)(\?|#|$)/i.test(url) || url.startsWith("data:video") || url.startsWith("blob:")) {
    return { kind: "file", src: url, portrait: false, instant: INSTANT, provider: "file" };
  }

  const yt = id(url, /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/))([\w-]{6,})/);
  if (yt) {
    const q = `autoplay=${flag(autoplay)}&mute=${flag(muted || loop)}&rel=0&playsinline=1${loop ? `&loop=1&playlist=${yt}` : ""}`;
    return { kind: "iframe", src: `https://www.youtube.com/embed/${yt}?${q}`, portrait: /shorts\//.test(url), provider: "youtube" };
  }

  const vm = id(url, /vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) {
    const q = `autoplay=${flag(autoplay)}&muted=${flag(muted || loop)}${loop ? "&loop=1&background=1" : ""}`;
    return { kind: "iframe", src: `https://player.vimeo.com/video/${vm}?${q}`, portrait: false, provider: "vimeo" };
  }

  const ig = id(url, /instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]+)/);
  if (ig) {
    return { kind: "iframe", src: `https://www.instagram.com/p/${ig}/embed/captioned/`, portrait: true, provider: "instagram" };
  }

  const tt = id(url, /tiktok\.com\/(?:.*\/video\/|v\/|embed\/v2\/)(\d+)/);
  if (tt) return { kind: "iframe", src: `https://www.tiktok.com/embed/v2/${tt}`, portrait: true, provider: "tiktok" };

  const tw = id(url, /(?:twitter|x)\.com\/[^/]+\/status(?:es)?\/(\d+)/);
  if (tw) {
    return {
      kind: "iframe",
      src: `https://platform.twitter.com/embed/Tweet.html?id=${tw}&theme=dark&hideCard=false&hideThread=true`,
      portrait: true,
      provider: "x",
    };
  }

  if (/facebook\.com|fb\.watch/.test(url)) {
    return {
      kind: "iframe",
      src: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&autoplay=${flag(autoplay)}&show_text=false`,
      portrait: /reel/.test(url),
      provider: "facebook",
    };
  }

  const dm = id(url, /(?:dailymotion\.com\/video\/|dai\.ly\/)([\w]+)/);
  if (dm) {
    return { kind: "iframe", src: `https://www.dailymotion.com/embed/video/${dm}?autoplay=${flag(autoplay)}`, portrait: false, provider: "dailymotion" };
  }

  const st = id(url, /streamable\.com\/(?:e\/)?([\w]+)/);
  if (st) return { kind: "iframe", src: `https://streamable.com/e/${st}?autoplay=${flag(autoplay)}`, portrait: false, provider: "streamable" };

  const lo = id(url, /loom\.com\/(?:share|embed)\/([\w]+)/);
  if (lo) return { kind: "iframe", src: `https://www.loom.com/embed/${lo}`, portrait: false, provider: "loom" };

  const wi = id(url, /(?:wistia\.com|wi\.st)\/(?:medias|embed\/medias)\/([\w]+)/);
  if (wi) return { kind: "iframe", src: `https://fast.wistia.net/embed/iframe/${wi}`, portrait: false, provider: "wistia" };

  const tv = id(url, /twitch\.tv\/videos\/(\d+)/);
  if (tv) {
    const host = typeof window === "undefined" ? "localhost" : window.location.hostname;
    return { kind: "iframe", src: `https://player.twitch.tv/?video=${tv}&parent=${host}&autoplay=${autoplay}`, portrait: false, provider: "twitch" };
  }

  const gd = id(url, /drive\.google\.com\/file\/d\/([\w-]+)/);
  if (gd) return { kind: "iframe", src: `https://drive.google.com/file/d/${gd}/preview`, portrait: false, provider: "drive" };

  // Unknown http link — try it as a file, the player will show controls or fail gracefully.
  if (/^https?:\/\//.test(url)) return { kind: "file", src: url, portrait: false, instant: INSTANT, provider: "link" };

  return { kind: "none", src: "", portrait: false, instant: INSTANT, provider: "" };
}
