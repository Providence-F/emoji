const KEEP = "\u200B";
const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });

export type ExportSource =
  | {
      type: "field";
      field: HTMLDivElement;
      line: HTMLDivElement;
      behind: HTMLCanvasElement | null;
      sky: HTMLCanvasElement | null;
      hasSky: boolean;
    }
  | {
      type: "bubble";
      bubble: HTMLElement;
      said: HTMLElement;
      sky: HTMLCanvasElement | null;
    };

export type ExportFormat = "sticker" | "card";

export interface ExportResult {
  dataUrl: string;
  filename: string;
  format: ExportFormat;
}

function drawContainerContents(
  ctx: CanvasRenderingContext2D,
  container: HTMLElement,
  offsetX: number,
  offsetY: number,
  overrideColor?: string
) {
  const containerBox = container.getBoundingClientRect();
  const style = getComputedStyle(container);
  ctx.font = style.font;
  ctx.fillStyle = overrideColor ?? style.color;
  ctx.textBaseline = "alphabetic";
  const rise = ctx.measureText("x").fontBoundingBoxAscent;
  const range = document.createRange();
  const walk = document.createTreeWalker(container, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);

  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (node instanceof HTMLCanvasElement || node instanceof HTMLImageElement) {
      if (node.dataset.skyCanvas !== undefined) continue;
      const at = node.getBoundingClientRect();
      if (at.width > 0 && at.height > 0 && node.width > 0) {
        ctx.drawImage(
          node,
          at.left - containerBox.left + offsetX,
          at.top - containerBox.top + offsetY,
          at.width,
          at.height
        );
      }
    } else if (node instanceof Text) {
      if (node.parentElement?.closest("[data-emoji]")) {
        const text = node.data.replaceAll(KEEP, "");
        if (!text.trim()) continue;
        const parentBox = node.parentElement.getBoundingClientRect();
        ctx.fillText(
          text,
          parentBox.left - containerBox.left + offsetX,
          parentBox.top - containerBox.top + offsetY + rise
        );
        continue;
      }
      for (const { segment, index } of segmenter.segment(node.data)) {
        if (segment === KEEP || !segment.trim()) continue;
        range.setStart(node, index);
        range.setEnd(node, index + segment.length);
        const at = range.getBoundingClientRect();
        ctx.fillText(
          segment,
          at.left - containerBox.left + offsetX,
          at.top - containerBox.top + offsetY + rise
        );
      }
    }
  }
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function getSourceBox(source: ExportSource) {
  return source.type === "field"
    ? source.field.getBoundingClientRect()
    : source.bubble.getBoundingClientRect();
}

function trimCanvas(source: HTMLCanvasElement, pad: number): HTMLCanvasElement {
  const ctx = source.getContext("2d", { willReadFrequently: true })!;
  const { width, height } = source;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width, minY = height, maxX = -1, maxY = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 6) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) return source;
  const cropW = maxX - minX + 1;
  const cropH = maxY - minY + 1;
  const out = document.createElement("canvas");
  out.width = cropW + pad * 2;
  out.height = cropH + pad * 2;
  out.getContext("2d")!.drawImage(source, minX, minY, cropW, cropH, pad, pad, cropW, cropH);
  return out;
}

export function exportTransparentStickerPng(source: ExportSource): ExportResult {
  const hostBox = getSourceBox(source);
  const content = source.type === "field" ? source.line : source.said;
  const contentBox = content.getBoundingClientRect();
  const scale = 3;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(hostBox.width * scale));
  canvas.height = Math.max(1, Math.round(hostBox.height * scale));
  const ctx = canvas.getContext("2d")!;

  ctx.save();
  ctx.scale(scale, scale);
  drawContainerContents(
    ctx,
    content,
    contentBox.left - hostBox.left,
    contentBox.top - hostBox.top,
    source.type === "bubble" ? "#1d1d1f" : undefined
  );
  if (source.sky && source.sky.width > 0 && source.sky.height > 0) {
    ctx.drawImage(source.sky, 0, 0, hostBox.width, hostBox.height);
  }
  ctx.restore();

  const trimmed = trimCanvas(canvas, 24);
  return {
    dataUrl: trimmed.toDataURL("image/png"),
    filename: `emoji-${Date.now()}.png`,
    format: "sticker",
  };
}

export function exportCardPng(source: ExportSource): ExportResult {
  const host = source.type === "field" ? source.field : source.bubble;
  const content = source.type === "field" ? source.line : source.said;
  const hostBox = host.getBoundingClientRect();
  const contentBox = content.getBoundingClientRect();
  const hostStyle = getComputedStyle(host);
  const useBlue = source.type === "bubble" || !source.hasSky;
  const bg = useBlue ? "#0a7cff" : hostStyle.backgroundColor || "#f2f3f5";
  const radius = parseFloat(hostStyle.borderRadius) || hostBox.height / 2;

  const scale = 3;
  const pad = 12;
  const w = Math.max(1, Math.round(hostBox.width));
  const h = Math.max(1, Math.round(hostBox.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round((w + pad * 2) * scale);
  canvas.height = Math.round((h + pad * 2) * scale);
  const ctx = canvas.getContext("2d")!;

  ctx.save();
  ctx.translate(pad * scale, pad * scale);
  ctx.scale(scale, scale);
  roundRectPath(ctx, 0, 0, w, h, radius);
  ctx.clip();

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  if (source.type === "field" && source.behind && source.behind.width > 0 && source.behind.height > 0) {
    ctx.drawImage(source.behind, 0, 0, w, h);
  }

  const offsetX = contentBox.left - hostBox.left;
  const offsetY = contentBox.top - hostBox.top;

  ctx.save();
  ctx.beginPath();
  ctx.rect(offsetX, 0, contentBox.width, h);
  ctx.clip();
  drawContainerContents(ctx, content, offsetX, offsetY, useBlue ? "#ffffff" : undefined);
  ctx.restore();

  if (source.sky && source.sky.width > 0 && source.sky.height > 0) {
    ctx.drawImage(source.sky, 0, 0, w, h);
  }
  ctx.restore();

  return {
    dataUrl: canvas.toDataURL("image/png"),
    filename: `emoji-card-${Date.now()}.png`,
    format: "card",
  };
}
