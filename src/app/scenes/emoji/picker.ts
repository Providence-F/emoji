import { turns } from "./stories";
import css from "./scene.module.css";

const SECTIONS: [title: string, emoji: string][] = [
  ["圣诞", "🎅 🦌 🎁 🤶 🛷 🎄 ⛄ 🔔 🌟"],
  ["天气", "❄️ 🌧️ ☀️ 🎆"],
  ["人物", "👩 👨 👧 👦 👶 👵 👴 🐶 🐱"],
  ["花束", "🌹 🌷 🌻 🌸 🌼 🌺 💐"],
  ["美食", "🍕 🎂"],
  ["表情", "😂 🤣 😭 😍 😡 💀 ❤️ 🔥 👍 🎉"],
];

const SMILEY_SVG = `<svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="14" cy="14" r="11"/><path d="M9.2 16.4c.9 2 2.7 3.1 4.8 3.1s3.9-1.1 4.8-3.1"/><path d="M10.5 10.6v1M17.5 10.6v1" stroke-width="2.6"/></svg>`;
const KEYBOARD_SVG = `<svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6.5" width="22" height="15" rx="3"/><path d="M7.5 11h.01M11.8 11h.01M16.2 11h.01M20.5 11h.01M9.5 14.5h.01M14 14.5h.01M18.5 14.5h.01M9.5 18h9"/></svg>`;
const BACKSPACE_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"/><path d="m18 9-6 6M12 9l6 6"/></svg>`;

function walk(event: KeyboardEvent, container: HTMLElement) {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  const all = [...container.querySelectorAll<HTMLButtonElement>("button")];
  const from = all.indexOf(document.activeElement as HTMLButtonElement);
  if (!step || from < 0) return;
  event.preventDefault();
  const here = all[from].getBoundingClientRect(), [x, y] = step;
  if (x) { all[from + x]?.focus(); return; }
  const far = (one: Element) => { const box = one.getBoundingClientRect(); return Math.abs(box.top - here.top) * 10 + Math.abs(box.left - here.left); };
  all.filter(one => (one.getBoundingClientRect().top - here.top) * y > 4).sort((a, b) => far(a) - far(b))[0]?.focus();
}

export function createPicker(options: {
  id: string;
  touchMode: boolean;
  onToggle: (open: boolean) => void;
  onPick: (emoji: string) => void;
  onBackspace: () => void;
}) {
  const { id, touchMode, onToggle, onPick, onBackspace } = options;
  let open = false;

  const button = document.createElement("button");
  button.type = "button";
  button.className = css.smiley;
  button.setAttribute("aria-label", "Emoji");
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", id);
  button.innerHTML = SMILEY_SVG;

  const panel = document.createElement("div");
  panel.id = id;
  panel.className = css.panel;
  panel.setAttribute("role", "group");
  panel.setAttribute("aria-label", "Emoji");
  panel.inert = true;

  const scroll = document.createElement("div");
  scroll.className = css.scroll;
  scroll.addEventListener("pointerdown", e => e.preventDefault());

  for (const [title, list] of SECTIONS) {
    const section = document.createElement("section");
    section.setAttribute("aria-label", title);
    const h2 = document.createElement("h2");
    h2.className = css.title;
    h2.textContent = title;
    const grid = document.createElement("div");
    grid.className = css.grid;

    for (const one of list.split(" ")) {
      const pick = document.createElement("button");
      pick.type = "button";
      pick.className = css.pick;
      pick.textContent = one;
      if (turns(one)) pick.style.transform = "scaleX(-1)";
      pick.addEventListener("click", event => {
        onPick(one);
        if (!event.detail) pick.focus();
      });
      grid.append(pick);
    }

    section.append(h2, grid);
    scroll.append(section);
  }
  panel.append(scroll);

  // Tactile floating backspace button inside picker on touch devices so users never need OS keyboard to delete
  const backspace = document.createElement("button");
  backspace.type = "button";
  backspace.className = css.backspace;
  backspace.setAttribute("aria-label", "删除");
  backspace.innerHTML = BACKSPACE_SVG;
  backspace.hidden = true;
  backspace.addEventListener("pointerdown", e => e.preventDefault());
  backspace.addEventListener("click", () => onBackspace());
  if (touchMode) panel.append(backspace);

  const away = (event: PointerEvent) => {
    if (touchMode) return;
    if (!panel.parentElement?.contains(event.target as Node)) onToggle(false);
  };
  const leave = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    if (panel.contains(document.activeElement)) button.focus();
    onToggle(false);
  };

  button.addEventListener("pointerdown", e => e.preventDefault());
  button.addEventListener("click", event => {
    const next = !open;
    onToggle(next);
    if (next && !event.detail) requestAnimationFrame(() => panel.querySelector<HTMLButtonElement>("button")?.focus());
  });
  panel.addEventListener("keydown", e => walk(e, panel));

  function setOpen(next: boolean) {
    if (open === next) return;
    open = next;
    button.setAttribute("aria-expanded", String(open));
    if (touchMode) {
      button.innerHTML = open ? KEYBOARD_SVG : SMILEY_SVG;
      button.setAttribute("aria-label", open ? "切换键盘" : "Emoji");
    }
    panel.toggleAttribute("data-open", open);
    panel.inert = !open;
    if (open) {
      document.addEventListener("pointerdown", away);
      document.addEventListener("keydown", leave);
    } else {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", leave);
    }
  }

  function setCanDelete(can: boolean) {
    if (touchMode) backspace.hidden = !can;
  }

  return {
    button,
    panel,
    isOpen: () => open,
    setOpen,
    setCanDelete,
    destroy() {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", leave);
    },
  };
}
