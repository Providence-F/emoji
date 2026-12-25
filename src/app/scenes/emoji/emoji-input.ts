import { SNAP_CURVE } from "@/registry/motion";
import { createPicker } from "./picker";
import { isFirework, isRain, isSun } from "./builds";
import { skies } from "./sky";
import { isSnow } from "./sleigh";
import { snowfall } from "./snow";
import { becomes, joins, kindOf, TURNED, turns, type Look } from "./stories";
import css from "./scene.module.css";

const REST = 420, KEEP = "\u200B";
const SLIDE = 560, LEAVE = 150, SWAP = 150;
const TEXT = 32, DOWN = 18, PAD = [18, 6];

interface Item { members: string[]; node: Node; start: number; end: number; box: DOMRect }

export interface EmojiInputState {
  hasContent: boolean;
  hasBubbles: boolean;
  sky: string;
}

export interface EmojiInputInstance {
  element: HTMLDivElement;
  setDark: (dark: boolean) => void;
  clearAll: () => void;
  flushGather: () => void;
  getElements: () => {
    field: HTMLDivElement;
    line: HTMLDivElement;
    behind: HTMLCanvasElement;
    sky: HTMLCanvasElement;
    chat: HTMLDivElement;
    latestBubble: HTMLElement | null;
  };
  destroy: () => void;
}

const drawn = new Map<string, HTMLCanvasElement>();
function paint(drawing: string, wide = 1, tall = 1) {
  const canvas = document.createElement("canvas"), pen = canvas.getContext("2d")!, before = drawn.get(drawing);
  canvas.height = 240; canvas.width = Math.round(240 * wide); canvas.className = css.picture;
  canvas.style.width = `${wide * tall}em`; if (tall > 1) canvas.classList.add(css.long);
  if (before) { pen.drawImage(before, 0, 0); return canvas; }
  const image = new Image();
  image.onload = () => { pen.drawImage(image, 0, 0, canvas.width, canvas.height); drawn.set(drawing, canvas); canvas.dispatchEvent(new Event("drawn", { bubbles: true })); };
  image.src = `data:image/svg+xml,${encodeURIComponent(drawing)}`;
  return canvas;
}

function show(node: HTMLElement, { emoji, picture, drawing, wide, tall }: Look) {
  if (drawing) { node.replaceChildren(paint(drawing, wide, tall)); node.setAttribute("role", "img"); node.setAttribute("aria-label", emoji); return; }
  if (!picture) { node.textContent = emoji; return; }
  const image = new Image(); image.src = picture; image.alt = emoji; image.className = css.picture; image.draggable = false; node.replaceChildren(image);
}

const isTouchDevice = () =>
  matchMedia("(pointer: coarse)").matches ||
  (navigator.maxTouchPoints > 0 && matchMedia("(hover: none)").matches);

function picture(members: string[], look: Look) {
  const slot = document.createElement("span"), word = document.createElement("span");
  slot.className = css.one; slot.contentEditable = "false"; slot.dataset.emoji = members.join(" "); slot.dataset.count = String(members.length);
  show(word, look); slot.append(word); return [slot, word];
}

