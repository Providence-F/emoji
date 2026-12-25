/*
 * People typed one after another stand together as one emoji: exactly those people, four to the space of one emoji. Each is drawn from a few parts
 * round the middle of the face, 104 wide and 118 high, and the group is one picture made when it is needed.
 */
type Kind = "person" | "man" | "woman" | "boy" | "girl" | "baby" | "grandpa" | "grandma" | "beard" | "dog" | "cat";
interface Person { kind: Kind; tone: number; fair: boolean }

const KINDS: Record<string, Kind[]> = {
  "🧑": ["person"], "👨": ["man"], "👩": ["woman"], "🧒": ["boy"], "👦": ["boy"], "👧": ["girl"], "👶": ["baby"], "🧓": ["grandpa"], "👴": ["grandpa"], "👵": ["grandma"], "🧔": ["beard"], "🧔‍♂": ["beard"], "🧔‍♀": ["beard"],
  "👱": ["person"], "👱‍♂": ["man"], "👱‍♀": ["woman"], "🧍": ["person"], "🧍‍♂": ["man"], "🧍‍♀": ["woman"], "👫": ["woman", "man"], "👬": ["man", "man"], "👭": ["woman", "woman"], "🧑‍🤝‍🧑": ["person", "person"], "🐶": ["dog"], "🐱": ["cat"],
};
const TONES = /[\u{1F3FB}-\u{1F3FF}]/gu, bare = (emoji: string) => emoji.replace(TONES, "").replaceAll("\uFE0F", "");
export const MOST = 24;
export const isPeople = (emoji: string) => bare(emoji) in KINDS;
/** How many people one emoji stands for: 👫 is two. */
export const heads = (emoji: string) => KINDS[bare(emoji)]?.length ?? 0;
const read = (emoji: string): Person[] => { const tones = [...emoji.matchAll(TONES)].map(([tone]) => tone.codePointAt(0)! - 0x1F3FA); return KINDS[bare(emoji)].map((kind, i) => ({ kind, tone: tones[i] ?? tones[0] ?? 0, fair: bare(emoji).startsWith("👱") })); };

/** Lit, middle, shaded and edge colour of the skin: the emoji yellow, then the five skin tones. */
const SKIN = [["#ffe07a", "#ffcc30", "#efb21a", "#c98408"], ["#ffeeda", "#f9d9ba", "#e6b78f", "#b98459"], ["#f8dcb8", "#e8bd90", "#cd9a68", "#9a6a3c"], ["#e3b48a", "#c68f62", "#a77146", "#754824"], ["#c08a62", "#9c6640", "#7d4c2b", "#532e15"], ["#8d6a58", "#654638", "#4b3026", "#2c1912"]];
const HAIR = { dark: ["#8a6448", "#4e3120", "#2a180d"], brown: ["#c98a52", "#8a4f24", "#532a0f"], gold: ["#fff0c0", "#f0b838", "#a8690a"], honey: ["#ffdf94", "#dd9a1e", "#8a5204"], amber: ["#f7c566", "#c07f14", "#6f3f04"], black: ["#5f5650", "#2f2825", "#141010"], gray: ["#ffffff", "#d9d8d6", "#9a9894"] };
const SHIRTS = [["#6db9ff", "#2f86ea"], ["#ff8fa6", "#ee4a6d"], ["#7fdc96", "#33ad5b"], ["#c0a0ff", "#8257e0"], ["#ffc07a", "#f58a24"], ["#7fe0de", "#24a9ae"]];

