export const FINE = 4, NONE = 1e4;
const KEEP = "\u200B";
export const sharpness = (canvas: HTMLElement) => Math.min(2, Number(canvas.closest<HTMLElement>("[data-density]")?.dataset.density) || devicePixelRatio || 1);
let mask: HTMLCanvasElement | null = null;
const words = new Intl.Segmenter("en", { granularity: "grapheme" });

export function relief(line: HTMLElement, high: number) {
  mask ??= document.createElement("canvas");
  const ink = mask.getContext("2d", { willReadFrequently: true })!;
  const box = line.getBoundingClientRect(), range = document.createRange(), left = box.left - line.scrollLeft;
  mask.width = Math.max(1, line.scrollWidth) * FINE;
  mask.height = Math.max(1, high) * FINE;
  ink.scale(FINE, FINE);
  ink.font = getComputedStyle(line).font;
  const rise = ink.measureText("x").fontBoundingBoxAscent;
  const walk = document.createTreeWalker(line, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    if (node instanceof HTMLCanvasElement || node instanceof HTMLImageElement) {
      const at = node.getBoundingClientRect();
      if (node.width) ink.drawImage(node, at.left - left, at.top - box.top, at.width, at.height);
    } else if (node instanceof Text) {
      for (const { segment, index } of words.segment(node.data)) {
        if (segment === KEEP || !segment.trim()) continue;
        range.setStart(node, index);
        range.setEnd(node, index + segment.length);
        const at = range.getBoundingClientRect();
        ink.fillText(segment, at.left - left, at.top - box.top + rise);
      }
    }
  }
  const { data, width, height } = ink.getImageData(0, 0, mask.width, mask.height), top = new Float32Array(width).fill(NONE);
  for (let x = 0; x < width; x++) for (let y = 0; y < height; y++) if (data[(y * width + x) * 4 + 3] > 110) { top[x] = y / FINE; break; }
  return top;
}
