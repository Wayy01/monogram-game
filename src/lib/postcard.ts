"use client";

/**
 * Postcards: a 1080×1350 PNG of a solved puzzle, laid out like a manga cover
 * (the illustration, your inked picture, name and stats), drawn on a canvas
 * from the SVGs already on screen, in the player's current Studio look.
 */

export interface PostcardOptions {
  kicker: string;
  title: string;
  subtitle?: string;
  stats: string;
  /** The big picture: every <svg> layer of it, bottom to top (illustration + accessory, or the inked puzzle). */
  art: SVGSVGElement[];
  /** Optional small inset (the solved puzzle next to a familiar). */
  inset?: SVGSVGElement | null;
  /** Stars or a seal glyph for the corner stamp. */
  stamp?: { big: string; small: string };
}

const W = 1080;
const H = 1350;

function themeColor(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim() || fallback;
}

function fontFamily(name: "dela" | "yuji" | "zen", fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(`--font-${name}`).trim() || fallback;
}

/** Inlines the theme colours (SVGs use CSS variables) and loads the SVG as an image. */
function svgImage(svg: SVGSVGElement): Promise<HTMLImageElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", "800");
  clone.setAttribute("height", String(Math.round((800 * (svg.viewBox.baseVal?.height || 1)) / (svg.viewBox.baseVal?.width || 1))));
  clone.removeAttribute("class");
  const xml = new XMLSerializer()
    .serializeToString(clone)
    .replace(/var\(--color-([a-z0-9-]+)(?:,\s*([^)]+))?\)/g, (_, name: string, fb?: string) => themeColor(name, fb?.trim() ?? "#000"));
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("could not draw the picture"));
    };
    img.src = url;
  });
}

function contain(img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const ratio = Math.min(w / img.width, h / img.height);
  const dw = img.width * ratio;
  const dh = img.height * ratio;
  return [x + (w - dw) / 2, y + (h - dh) / 2, dw, dh] as const;
}

export async function makePostcard(o: PostcardOptions): Promise<Blob> {
  await document.fonts.ready;
  const paper = themeColor("paper", "#f7f3ea");
  const ink = themeColor("ink", "#161412");
  const red = themeColor("red", "#d23a2f");
  const display = fontFamily("dela", "sans-serif");
  const brush = fontFamily("yuji", "serif");
  const sans = fontFamily("zen", "sans-serif");

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Paper, a hard offset shadow and an inked frame.
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = ink;
  ctx.fillRect(64, 64, W - 104, H - 104);
  ctx.fillStyle = paper;
  ctx.fillRect(44, 44, W - 104, H - 104);
  ctx.lineWidth = 8;
  ctx.strokeStyle = ink;
  ctx.strokeRect(44, 44, W - 104, H - 104);

  // Title band.
  ctx.fillStyle = ink;
  ctx.fillRect(44, 44, W - 104, 110);
  ctx.fillStyle = red;
  ctx.font = `30px ${display}`;
  ctx.textBaseline = "middle";
  ctx.fillText(o.kicker.toUpperCase(), 84, 100);
  ctx.fillStyle = paper;
  ctx.textAlign = "right";
  ctx.font = `26px ${display}`;
  ctx.fillText("GLIMMERGRID", W - 100, 100);
  ctx.textAlign = "left";

  // The art panel with manga focus lines.
  const px = 110;
  const py = 200;
  const pw = W - 220;
  const ph = 700;
  ctx.save();
  ctx.beginPath();
  ctx.rect(px, py, pw, ph);
  ctx.clip();
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.14;
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    ctx.lineWidth = 2 + (i % 3) * 2;
    ctx.beginPath();
    ctx.moveTo(px + pw / 2 + Math.cos(a) * 300, py + ph / 2 + Math.sin(a) * 280);
    ctx.lineTo(px + pw / 2 + Math.cos(a) * 700, py + ph / 2 + Math.sin(a) * 700);
    ctx.stroke();
  }
  ctx.restore();
  ctx.lineWidth = 6;
  ctx.strokeRect(px, py, pw, ph);

  for (const layer of o.art) {
    const img = await svgImage(layer);
    ctx.drawImage(img, ...contain(img, px + 40, py + 30, pw - 80, ph - 60));
  }

  if (o.inset) {
    const img = await svgImage(o.inset);
    const s = 200;
    ctx.fillStyle = ink;
    ctx.fillRect(px + 28, py + ph - s - 20, s, s);
    ctx.fillStyle = paper;
    ctx.fillRect(px + 20, py + ph - s - 28, s, s);
    ctx.drawImage(img, ...contain(img, px + 30, py + ph - s - 18, s - 20, s - 20));
    ctx.lineWidth = 5;
    ctx.strokeRect(px + 20, py + ph - s - 28, s, s);
  }

  if (o.stamp) {
    ctx.save();
    ctx.translate(px + pw - 110, py + 110);
    ctx.rotate(-0.14);
    ctx.strokeStyle = red;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = red;
    ctx.textAlign = "center";
    ctx.font = `60px ${display}`;
    ctx.fillText(o.stamp.big, 0, -8);
    ctx.font = `18px ${display}`;
    ctx.fillText(o.stamp.small, 0, 40);
    ctx.restore();
  }

  // Name, subtitle, stats.
  ctx.textAlign = "center";
  ctx.fillStyle = ink;
  ctx.font = `96px ${brush}`;
  ctx.fillText(o.title, W / 2, 1000, W - 200);
  if (o.subtitle) {
    ctx.fillStyle = themeColor("ink-3", "#57524a");
    ctx.font = `bold 34px ${sans}`;
    ctx.fillText(o.subtitle, W / 2, 1075, W - 200);
  }
  ctx.fillStyle = ink;
  ctx.font = `34px ${display}`;
  ctx.fillText(o.stats, W / 2, 1150, W - 200);
  ctx.fillStyle = themeColor("ink-3", "#57524a");
  ctx.font = `30px ${brush}`;
  ctx.fillText("— an ink nonogram tale", W / 2, 1222);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("canvas is empty"))), "image/png"));
}

/** Shares the postcard where the browser can (phones), otherwise downloads it. */
export async function sharePostcard(blob: Blob, filename: string, title: string): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], filename, { type: "image/png" });
  if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title });
      return "shared";
    } catch (error) {
      if ((error as DOMException)?.name === "AbortError") return "cancelled";
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return "downloaded";
}