const FACE = "M0 -57C35 -57 52 -32 52 -4C52 32 27 62 0 62S-52 32 -52 -4C-52 -32 -35 -57 0 -57Z", ROUND = "M0 -56C36 -56 56 -32 56 0C56 34 30 58 0 58S-56 34 -56 0C-56 -32 -36 -56 0 -56Z";
const SWEPT = "M-55 16C-64 -30 -48 -74 3 -75C52 -75 65 -36 55 17C50 6 50 -8 47 -19C28 -20 2 -27 -15 -43C-22 -31 -40 -23 -47 -14C-50 -4 -50 8 -55 16Z";
const FRONT: Record<Kind, string> = {
  person: SWEPT, beard: SWEPT, baby: "", grandpa: "M-47 -36C-66 -30 -66 4 -55 18C-51 6 -50 -14 -47 -36ZM47 -36C66 -30 66 4 55 18C51 6 50 -14 47 -36Z",
  man: "M-54 2C-62 -42 -44 -76 5 -76C48 -76 62 -42 54 2C51 -10 50 -22 47 -32C20 -27 -12 -31 -33 -44C-42 -33 -48 -14 -54 2Z",
  woman: "M-54 20C-62 -30 -46 -76 3 -77C49 -77 63 -34 55 20C47 -4 26 -28 -8 -51C-18 -33 -46 -14 -54 20Z",
  dog: "", cat: "", boy: "M-57 2C-64 -42 -40 -71 0 -71S64 -42 57 2C53 -12 48 -24 41 -31C28 -22 13 -25 4 -31C-10 -22 -28 -23 -39 -33C-47 -23 -53 -12 -57 2Z",
  girl: "M0 -71C-42 -74 -65 -40 -57 9C-50 -13 -24 -29 0 -52C24 -29 50 -13 57 9C65 -40 42 -74 0 -71Z",
  grandma: "M0 -66C-52 -80 -82 -34 -66 22C-55 14 -50 -8 -45 -19C-26 -20 -9 -30 0 -43C9 -30 26 -20 45 -19C50 -8 55 14 66 22C82 -34 52 -80 0 -66Z",
};
const BEHIND: Partial<Record<Kind, string>> = {
  woman: "M0 -78C-50 -78 -66 -42 -69 0C-71 36 -73 60 -76 80C-50 90 50 90 76 80C73 60 71 36 69 0C66 -42 50 -78 0 -78Z",
  girl: "M-48 20C-66 18 -86 34 -90 56C-78 66 -58 62 -50 46ZM48 20C66 18 86 34 90 56C78 66 58 62 50 46Z", grandma: "M-24 -78A24 22 0 1 1 24 -78A24 22 0 1 1 -24 -78Z",
};
const small = (kind: Kind) => kind === "boy" || kind === "girl" || kind === "baby" || pet(kind);
const pet = (kind: Kind) => kind === "dog" || kind === "cat";

const BODY = "M-80 400V116C-80 88 -48 78 -23 70H23C48 78 80 88 80 116V400Z";
const SITTING = "M-52 400V104C-52 72 -34 50 0 50S52 72 52 104V400Z";
const outline = (kind: Kind) => pet(kind) ? [ROUND, SITTING] : [small(kind) ? ROUND : FACE, FRONT[kind], BEHIND[kind], BODY].filter(Boolean) as string[];

