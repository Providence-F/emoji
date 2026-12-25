import { begin, frame, lin, put, round, solid, stroke } from "./shapes";

/* Things that are put together piece by piece, each in the space of one emoji: a pizza, a birthday cake, a bouquet and the weather. */
const bare = (emoji: string) => emoji.replaceAll("\uFE0F", "");
const FLOWERS: Record<string, string[]> = { "🌹": ["rose"], "🌷": ["tulip"], "🌻": ["sunflower"], "🌸": ["cherry"], "🌼": ["daisy"], "🌺": ["hibiscus"], "💐": ["rose", "tulip", "daisy"] };
const KINDS: Record<string, "pizza" | "cake" | "flowers" | "weather"> = { "🍕": "pizza", "🎂": "cake", "🌧": "weather", "☀": "weather", ...Object.fromEntries(Object.keys(FLOWERS).map(one => [one, "flowers" as const])) };
export const buildOf = (emoji: string) => KINDS[bare(emoji)];
export const isRain = (emoji: string) => bare(emoji) === "🌧", isSun = (emoji: string) => bare(emoji) === "☀", isFirework = (emoji: string) => bare(emoji) === "🎆";

function pizza(count: number) {
  const plates = Math.min(3, Math.ceil(count / 8)), on = (r: number, turn: number) => `${(Math.cos(turn) * r).toFixed(1)} ${(Math.sin(turn) * r).toFixed(1)}`;
  const wedge = (r: number, from: number, to: number) => `M0 0L${on(r, from)}A${r} ${r} 0 0 1 ${on(r, to)}Z`;
  const slice = (k: number) => { const from = Math.PI * (k / 4 - .5), to = from + Math.PI / 4, mid = from + Math.PI / 8, spot = (r: number, turn: number, size: number) => { const [x, y] = on(r, mid + turn).split(" ").map(Number); return `<circle cx="${x}" cy="${y}" r="${size}" fill="#d8402c" stroke="#9c2115" stroke-width="3"/><circle cx="${x - size * .25}" cy="${y - size * .3}" r="${size * .42}" fill="#f07a5c" opacity=".75"/>`; }, [lx, ly] = on(k % 2 ? 66 : 108, mid + (k % 2 ? -.02 : .24)).split(" ").map(Number);
    return `${solid(wedge(146, from, to), "url(#crust)", "#8a4a12", 14)}<path d="${wedge(125, from, to)}" fill="#cf4a22"/><path d="${wedge(120, from, to)}" fill="url(#cheese)"/>${spot(k % 2 ? 96 : 84, k % 2 ? .13 : -.12, 19)}${k % 2 ? "" : spot(46, .1, 12)}${put(lx, ly, 1, `<path d="M-11 0C-6 -9 6 -9 12 0C6 9 -6 9 -11 0Z" fill="#3c9a45" stroke="#1f6a2b" stroke-width="2"/>`, k * 50)}${stroke(`M${on(144, from)}L0 0L${on(144, to)}`, "#b8701c", 3.5)}`; };
  return { wide: plates, drawing: frame(`<radialGradient id="crust" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="146"><stop offset=".84" stop-color="#c9782a"/><stop offset=".92" stop-color="#f3b862"/><stop offset="1" stop-color="#c77a2c"/></radialGradient><radialGradient id="cheese" gradientUnits="userSpaceOnUse" cx="-20" cy="-40" r="150"><stop offset="0" stop-color="#ffe489"/><stop offset="1" stop-color="#f9bb3a"/></radialGradient>` + lin("plate", "#ffffff", "#e3e7ee"),
    Array.from({ length: plates }, (_, n) => put(160 + n * 320, 160, 1, `${solid(round(0, 0, 156), "url(#plate)", "#8d97a8", 8)}<circle r="126" fill="none" stroke="#cfd5df" stroke-width="3"/>${Array.from({ length: Math.min(8, count - n * 8) }, (_, k) => slice(k)).join("")}`)).join(""), plates * 320) };
}