export function createEmojiInput(options: {
  start?: string;
  autoFocus?: boolean;
  dark?: boolean;
  onStateChange?: (state: EmojiInputState) => void;
  onBubbleSelect?: (bubble: HTMLElement) => void;
} = {}): EmojiInputInstance {
  const { start = "", autoFocus = false, dark = false, onStateChange, onBubbleSelect } = options;
  const touchMode = isTouchDevice();

  const box = document.createElement("div");
  box.className = css.box;
  if (dark) box.dataset.dark = "";

  const chat = document.createElement("div");
  chat.className = css.chat;
  chat.setAttribute("role", "log");
  chat.setAttribute("aria-label", "Messages");
  chat.addEventListener("click", event => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-bubble]");
    if (target) onBubbleSelect?.(target);
  });

  const field = document.createElement("div");
  field.className = css.field;

  const behind = document.createElement("canvas");
  behind.className = css.sky;
  behind.setAttribute("aria-hidden", "true");

  const line = document.createElement("div");
  line.className = css.line;
  // On touch devices, start with contentEditable disabled so the OS keyboard never pops up uninvited
  line.contentEditable = touchMode ? "false" : "true";
  line.setAttribute("role", "textbox");
  line.setAttribute("aria-label", "Message");
  line.setAttribute("data-empty", "");
  line.spellcheck = false;

  const sky = document.createElement("canvas");
  sky.className = css.sky;
  sky.setAttribute("aria-hidden", "true");

  field.append(behind, line, sky);

  const sendBtn = document.createElement("button");
  sendBtn.type = "button";
  sendBtn.className = css.send;
  sendBtn.setAttribute("aria-label", "Send");
  sendBtn.disabled = true;
  sendBtn.innerHTML = `<svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 22V6.5M7.5 12.5 14 6l6.5 6.5"/><path d="M14 22V6.5M7.5 12.5 14 6l6.5 6.5" style="transform:translateY(30px)"/></svg>`;
  const arrow = sendBtn.firstElementChild as SVGSVGElement;

  const words = new Intl.Segmenter("en", { granularity: "grapheme" });
  let timer = 0, snowing = 0, stop: (() => void) | null = null, measureRaf = 0;

  const setKeyboardActive = (active: boolean) => {
    if (!touchMode) return;
    if (active) {
      line.contentEditable = "true";
      line.removeAttribute("inputmode");
      line.focus({ preventScroll: true });
      const sel = getSelection();
      if (sel) {
        sel.selectAllChildren(line);
        sel.collapseToEnd();
      }
    } else {
      line.blur();
      line.contentEditable = "false";
      line.setAttribute("inputmode", "none");
    }
  };

  const insertEmojiDirect = (emoji: string) => {
    const tail = line.lastChild;
    if (tail instanceof Text) tail.appendData(emoji);
    else line.append(document.createTextNode(emoji));
    typed();
    line.scrollLeft = line.scrollWidth;
  };

  const insertEmoji = (emoji: string) => {
    if (touchMode && line.contentEditable !== "true") {
      insertEmojiDirect(emoji);
      return;
    }
    const at = getSelection();
    line.focus({ preventScroll: true });
    if (!at?.focusNode || !line.contains(at.focusNode)) {
      at?.selectAllChildren(line);
      at?.collapseToEnd();
    }
    document.execCommand("insertText", false, emoji);
  };

  const deleteLast = () => {
    stop?.();
    while (line.lastChild) {
      const last = line.lastChild;
      if (last instanceof Text) {
        const cleaned = last.data.replaceAll(KEEP, "");
        if (!cleaned) {
          last.remove();
          continue;
        }
        const segs = [...words.segment(last.data)];
        while (segs.length && segs[segs.length - 1].segment === KEEP) segs.pop();
        if (segs.length) {
          last.data = segs.slice(0, -1).map(s => s.segment).join("");
          if (!last.data.replaceAll(KEEP, "")) last.remove();
          break;
        }
        last.remove();
      } else {
        last.remove();
        break;
      }
    }
    typed();
    line.scrollLeft = line.scrollWidth;
  };

  const picker = createPicker({
    id: "emoji-picker-panel",
    touchMode,
    onToggle(next) {
      if (touchMode) {
        if (next) {
          // Switching from system keyboard to Emoji Picker
          setKeyboardActive(false);
          picker.setOpen(true);
        } else {
          // Clicking the keyboard icon while picker is open: summon system keyboard on demand
          picker.setOpen(false);
          setKeyboardActive(true);
        }
      } else {
        picker.setOpen(next);
      }
    },
    onPick: insertEmoji,
    onBackspace: deleteLast,
  });

  field.addEventListener("pointerdown", event => {
    if (touchMode) {
      // On mobile: tapping the input opens/keeps the built-in Emoji Picker instead of surprising with OS keyboard
      if (line.contentEditable !== "true") {
        event.preventDefault();
        if (!picker.isOpen()) picker.setOpen(true);
      }
      return;
    }
    if (!line.contains(event.target as Node)) {
      event.preventDefault();
      line.focus();
      getSelection()?.selectAllChildren(line);
      getSelection()?.collapseToEnd();
    }
  });

  // On mobile, if user dismisses the OS keyboard (blur), keep switching back to picker clean
  if (touchMode) {
    line.addEventListener("blur", () => {
      if (!picker.isOpen()) {
        line.contentEditable = "false";
        line.setAttribute("inputmode", "none");
      }
    });
  }

  box.append(chat, field, sendBtn, picker.button, picker.panel);

  const snow = snowfall(sky, line);
  const air = skies(behind, line);
  const sent = new Map<Element, () => void>();

  const prewarm = () => paint(becomes([TURNED]).drawing!);
  const ric = (globalThis as typeof globalThis & { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
  if (ric) ric(prewarm);
  else setTimeout(prewarm, 0);

  let lastState: EmojiInputState = { hasContent: false, hasBubbles: false, sky: "" };
  const report = () => {
    const hasContent = Boolean(line.querySelector("[data-emoji]") || line.textContent!.replaceAll(KEEP, "").trim());
    const hasBubbles = Boolean(chat.children.length);
    const currentSky = field.dataset.sky ?? "";
    picker.setCanDelete(hasContent);
    if (hasContent !== lastState.hasContent || hasBubbles !== lastState.hasBubbles || currentSky !== lastState.sky) {
      lastState = { hasContent, hasBubbles, sky: currentSky };
      onStateChange?.(lastState);
    }
  };

  const scheduleMeasure = () => {
    if (measureRaf || stop) return;
    measureRaf = requestAnimationFrame(() => {
      measureRaf = 0;
      if (!stop) { snow.measure(); air.measure(); }
    });
  };

  const empty = () => {
    const none = !line.querySelector("[data-emoji]") && !line.textContent!.replaceAll(KEEP, "");
    line.toggleAttribute("data-empty", none);
    sendBtn.disabled = none || (!line.querySelector("[data-emoji]") && !line.textContent!.replaceAll(KEEP, "").trim());
    report();
  };

  const weather = (typing = false) => {
    const all = read().flatMap(item => item?.members ?? []), many = (which: (emoji: string) => boolean) => all.filter(which).length;
    const rain = many(isRain), sun = many(isSun), fire = many(isFirework);
    const flakes = sun ? 0 : Math.min(many(isSnow), typing ? snowing : Infinity);
    snowing = flakes;
    const look = fire ? "night" : flakes ? "snow" : rain && sun ? "rainbow" : rain ? "rain" : sun ? "sun" : "";
    if (look) field.dataset.sky = look; else delete field.dataset.sky;
    snow.set(flakes); air.set({ rain, sun, fire });
    if (!stop) scheduleMeasure();
    report();
  };

  function read() {
    const items: (Item | null)[] = [], range = document.createRange();
    for (const node of line.childNodes) {
      if (node instanceof HTMLElement && node.dataset.emoji) {
        const at = [...line.childNodes].indexOf(node);
        items.push({ members: node.dataset.emoji.split(" "), node: line, start: at, end: at + 1, box: node.getBoundingClientRect() });
      } else if (node instanceof Text) {
        for (const { segment, index } of words.segment(node.data)) {
          if (segment === KEEP) continue;
          if (!joins(segment)) { items.push(null); continue; }
          range.setStart(node, index); range.setEnd(node, index + segment.length);
          items.push({ members: [segment], node, start: index, end: index + segment.length, box: range.getBoundingClientRect() });
        }
      }
    }
    return items;
  }

  function gather(still = false) {
    if (stop) return rest();
    const ends: (() => void)[] = []; let last: Animation | null = null;
    for (;;) {
      let run: Item[] = [];
      for (const item of [...read(), null]) {
        if (item && (!run.length || kindOf(run[0].members[0]) === kindOf(item.members[0]))) { run.push(item); continue; }
        if (run.length > 1) break;
        run = item ? [item] : [];
      }
      if (run.length < 2) break;
      last = join(run, ends, still) ?? last;
    }
    if (!last) { weather(); return; }
    stop = () => { stop = null; ends.forEach(end => end()); weather(); follow(); };
    last.onfinish = () => stop?.();
    weather();
  }

  const behindCaret = () => { const at = getSelection(); if (!at?.focusNode || !line.contains(at.focusNode)) return null; const range = document.createRange(); range.selectNodeContents(line); range.setStart(at.focusNode, at.focusOffset); return range.toString().length; };
  const caretBefore = (left: number) => { const walk = document.createTreeWalker(line, NodeFilter.SHOW_TEXT), texts: Text[] = []; while (walk.nextNode()) texts.push(walk.currentNode as Text); for (const node of texts.reverse()) { if (left <= node.length && node.parentNode === line) { getSelection()!.collapse(node, node.length - left); return; } left -= node.length; } };

  function join(run: Item[], ends: (() => void)[], still: boolean): Animation | null {
    const first = run[0], last = run[run.length - 1], members = run.flatMap(item => item.members), next = becomes(members), from = last.box.right - first.box.left;
    const size = parseFloat(getComputedStyle(line).fontSize) * (next.tall ?? 1); let nth = 0;
    const old = run.map(item => { const left = item.box.left - first.box.left, place = next.places?.[nth] ?? (next.places ? left / size : 0); nth += item.members.length; return { look: becomes(item.members), left, to: item.members.length > 1 ? 0 : place * size }; });
    const spread = Boolean(next.places) && (next.wide ?? 1) !== 1, stays = Boolean(old[0].look.places && old[0].look.seat === next.seat && old[0].look.places.every((place, i) => place === next.places?.[i]));

    const range = document.createRange(), caret = getSelection(); range.setStart(first.node, first.start); range.setEnd(last.node, last.end);
    const side = caret?.focusNode && line.contains(caret.focusNode) ? range.comparePoint(caret.focusNode, caret.focusOffset) : -1, left = side > 0 ? behindCaret() : null;
    range.deleteContents();
    const [slot, word] = picture(members, next);
    range.insertNode(document.createTextNode(KEEP)); range.insertNode(slot);
    const held = document.activeElement;
    line.normalize();
    if (!touchMode || line.contentEditable === "true") {
      if (left !== null) caretBefore(left); else if (side === 0 && slot.nextSibling) caret!.collapse(slot.nextSibling, 1);
      if (held instanceof HTMLElement && held !== document.activeElement && held !== document.body) held.focus({ preventScroll: true });
    }
    if (still || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

    snow.shed(first.box.left - line.getBoundingClientRect().left + line.scrollLeft);
    const gone = { opacity: 0, filter: "blur(4px)" }, there = { opacity: 1, filter: "blur(0)" }, fill = "both" as const;
    const leaving = old.map(({ look, left, to }, i) => {
      const one = document.createElement("span"); one.className = css.old; show(one, look); one.style.left = `${left}px`; one.style.zIndex = String(old.length - i); slot.append(one);
      if (spread) {
        if (!i && stays) return one;
        one.animate([{ transform: "none" }, { transform: `translateX(${to - left}px)` }], { duration: SLIDE, easing: SNAP_CURVE, fill });
        if (turns(look.emoji)) one.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, delay: SWAP + LEAVE + 20, easing: "ease", fill });
        else one.animate([there, gone], { duration: LEAVE + 50, delay: SWAP, easing: "ease", fill });
        return one;
      }
      if (i) { one.animate([{ transform: "none" }, { transform: `translateX(${-left}px) scale(.8)` }], { duration: SLIDE, easing: SNAP_CURVE, fill }); one.animate([there, gone], { duration: LEAVE, delay: 60, easing: "ease", fill }); }
      else one.animate([{ ...there, transform: "none" }, { ...gone, transform: "scale(.8)" }], { duration: LEAVE, delay: SWAP - 20, easing: "ease-in", fill });
      return one;
    });
    const wide = word.getBoundingClientRect().width;
    slot.animate([{ width: `${from}px` }, { width: `${wide}px` }], { duration: SLIDE, easing: SNAP_CURVE });
    word.animate(spread ? [{ opacity: 0 }, { opacity: 1 }] : [gone, there], { duration: spread ? 140 : 200, delay: SWAP + LEAVE - 100, easing: "ease", fill: "backwards" });
    const arrival = word.animate([{ transform: spread ? "none" : "scale(.8)" }, { transform: "none" }], { duration: 480, delay: SWAP + LEAVE - 100, easing: SNAP_CURVE, fill: "backwards" });
    ends.push(() => { leaving.forEach(one => one.remove()); for (const move of slot.getAnimations({ subtree: true })) move.cancel(); });
    return arrival;
  }

  const follow = () => { const at = getSelection(); if (!at?.focusNode || !line.contains(at.focusNode)) return; const range = document.createRange(); range.setStart(at.focusNode, at.focusOffset); const over = range.getBoundingClientRect().right - line.getBoundingClientRect().right; if (over > -4 && range.getClientRects().length) line.scrollLeft += over + 8; };

  const flushGather = () => {
    clearTimeout(timer);
    for (let i = 0; i < 8; i++) { stop?.(); gather(true); if (!stop) break; }
    (stop as (() => void) | null)?.();
    weather();
  };

  const sendMessage = () => {
    clearTimeout(timer); for (let i = 0; i < 8; i++) { stop?.(); gather(); if (!stop) break; } (stop as (() => void) | null)?.();
    const all = [...line.childNodes].filter(node => node instanceof HTMLElement ? node.dataset.emoji : node.textContent!.replaceAll(KEEP, ""));
    if (!line.querySelector("[data-emoji]") && !line.textContent!.replaceAll(KEEP, "").trim()) return;

    const whole = parseFloat(getComputedStyle(line).fontSize), unit = whole / TEXT, down = DOWN * unit, pad = PAD.map(one => one * unit);
    const before = new Map([...chat.children].map(one => [one, one.getBoundingClientRect().top]));
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, ink = getComputedStyle(line).color, at = line.getBoundingClientRect();
    const bubble = document.createElement("div"), said = document.createElement("div");
    bubble.className = css.bubble; bubble.dataset.bubble = "";
    said.className = css.said; said.dataset.said = "";
    said.style.padding = `${pad[1]}px ${pad[0]}px`;
    const from = at.left - line.scrollLeft;

    for (const node of all) said.append(node instanceof HTMLElement ? node.firstElementChild! : node.textContent!.replaceAll(KEEP, ""));
    if (said.lastChild instanceof Text) said.lastChild.data = said.lastChild.data.trimEnd();
    bubble.append(said); chat.append(bubble);

    const wide = document.createRange(); wide.selectNodeContents(said);
    const room = chat.clientWidth - pad[0] * 2, needs = wide.getBoundingClientRect().width;
    const size = needs <= room ? whole : said.querySelector("canvas") ? Math.max(20 * unit, whole * room / needs) : 26 * unit;
    said.style.fontSize = `${size}px`;
    if (needs * size / whole > room + 1) said.style.whiteSpace = "pre-wrap";

    const trace = document.createElement("canvas");
    trace.width = sky.width; trace.height = sky.height; trace.className = css.sky;
    if (sky.width && sky.height) trace.getContext("2d")!.drawImage(sky, 0, 0);
    const fallen = snow.give();
    if (fallen) {
      const sheet = document.createElement("canvas"); sheet.className = css.sky; sheet.dataset.skyCanvas = "";
      bubble.append(sheet);
      const falls = snowfall(sheet, said, { shade: "rgb(0 38 110 / .5)", deep: 10, words: .3 });
      falls.take(fallen, pad[0], (pad[1] - down) * size / whole, size / whole);
      sent.set(bubble, falls.stop);
      if (!calm) { field.append(trace); trace.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, easing: "ease-out", fill: "forwards" }).onfinish = () => trace.remove(); }
    }

    line.replaceChildren(); line.scrollLeft = 0;
    if (!touchMode || (line.contentEditable === "true" && document.activeElement === line)) {
      line.focus({ preventScroll: true });
    }
    empty(); weather();

    const roof = Math.max(8, at.top - (parseFloat(getComputedStyle(chat).maxHeight) || at.top) - 12 * unit);
    for (const [one, top] of before) {
      const now = one.getBoundingClientRect().top;
      if (!calm) one.animate([{ transform: `translateY(${top - now}px)` }, { transform: "none" }], { duration: SLIDE, easing: SNAP_CURVE });
      if (now < roof) one.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, easing: "ease", fill: "forwards" }).onfinish = () => { sent.get(one)?.(); sent.delete(one); one.remove(); report(); };
    }
    if (calm) { bubble.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); return; }
    const to = bubble.getBoundingClientRect(), by = whole / size;
    bubble.animate([{ transform: `translate(${from - pad[0] * by - to.left}px, ${at.top + down - pad[1] * by - to.top}px) scale(${by})` }, { transform: "none" }], { duration: SLIDE + 60, easing: SNAP_CURVE });
    bubble.animate([{ backgroundColor: "rgb(10 124 255 / 0)", color: ink }, { backgroundColor: "rgb(10 124 255 / 1)", color: "#fff" }], { duration: 130, easing: "ease-out" });
    const [gone, next] = arrow.children, up = { duration: 340, easing: SNAP_CURVE };
    gone.animate([{ transform: "none" }, { transform: "translateY(-30px)" }], up);
    next.animate([{ transform: "translateY(30px)" }, { transform: "none" }], up);
  };

  sendBtn.addEventListener("pointerdown", e => e.preventDefault());
  sendBtn.addEventListener("click", sendMessage);

  const rest = () => { clearTimeout(timer); timer = window.setTimeout(() => gather(), REST); };
  const turn = () => {
    const at = getSelection();
    for (const node of [...line.childNodes]) if (node instanceof Text) for (let from = node.data.lastIndexOf(TURNED); from >= 0; from = node.data.lastIndexOf(TURNED)) {
      const caret = at?.focusNode === node ? at.focusOffset : -1, after = node.splitText(from); after.deleteData(0, TURNED.length); if (after.data[0] === "\uFE0F") after.deleteData(0, 1);
      if (after.data[0] !== KEEP) after.insertData(0, KEEP); line.insertBefore(picture([TURNED], becomes([TURNED]))[0], after);
      if ((!touchMode || line.contentEditable === "true") && caret > from) at!.collapse(after, Math.min(after.length, Math.max(1, caret - from - TURNED.length + 1)));
    }
  };
  const typed = () => { turn(); empty(); weather(true); rest(); };
  const before = (event: InputEvent) => {
    if (event.inputType === "insertParagraph" || event.inputType === "insertLineBreak") { event.preventDefault(); return sendMessage(); }
    const at = getSelection(); if (event.inputType !== "deleteContentBackward" || !at?.isCollapsed || !(at.focusNode instanceof Text)) return;
    const node = at.focusNode, one = node.previousSibling;
    if (node.data.slice(0, at.focusOffset).replaceAll(KEEP, "") || !(one instanceof HTMLElement && one.dataset.emoji)) return;
    event.preventDefault(); stop?.(); one.remove(); node.data = node.data.slice(at.focusOffset); at.collapse(node, 0); typed();
  };
  const picked = () => { const at = getSelection(); for (const one of line.querySelectorAll("[data-emoji]")) one.toggleAttribute("data-picked", Boolean(at && !at.isCollapsed && at.containsNode(one))); };
  const copy = (event: ClipboardEvent) => {
    const at = getSelection(); if (!at || at.isCollapsed || !line.contains(at.anchorNode)) return;
    const part = at.getRangeAt(0).cloneContents(); for (const one of part.querySelectorAll<HTMLElement>("[data-emoji]")) one.replaceWith(one.dataset.emoji!.replaceAll(" ", ""));
    event.preventDefault(); event.clipboardData?.setData("text/plain", part.textContent!.replaceAll(KEEP, "")); if (event.type === "cut") document.execCommand("delete");
  };
  const drawing = () => scheduleMeasure();
  const paste = (event: ClipboardEvent) => { event.preventDefault(); document.execCommand("insertText", false, event.clipboardData?.getData("text/plain").replace(/\s+/g, " ")); };
  const keys = (event: KeyboardEvent) => { const quick = event.altKey && { Digit1: "😂", Digit2: "❤️", Digit3: "🤣", Digit4: "👩", Digit5: "👨", Digit6: "👧", Digit7: "👦", Digit8: "🎅", Digit9: "🦌", Digit0: "❄️" }[event.code]; if (quick) { event.preventDefault(); document.execCommand("insertText", false, quick); } };

  line.addEventListener("input", typed);
  line.addEventListener("beforeinput", before);
  line.addEventListener("paste", paste);
  line.addEventListener("copy", copy);
  line.addEventListener("cut", copy);
  document.addEventListener("selectionchange", picked);
  line.addEventListener("keydown", keys);
  line.addEventListener("drawn", drawing);

  requestAnimationFrame(() => {
    if (start && !line.hasChildNodes()) { line.textContent = start; turn(); gather(true); }
    empty(); weather();
    if (touchMode) {
      // On mobile: open the built-in Emoji Picker automatically instead of popping up the OS keyboard
      picker.setOpen(true);
    } else if (autoFocus) {
      line.focus();
    }
    line.dataset.ready = "";
  });

  return {
    element: box,
    setDark(next: boolean) {
      box.toggleAttribute("data-dark", next);
    },
    flushGather,
    clearAll() {
      clearTimeout(timer);
      stop?.();
      sent.forEach(end => end());
      sent.clear();
      chat.replaceChildren();
      line.replaceChildren();
      line.scrollLeft = 0;
      empty();
      weather();
    },
    getElements() {
      return {
        field,
        line,
        behind,
        sky,
        chat,
        latestBubble: (chat.lastElementChild as HTMLElement | null) ?? null,
      };
    },
    destroy() {
      clearTimeout(timer);
      cancelAnimationFrame(measureRaf);
      stop?.(); snow.stop(); air.stop(); picker.destroy();
      sent.forEach(end => end());
      document.removeEventListener("selectionchange", picked);
    },
  };
}