function draw({ kind, tone, fair }: Person, n: number) {
  if (pet(kind)) return animal(kind === "dog", n);
  const [lit, skin, shade, edge] = SKIN[tone], old = kind === "grandpa" || kind === "grandma", tress = HAIR[old ? "gray" : fair ? "gold" : tone > 2 ? "black" : tone > 0 ? (kind === "woman" || kind === "girl" ? "brown" : "dark") : ({ man: "amber", woman: "honey", person: "gold", boy: "amber", girl: "honey", baby: "gold", beard: "amber" } as Record<string, keyof typeof HAIR>)[kind]], shirt = SHIRTS[n % SHIRTS.length];
  const face = small(kind) ? ROUND : FACE, behind = BEHIND[kind], front = FRONT[kind], body = BODY, brow = kind === "baby" ? 2 : kind === "man" || kind === "beard" || kind === "grandpa" ? 6 : 4, low = small(kind) ? 5 : 0;
  const hair = (d: string, id: string) => `<clipPath id="${id}${n}"><path d="${d}"/></clipPath><path d="${d}" fill="url(#h${n})"/><g clip-path="url(#${id}${n})" fill="none"><path d="${d}" stroke="${tress[2]}" stroke-width="9" opacity=".6" filter="url(#s2)"/><ellipse cx="8" cy="-60" rx="34" ry="9" fill="${tress[0]}" opacity=".85" filter="url(#s4)"/></g>`;
  return `<linearGradient id="h${n}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${tress[0]}"/><stop offset=".34" stop-color="${tress[1]}"/><stop offset="1" stop-color="${tress[2]}"/></linearGradient><linearGradient id="f${n}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${lit}"/><stop offset=".45" stop-color="${skin}"/><stop offset=".8" stop-color="${skin}"/><stop offset="1" stop-color="${shade}"/></linearGradient><linearGradient id="c${n}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="70" y2="170"><stop offset="0" stop-color="${shirt[0]}"/><stop offset="1" stop-color="${shirt[1]}"/></linearGradient>
  ${behind ? hair(behind, "b") : ""}
  <clipPath id="t${n}"><path d="${body}"/></clipPath><path d="${body}" fill="url(#c${n})"/><path d="${body}" clip-path="url(#t${n})" fill="none" stroke="${shirt[1]}" stroke-width="12" filter="url(#s4)"/><path d="M-21 44H21V68C21 84 -21 84 -21 68Z" fill="${shade}"/><path d="M-21 52C-12 66 12 66 21 52V44H-21Z" fill="${edge}" opacity=".75" filter="url(#s2)"/>
  ${kind === "woman" || kind === "girl" || kind === "grandma" ? "" : `<g fill="${shade}" stroke="${edge}" stroke-width="2.5"><ellipse cx="-53" cy="5" rx="8" ry="13"/><ellipse cx="53" cy="5" rx="8" ry="13"/></g>`}
  <clipPath id="g${n}"><path d="${face}"/></clipPath><path d="${face}" fill="url(#f${n})" stroke="${edge}" stroke-width="3.5"/><path d="${face}" fill="url(#f${n})"/><g clip-path="url(#g${n})"><path d="${face}" fill="none" stroke="${edge}" stroke-width="12" opacity=".6" filter="url(#s4)"/>${front ? `<path d="${front}" transform="translate(0 6)" fill="${edge}" opacity=".7" filter="url(#s4)"/>` : ""}${kind === "beard" ? `<path d="M-57 -10C-53 14 -46 25 -32 25C-20 17 -8 20 0 22C8 20 20 17 32 25C46 25 53 14 57 -10V70H-57Z" fill="${tress[1]}"/><path d="M-20 27C-10 23 10 23 20 27C22 46 12 52 0 52S-22 46 -20 27Z" fill="${tress[2]}" opacity=".5" filter="url(#s2)"/>` : ""}</g>
  <g transform="translate(0 ${low})">${[-1, 1].map(side => `<g transform="translate(${side * 21} 1)"><ellipse rx="12" ry="9.5" fill="#fff8e6"/><circle r="8" fill="#7d4a12"/><circle r="5.6" fill="#1a1008"/><circle cx="-2.5" cy="-3" r="2.4" fill="#fff"/><path d="M-13 -2C-9 -11 9 -11 13 -2" fill="none" stroke="${edge}" stroke-width="2.5" stroke-linecap="round"/></g><path d="M${side * 32} -14C${side * 27} -20 ${side * 18} -20 ${side * 11} -16" fill="none" stroke="${old ? "#a9a49c" : kind === "baby" ? edge : tress[2]}" stroke-width="${brow}" stroke-linecap="round"/>`).join("")}
  <ellipse cx="0" cy="20" rx="7" ry="4" fill="${edge}" opacity=".55" filter="url(#s2)"/><ellipse cx="0" cy="16" rx="5" ry="4" fill="${lit}" filter="url(#s1)"/><path d="M-17 31C-6 35 6 35 17 31C16 45 8 49 0 49S-16 45 -17 31Z" fill="#33120a"/><path d="M-14.5 32.500C-5 36 5 36 14.5 32.500C14 37 13 38.5 12 39.500C5 41 -5 41 -12 39.500C-13 38.5 -14 37 -14.5 32.500Z" fill="#fff"/>
  ${kind === "man" || kind === "grandpa" ? `<path d="M0 22C-9 20 -22 25 -26 33C-15 34 -6 33 0 29C6 33 15 34 26 33C22 25 9 20 0 22Z" fill="${tress[1]}"/>` : ""}${kind === "grandma" ? `<g fill="#ffffff44" stroke="#8c8a88" stroke-width="3"><circle cx="-21" cy="4" r="15"/><circle cx="21" cy="4" r="15"/><path d="M-6 3C-3 0 3 0 6 3" fill="none"/></g>` : ""}</g>
  ${front ? hair(front, "a") : `<path d="M-4 -54C-16 -74 4 -88 17 -78C27 -68 16 -56 7 -64" fill="none" stroke="${tress[1]}" stroke-width="8" stroke-linecap="round"/>`}`;
}

function animal(dog: boolean, n: number) {
  const [lit, coat, shade, edge] = dog ? ["#fffaf1", "#f3e2ca", "#d2ab7e", "#94683a"] : ["#ffe08a", "#f9bd45", "#dc9120", "#9c5d0c"], face = dog ? "M0 -52C36 -52 52 -28 52 4C52 38 28 60 0 60S-52 38 -52 4C-52 -28 -36 -52 0 -52Z" : "M0 -46C36 -46 58 -24 58 8C58 40 30 58 0 58S-58 40 -58 8C-58 -24 -36 -46 0 -46Z";
  const eyes = [-22, 22].map(x => `<ellipse cx="${x}" cy="-3" rx="8" ry="${dog ? 8.5 : 10}" fill="#1a1008"/><circle cx="${x - 2.5}" cy="-7" r="3" fill="#fff"/>`).join(""), both = (d: string) => `<path d="${d}"/><path d="${d}" transform="scale(-1 1)"/>`;
  return `<linearGradient id="f${n}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${lit}"/><stop offset=".5" stop-color="${coat}"/><stop offset="1" stop-color="${shade}"/></linearGradient><linearGradient id="h${n}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b9763f"/><stop offset="1" stop-color="#7a4420"/></linearGradient>
  <path d="${SITTING}" fill="url(#f${n})" stroke="${edge}" stroke-width="3"/><path d="M-42 62C-24 80 24 80 42 62" fill="none" stroke="${dog ? "#e0303c" : "#2f86ea"}" stroke-width="13" stroke-linecap="round"/><circle cx="0" cy="84" r="9" fill="#ffd04a" stroke="#a86a06" stroke-width="2.5"/>
  ${dog ? "" : `<g fill="url(#f${n})" stroke="${edge}" stroke-width="3">${both("M-55 2C-62 -36 -60 -68 -52 -74C-40 -72 -20 -56 -10 -42Z")}</g><g fill="#f7a3a0">${both("M-48 -22C-52 -42 -50 -56 -47 -59C-40 -57 -30 -48 -24 -40Z")}</g>`}
  <clipPath id="g${n}"><path d="${face}"/></clipPath><path d="${face}" fill="url(#f${n})" stroke="${edge}" stroke-width="3.5"/><g clip-path="url(#g${n})">${dog ? `<path d="M10 -60C6 -34 4 -8 22 14C44 20 60 6 60 -20V-60Z" fill="#c98d55" opacity=".75"/>` : `<g fill="none" stroke="#c77a14" stroke-width="7" stroke-linecap="round"><path d="M0 -48V-28M-16 -48V-33M16 -48V-33M-60 12L-44 14M60 12L44 14M-58 28L-43 27M58 28L43 27"/></g>`}<path d="${face}" fill="none" stroke="${edge}" stroke-width="11" opacity=".5" filter="url(#s4)"/></g>
  ${dog ? `<g fill="url(#h${n})" stroke="#5a2f12" stroke-width="3">${both("M-26 -50C-56 -64 -80 -34 -76 8C-74 34 -54 36 -48 14C-46 -8 -42 -28 -26 -50Z")}</g>` : `<g fill="none" stroke="#7a5a34" stroke-width="2.5" stroke-linecap="round">${both("M-30 26L-66 20M-30 33L-64 38")}</g>`}
  ${eyes}<ellipse cx="0" cy="27" rx="${dog ? 27 : 22}" ry="${dog ? 21 : 15}" fill="#fff" opacity=".92"/>${dog ? `<path d="M-9 36H9V46C9 58 -9 58 -9 46Z" fill="#ff7f96" stroke="#c93c5a" stroke-width="2"/>` : ""}<path d="M0 22V30M0 30C-5 38 -15 37 -18 31M0 30C5 38 15 37 18 31" fill="none" stroke="#3a2210" stroke-width="3.5" stroke-linecap="round"/><path d="${dog ? "M-14 12C-14 4 14 4 14 12C14 20 5 25 0 25S-14 20 -14 12Z" : "M-8 15C-4 12 4 12 8 15C7 20 3 23 0 23S-7 20 -8 15Z"}" fill="${dog ? "#1f1712" : "#ee7d8c"}"/>${dog ? `<ellipse cx="-4" cy="10" rx="4" ry="2.5" fill="#fff" opacity=".7"/>` : ""}`;
}