function cake(count: number) {
  const many = Math.min(count, 12), wax = [["#62b5ff", "#2272d0"], ["#ffd84a", "#d99a10"], ["#7ddc8b", "#2f9d4a"], ["#ff8fa8", "#d83a62"]];
  const spots = Array.from({ length: many }, (_, i) => { if (many < 6) return { x: 160 + (i - (many - 1) / 2) * (many < 4 ? 58 : 44), y: 146, i }; const turn = Math.PI * 2 * i / many + .3; return { x: 160 + Math.cos(turn) * 90, y: 142 + Math.sin(turn) * 20, i }; }).sort((a, b) => a.y - b.y), size = many < 4 ? 1.2 : many < 6 ? 1.05 : .92;
  const candle = (i: number) => { const [light, dark] = wax[i % wax.length]; return `<path d="M-8 -62H8V4C8 8 -8 8 -8 4Z" fill="${light}" stroke="${dark}" stroke-width="2.5"/>${stroke("M-7 -40L7 -50M-7 -20L7 -30M-7 0L7 -10", "#ffffff", 5, `style="stroke-linecap:butt" opacity=".85"`)}${stroke("M0 -62V-70", "#4a2f1c", 3)}<path d="M0 -106C10 -92 13 -84 11 -76C9 -67 -9 -67 -11 -76C-13 -84 -8 -92 0 -106Z" fill="#ff8a1f"/><path d="M1 -92C6 -84 7 -80 6 -75C4 -70 -5 -70 -6 -75C-7 -80 -3 -85 1 -92Z" fill="#ffe566"/>`; };
  return { wide: 1, drawing: frame(lin("dish", "#ffffff", "#cfd6e0") + lin("sponge", "#ffe3b0", "#eeb871", "#d0904a") + lin("pink", "#ffd3e0", "#ff9dbb", "#f0749b"),
    `<ellipse cx="160" cy="276" rx="154" ry="34" fill="url(#dish)" stroke="#a9b2c0" stroke-width="3"/>${solid("M36 156V252C36 304 284 304 284 252V156Z", "url(#sponge)", "#8a5420", 14)}${stroke("M38 222C60 262 260 262 282 222", "#fff6e6", 15)}${stroke("M38 229C60 269 260 269 282 229", "#e0415f", 6)}${solid("M36 150C36 108 284 108 284 150V190C284 210 262 210 260 194C257 184 246 186 244 198C242 226 214 226 212 206C210 194 198 196 196 208C194 236 164 236 162 212C160 198 146 198 144 210C142 230 114 228 112 206C110 194 98 192 96 202C94 218 70 216 68 200C66 188 56 190 54 196C50 206 36 204 36 190Z", "url(#pink)", "#b63a66", 10)}<ellipse cx="160" cy="146" rx="118" ry="28" fill="#ffc6d8"/><ellipse cx="146" cy="138" rx="78" ry="12" fill="#fff" opacity=".45" filter="url(#s4)"/>${spots.map(({ x, y, i }) => put(x, y, size, candle(i))).join("")}`) };
}

const petals = (many: number, far: number, wide: number, long: number, fill: string, edge: string) => Array.from({ length: many }, (_, i) => `<ellipse cx="0" cy="${-far}" rx="${wide}" ry="${long}" transform="rotate(${360 * i / many})" fill="${fill}" stroke="${edge}" stroke-width="2.5"/>`).join("");
const HEADS: Record<string, string> = {
  rose: `${petals(5, 22, 27, 25, "#e8283f", "#9c0f24")}<circle r="28" fill="#d31d35" stroke="#8d0c1f" stroke-width="2.5"/>${stroke("M-16 6C-20 -12 2 -24 15 -12C24 0 12 16 0 13C-10 10 -8 -4 2 -4C8 -4 8 4 3 5", "#7d0818", 5)}${stroke("M-24 14C-14 28 14 28 24 12M-26 -8C-20 -26 4 -32 18 -24", "#ff7285", 3.5, `opacity=".8"`)}`,
  tulip: `<path d="M-38 -34C-44 14 -26 46 0 48C26 46 44 14 38 -34C24 -28 16 -16 0 -44C-16 -16 -24 -28 -38 -34Z" fill="#ff7fb0" stroke="#c22f6d" stroke-width="3"/><path d="M0 -46C-24 -18 -22 24 0 48C22 24 24 -18 0 -46Z" fill="#ffa8cb" stroke="#d0447f" stroke-width="2.5"/>${stroke("M-28 -18C-28 4 -24 20 -16 30", "#ffd0e2", 4, `opacity=".8"`)}`,
  sunflower: `${petals(16, 36, 9, 18, "#ffc91f", "#c98207")}${petals(16, 32, 7, 14, "#ffdf55", "#dc9a10").replace(/^/, `<g transform="rotate(11)">`)}</g><circle r="25" fill="#6b3a17" stroke="#402008" stroke-width="3"/><circle r="15" fill="none" stroke="#a8652f" stroke-width="5" stroke-dasharray="3 5"/><circle r="6" fill="#a8652f"/>`,
  cherry: `${petals(5, 27, 20, 23, "#ffc2d6", "#e27fa3")}<circle r="12" fill="#f0608f"/>${petals(5, 15, 2.5, 7, "#fff0b0", "#e8a83c")}`,
  daisy: `${petals(8, 30, 13, 20, "#ffd83d", "#d79a0c")}<circle r="16" fill="#e8850f" stroke="#a85808" stroke-width="3"/><circle cx="-4" cy="-5" r="6" fill="#ffb54a"/>`,
  hibiscus: `${petals(5, 27, 24, 25, "#f5437f", "#ad1450")}<circle r="13" fill="#a80f49"/>${stroke("M0 0L18 -24", "#ffe06a", 7)}<circle cx="19" cy="-25" r="6" fill="#ffb51f"/>`,
};

