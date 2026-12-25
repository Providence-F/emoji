import { createEmojiInput, type EmojiInputState } from "@/app/scenes/emoji/emoji-input";
import {
  exportCardPng,
  exportTransparentStickerPng,
  type ExportFormat,
  type ExportResult,
  type ExportSource,
} from "@/app/scenes/emoji/export-sticker";
import css from "./App.module.css";

const SUN_ICON = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
const MOON_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
const SHARE_ICON = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>`;
const TRASH_ICON = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>`;
const CLOSE_ICON = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`;

const root = document.getElementById("root")!;
let dark = false;
let state: EmojiInputState = { hasContent: true, hasBubbles: false, sky: "" };
let currentSource: ExportSource | null = null;
let currentResult: ExportResult | null = null;

const page = document.createElement("div");
page.className = css.page;

const chrome = document.createElement("div");
chrome.className = css.chrome;

const exportBtn = document.createElement("button");
exportBtn.type = "button";
exportBtn.className = css.iconBtn;
exportBtn.setAttribute("aria-label", "导出");
exportBtn.title = "导出";
exportBtn.innerHTML = SHARE_ICON;

const clearBtn = document.createElement("button");
clearBtn.type = "button";
clearBtn.className = css.iconBtn;
clearBtn.setAttribute("aria-label", "清空");
clearBtn.title = "清空";
clearBtn.innerHTML = TRASH_ICON;
clearBtn.hidden = true;

const themeBtn = document.createElement("button");
themeBtn.type = "button";
themeBtn.className = css.iconBtn;
themeBtn.setAttribute("aria-label", "深色模式");
themeBtn.title = "深色模式";
themeBtn.innerHTML = MOON_ICON;

chrome.append(exportBtn, clearBtn, themeBtn);

const stage = document.createElement("main");
stage.className = css.stage;

// Export Sheet
const overlay = document.createElement("div");
overlay.className = css.overlay;
overlay.hidden = true;

const sheet = document.createElement("div");
sheet.className = css.sheet;
sheet.setAttribute("role", "dialog");
sheet.setAttribute("aria-modal", "true");
sheet.setAttribute("aria-label", "导出");
sheet.addEventListener("click", e => e.stopPropagation());

const sheetTop = document.createElement("div");
sheetTop.className = css.sheetTop;

const segmented = document.createElement("div");
segmented.className = css.segmented;
segmented.setAttribute("role", "tablist");

const tabSticker = document.createElement("button");
tabSticker.type = "button";
tabSticker.className = css.segBtn;
tabSticker.setAttribute("role", "tab");
tabSticker.textContent = "贴纸";

const tabCard = document.createElement("button");
tabCard.type = "button";
tabCard.className = css.segBtn;
tabCard.setAttribute("role", "tab");
tabCard.textContent = "卡片";

segmented.append(tabSticker, tabCard);

const closeBtn = document.createElement("button");
closeBtn.type = "button";
closeBtn.className = css.closeBtn;
closeBtn.setAttribute("aria-label", "关闭");
closeBtn.innerHTML = CLOSE_ICON;

sheetTop.append(segmented, closeBtn);

const previewFrame = document.createElement("div");
previewFrame.className = css.previewFrame;
const previewImg = document.createElement("img");
previewImg.className = css.previewImg;
previewImg.alt = "";
previewFrame.append(previewImg);

const sheetFooter = document.createElement("div");
sheetFooter.className = css.sheetFooter;
const touchHint = document.createElement("span");
touchHint.className = css.touchHint;
touchHint.textContent = "长按图片保存";
const saveBtn = document.createElement("button");
saveBtn.type = "button";
saveBtn.className = css.saveBtn;
saveBtn.textContent = "保存";
sheetFooter.append(touchHint, saveBtn);

sheet.append(sheetTop, previewFrame, sheetFooter);
overlay.append(sheet);

function renderFormat(format: ExportFormat) {
  if (!currentSource) return;
  const isSticker = format === "sticker";
  tabSticker.toggleAttribute("data-active", isSticker);
  tabSticker.setAttribute("aria-selected", String(isSticker));
  tabCard.toggleAttribute("data-active", !isSticker);
  tabCard.setAttribute("aria-selected", String(!isSticker));
  previewFrame.classList.toggle(css.checker, isSticker);
  currentResult = isSticker ? exportTransparentStickerPng(currentSource) : exportCardPng(currentSource);
  previewImg.src = currentResult.dataUrl;
}

function openSheet(source: ExportSource, initialFormat: ExportFormat) {
  currentSource = source;
  renderFormat(initialFormat);
  overlay.hidden = false;
}

function closeSheet() {
  overlay.hidden = true;
  currentSource = null;
  currentResult = null;
}

function openFromBubble(bubble: HTMLElement) {
  const said = bubble.querySelector<HTMLElement>("[data-said]");
  if (!said) return;
  const sky = bubble.querySelector<HTMLCanvasElement>("[data-sky-canvas]");
  openSheet({ type: "bubble", bubble, said, sky }, "card");
}

const input = createEmojiInput({
  start: "🎅🎁🦌🦌🦌❄️",
  autoFocus: true,
  dark,
  onStateChange(next) {
    state = next;
    exportBtn.disabled = !next.hasContent && !next.hasBubbles;
    clearBtn.hidden = !next.hasBubbles;
  },
  onBubbleSelect: openFromBubble,
});

stage.append(input.element);
page.append(chrome, stage, overlay);
root.replaceChildren(page);

exportBtn.addEventListener("click", () => {
  input.flushGather();
  const els = input.getElements();
  if (state.hasContent) {
    openSheet({ type: "field", field: els.field, line: els.line, behind: els.behind, sky: els.sky, hasSky: Boolean(state.sky) }, "sticker");
  } else if (els.latestBubble) {
    openFromBubble(els.latestBubble);
  }
});

clearBtn.addEventListener("click", () => input.clearAll());

themeBtn.addEventListener("click", () => {
  dark = !dark;
  page.toggleAttribute("data-dark", dark);
  input.setDark(dark);
  themeBtn.innerHTML = dark ? SUN_ICON : MOON_ICON;
  const label = dark ? "浅色模式" : "深色模式";
  themeBtn.setAttribute("aria-label", label);
  themeBtn.title = label;
});

tabSticker.addEventListener("click", () => renderFormat("sticker"));
tabCard.addEventListener("click", () => renderFormat("card"));
closeBtn.addEventListener("click", closeSheet);
overlay.addEventListener("click", closeSheet);
saveBtn.addEventListener("click", () => {
  if (!currentResult) return;
  const a = document.createElement("a");
  a.href = currentResult.dataUrl;
  a.download = currentResult.filename;
  a.click();
});
window.addEventListener("keydown", e => {
  if (e.key === "Escape" && !overlay.hidden) closeSheet();
});