const ROWS: Record<number, number[]> = { 1: [1], 2: [2], 3: [2, 1], 4: [2, 2] }, EACH = 4, NEXT = 300;
const rank = (kind: Kind) => pet(kind) ? 2 : small(kind) ? 1 : 0;
export interface Group { drawing: string; wide: number; places: number[] }

export function group(members: string[]): Group {
  const all = members.flatMap(read).slice(0, MOST), spots = Math.ceil(all.length / EACH), at: number[] = []; let others = "", drawn = "", wide = 320;
  for (let spot = 0; spot < spots; spot++) {
    const people = all.slice(spot * EACH, (spot + 1) * EACH).map((person, i) => ({ person, n: spot * EACH + i })).sort((a, b) => rank(a.person.kind) - rank(b.person.kind)), rows = ROWS[people.length], alone = spots === 1 && rows.length === 1;
    const size = alone ? 1.17 : 1.08, apart = alone ? 146 : 144, top = rows.length > 1 ? 95 : 142, middle = spot * NEXT + (spots > 1 && people.length === 1 ? 88 : 160); let done = 0;
    rows.forEach((count, row) => { for (let i = 0; i < count; i++) {
      const { person, n } = people[done++], child = small(person.kind), x = middle + (i - (count - 1) / 2) * apart, to = `translate(${x.toFixed(1)} ${(top + row * 124 + (child ? 12 * size : 0) + (person.kind === "grandma" && rows.length > 1 && !row ? 24 : 0)).toFixed(1)}) scale(${(size * (child ? .9 : 1)).toFixed(3)})`, shape = outline(person.kind).map(d => `<path transform="${to}" d="${d}"/>`).join("");
      at[n] = x; drawn += `${others && `<clipPath id="o${n}">${others}</clipPath><g clip-path="url(#o${n})"><g filter="url(#s6)" fill="#2a1500" opacity=".55">${shape}</g></g>`}<g transform="${to}">${draw(person, n)}</g>`; others += shape;
    } });
    wide = spot * NEXT + (spots > 1 && people.length === 1 ? 178 : 320);
  }
  let head = 0; const places = members.map(emoji => { const x = at[Math.min(head, all.length - 1)] / 320 - .5; head += heads(emoji); return x; });
  const floor = spots > 1 || all.length > 2 ? 316 : 306, blur = [1, 2, 4, 6].map(by => `<filter id="s${by}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${by}"/></filter>`).join("");
  return { drawing: `<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="320" viewBox="0 0 ${wide} 320"><defs>${blur}<clipPath id="all"><path d="M0 -20H${wide}V${floor - 20}Q${wide} ${floor} ${wide - 20} ${floor}H20Q0 ${floor} 0 ${floor - 20}Z"/></clipPath></defs><g clip-path="url(#all)">${drawn}</g></svg>`, wide: wide / 320, places };
}