function bouquet(members: string[]) {
  const heads = members.flatMap(one => FLOWERS[bare(one)]).slice(0, 14), n = heads.length, size = n < 3 ? 1.28 : n < 4 ? 1.14 : n < 6 ? .98 : n < 9 ? .84 : .72;
  const places = heads.map((head, i) => { if (n < 4) { const [x, y] = [[], [[0, 0]], [[-46, 6], [46, -6]], [[-52, 14], [52, 14], [0, -40]]][n][i]; return { head, x, y, i }; } const r = 84 * Math.sqrt((i + .25) / n), turn = i * 2.39996 - 1.1; return { head, x: Math.cos(turn) * r * 1.12, y: Math.sin(turn) * r * .84, i }; }).sort((a, b) => a.y - b.y);
  const leaf = (x: number, y: number, turn: number) => put(x, y, 1, solid("M0 0C-26 -22 -24 -62 0 -84C24 -62 26 -22 0 0Z", "url(#leaf)", "#0f5a28", 7) + stroke("M0 -8V-66", "#8fd68a", 3, `opacity=".7"`), turn);
  return { wide: 1, drawing: frame(lin("leaf", "#5cc268", "#23863f") + lin("paper", "#fff4e2", "#eccfa4", "#c99a62") + lin("inner", "#d9b27e", "#b98a52") + lin("bow", "#ff7285", "#d3203f"),
    `${solid("M58 150L160 318L262 150C230 130 90 130 58 150Z", "url(#inner)", "#7d5526", 8)}${[[92, 150, -58], [228, 150, 58], [112, 84, -34], [208, 84, 34], [160, 92, 0]].map(([x, y, turn]) => leaf(x, y, turn)).join("")}${places.map(({ head, x, y, i }) => put(160 + x, 116 + y, size, HEADS[head], (i * 47) % 24 - 12)).join("")}${solid("M46 158C78 196 116 214 160 218C204 214 242 196 274 158L182 306C176 318 144 318 138 306Z", "url(#paper)", "#8a5f2c", 9)}${stroke("M160 220L148 300M160 220L176 300", "#b98a52", 3, `opacity=".6"`)}${solid("M160 262C132 236 106 240 108 258C108 278 136 280 160 266C184 280 212 278 212 258C214 240 188 236 160 262Z", "url(#bow)", "#8d0c22", 6)}${solid(round(160, 264, 13), "url(#bow)", "#8d0c22", 5)}`) };
}

function weather(members: string[]) {
  const wet = members.filter(isRain).length, sunny = members.length - wet, rays = 8 + Math.min(sunny, 4) * 2;
  const sun = (x: number, y: number, r: number) => put(x, y, 1, `${Array.from({ length: rays }, (_, i) => stroke(`M0 ${-r * 1.28}V${-r * 1.62}`, "#ffb31f", r * .2, `transform="rotate(${360 * i / rays})"`)).join("")}${solid(round(0, 0, r), "url(#sun)", "#e88a08", 9)}`);
  const cloud = solid("M84 226C40 226 22 196 34 168C42 148 62 140 80 144C86 104 128 84 164 98C184 104 196 118 202 136C240 124 276 144 278 180C280 208 260 226 232 226Z", "url(#cloud)", "#7488a4", 12), drops = Math.min(2 + wet, 7);
  const bands = ["#f0453f", "#ff9a2b", "#ffdc3d", "#4cc264", "#3f9cf2", "#8a63e0"].map((color, i) => stroke(`M${20 + i * 15} 214A${140 - i * 15} ${140 - i * 15} 0 0 1 ${300 - i * 15} 214`, color, 16, `style="stroke-linecap:butt"`)).join("");
  return { wide: 1, drawing: frame(lin("sun", "#fff0a0", "#ffd02e", "#ffae14") + lin("cloud", "#ffffff", "#eef3fa", "#b9c7da") + lin("drop", "#8fd0ff", "#2f8cf0"),
    !wet ? sun(160, 160, 92) : `${sunny ? put(0, -8, 1, `${bands}${sun(246, 86, 40)}`) : ""}${put(sunny ? 34 : 0, sunny ? 62 : -26, sunny ? .8 : 1, cloud)}${sunny ? "" : Array.from({ length: drops }, (_, i) => put(160 + (i - (drops - 1) / 2) * Math.min(46, 210 / drops), 222 + (i % 2) * 26, .92, solid("M4 0C16 22 18 36 14 46C8 60 -10 60 -15 46C-18 34 -6 20 4 0Z", "url(#drop)", "#0f56b0", 6))).join("")}`) };
}

export interface Build { drawing: string; wide: number }
export function build(members: string[]): Build {
  begin(); const kind = buildOf(members[0]);
  return kind === "pizza" ? pizza(members.length) : kind === "cake" ? cake(members.length) : kind === "flowers" ? bouquet(members) : weather(members);
}
