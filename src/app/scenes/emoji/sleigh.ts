import { begin, frame, lin, put, round, solid, stroke } from "./shapes";

type Part = "santa" | "mrs" | "deer" | "gift" | "sled" | "tree" | "snowman" | "bell" | "star" | "snow";
const PARTS: Record<string, Part> = { "🎅": "santa", "🤶": "mrs", "🦌": "deer", "🎁": "gift", "🛷": "sled", "🎄": "tree", "⛄": "snowman", "☃": "snowman", "🔔": "bell", "🌟": "star", "❄": "snow" };
const bare = (emoji: string) => emoji.replace(/[\u{1F3FB}-\u{1F3FF}\uFE0F]/gu, "");
export const isChristmas = (emoji: string) => bare(emoji) in PARTS;
export const isSnow = (emoji: string) => PARTS[bare(emoji)] === "snow";
const TEAM = 9, RIDERS = 4, GIFTS = 8, TREES = 4, BELLS = 4, STARS = 3, SEAT = 92, STACK = 60, WOOD = 112, BACK = 70;

const DEFS = lin("fur", "#cf8f55", "#ad6d3b", "#814a24") + `<radialGradient id="brass" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff6cc"/><stop offset=".4" stop-color="#f2bd3a"/><stop offset="1" stop-color="#9c5f06"/></radialGradient><radialGradient id="berry" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#ff8078"/><stop offset=".45" stop-color="#e4141f"/><stop offset="1" stop-color="#8c0510"/></radialGradient>` + lin("cloth", "#e0323a", "#c0141f", "#8d0a14") + lin("trim", "#ffe9a0", "#e9ab28") + lin("ruff", "#ffffff", "#fff4e2", "#e9cfa9") + `<linearGradient id="near" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="190" y2="286"><stop offset="0" stop-color="#955a31"/><stop offset="1" stop-color="#74431f"/></linearGradient><linearGradient id="far" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="200" y2="286"><stop offset="0" stop-color="#6d4120"/><stop offset="1" stop-color="#55300f"/></linearGradient>` + lin("red", "#ff5a50", "#e3262c", "#b1101c") + lin("side", "#e2303a", "#b80f1f", "#7d0714") + lin("gold", "#ffe9a0", "#f0b52e", "#b87608") + lin("skin", "#ffe07a", "#ffcc30", "#eeb01c") + lin("snow", "#ffffff", "#f6f7fa", "#cdd3de") + lin("shine", "#fff4b8", "#ffd640", "#f5ab1e") + lin("pine", "#58c06a", "#2a9147", "#12612c");

const TRUNK = "M18 184C13 157 33 143 61 146C86 149 104 147 116 136C127 125 129 107 135 92C142 77 163 78 170 92C177 110 176 130 170 150C166 172 158 194 143 207C129 218 106 213 89 211C71 209 59 221 43 221C27 219 20 203 18 184Z";
const HEAD = "M128 90C125 69 141 57 158 61C170 64 177 75 185 85C195 91 210 95 211 109C211 122 199 129 185 128C173 128 164 130 154 128C138 125 130 108 128 90Z";
type Bone = [x: number, y: number][];
const GALLOP: { far: Bone[]; near: Bone[] }[] = [
  { far: [[[54, 196], [44, 246], [22, 284]], [[134, 194], [172, 214], [166, 250]]], near: [[[40, 194], [26, 244], [8, 288]], [[144, 190], [186, 196], [196, 232]]] },
  { far: [[[52, 196], [70, 242], [60, 288]], [[132, 196], [148, 240], [128, 270]]], near: [[[40, 194], [46, 244], [34, 290]], [[144, 192], [178, 216], [184, 256]]] },
];

function limb([hip, knee, foot]: Bone, fill: string, sock: string, size: number) {
  const taper = (a: number[], b: number[], from: number, to: number) => { const long = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (b[1] - a[1]) / long, y = (a[0] - b[0]) / long; return `M${(a[0] + x * from).toFixed(1)} ${(a[1] + y * from).toFixed(1)}L${(b[0] + x * to).toFixed(1)} ${(b[1] + y * to).toFixed(1)}L${(b[0] - x * to).toFixed(1)} ${(b[1] - y * to).toFixed(1)}L${(a[0] - x * from).toFixed(1)} ${(a[1] - y * from).toFixed(1)}Z`; };
  const part = (t: number) => [knee[0] + (foot[0] - knee[0]) * t, knee[1] + (foot[1] - knee[1]) * t], turn = Math.atan2(knee[0] - foot[0], foot[1] - knee[1]) * 180 / Math.PI;
  return `<g fill="${fill}" stroke="${fill}" stroke-width="3" stroke-linejoin="round"><path d="${taper(hip, knee, 17 * size, 7 * size)}"/><path d="${taper(knee, foot, 6.5 * size, 4.6 * size)}"/><path d="${round(hip[0], hip[1], 16 * size)}${round(knee[0], knee[1], 6.4 * size)}"/></g><path d="${taper(part(.62), foot, 6.6 * size, 6.4 * size)}" fill="${sock}"/>${put(foot[0], foot[1], size, `<path d="M-8 -3H8L12 11H-9Z" fill="#2b1a10" stroke="#2b1a10" stroke-width="2" stroke-linejoin="round"/>`, turn * .7)}`;
}
const jingle = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="8" fill="url(#gold)" stroke="#9a6206" stroke-width="2"/><circle cx="${x - 2.5}" cy="${y - 3}" r="2.2" fill="#fff8d8"/>`;
const EMOJI_FONT = "Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif";
export const DEER = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320"><g transform="translate(320 0) scale(-1 1)"><text x="160" y="280" text-anchor="middle" font-size="290" font-family="${EMOJI_FONT}">🦌</text></g></svg>`;
const APPLE = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform), PITCH = APPLE ? 208 : 192, REACH = APPLE ? 260 : 232, RING = APPLE ? [148, 181] : [140, 152];
const apple = (emoji: string, turned = true) => `<g${turned ? ` transform="translate(320 0) scale(-1 1)"` : ""}><text x="160" y="272" text-anchor="middle" font-size="300" font-family="${EMOJI_FONT}">${emoji}</text></g>`;
const strap = (d: string, wide: number) => stroke(d, "#5c060c", wide + 2) + stroke(d, "#b5161f", wide) + `<g transform="translate(-.5 -1)">${stroke(d, "#e4575a", wide * .4, `opacity=".45" filter="url(#s1)"`)}</g>`;
const brass = (x: number, y: number, size: number) => `<circle cx="${x}" cy="${y}" r="${size}" fill="url(#brass)" stroke="#7a4a04" stroke-width="1.2"/>${stroke(`M${x - size * .5} ${y + size * .4}H${x + size * .5}`, "#6b3f02", 1.6)}`;

function stag(rudolph: boolean) {
  return `<g transform="translate(-9 43) scale(.82)">${apple("🦌")}
  <clipPath id="rug"><path d="M106 124C126 131 148 134 170 131C176 148 177 166 174 182C152 189 126 188 105 181C101 162 102 142 106 124Z"/></clipPath><path d="M106 127C126 133 148 136 170 133C176 148 177 166 174 182C152 189 126 188 105 181C101 162 102 144 106 127Z" fill="url(#cloth)" stroke="#5c060c" stroke-width="1.5"/><g clip-path="url(#rug)"><path d="M100 176C126 184 152 185 180 177" fill="none" stroke="#8a5604" stroke-width="11"/><path d="M100 176C126 184 152 185 180 177" fill="none" stroke="url(#trim)" stroke-width="8"/><ellipse cx="138" cy="142" rx="30" ry="7" fill="#ff9a8c" opacity=".55" filter="url(#s4)"/><path d="M101 124V190" stroke="#4d0308" stroke-width="12" opacity=".45" filter="url(#s4)"/></g>
  ${strap("M183 134C192 158 193 188 188 212", 8)}${strap("M190 168C212 178 236 174 254 158", 7)}${strap("M221 124C230 143 248 151 265 138", 10)}${strap("M279 82C275 90 275 97 279 103", 4)}${strap("M276 92C264 95 250 90 240 76", 3)}
  ${brass(191, 168, 7)}${brass(229, 146, 8.5)}${brass(246, 153, 9)}${brass(262, 147, 8.5)}${rudolph ? `<circle cx="299" cy="92" r="11" fill="url(#berry)"/><ellipse cx="295.5" cy="87.5" rx="3.4" ry="2.4" fill="#fff" opacity=".85"/>` : ""}</g>`;
}

function deer(pose: number, rudolph: boolean) {
  const { far, near } = GALLOP[pose], back = "M160 66C163 50 180 44 187 14M177 41C188 40 197 35 202 24M168 51C166 41 166 32 170 21", horn = "M148 66C142 48 122 44 113 13M124 40C113 40 103 35 98 25M136 50C138 40 138 31 134 20";
  return `${far.map(d => limb(d, "url(#far)", "#c9b08e", .92)).join("")}${solid("M30 172C14 170 2 156 5 142C17 136 33 147 40 160Z", "#fff6e8", "#b98a5c", 5)}
  ${stroke(back, "#5f3a1a", 12)}${stroke(back, "#b98850", 7)}${solid(TRUNK, "url(#fur)", "#5a2f12")}<path d="M58 216C80 204 112 206 142 204C128 217 106 213 89 211C76 210 66 214 58 216Z" fill="#f4dcbc" opacity=".9" filter="url(#s2)"/>
  ${near.map(d => limb(d, "url(#near)", "#fff1dc", 1)).join("")}
  ${solid("M60 145C78 149 96 148 110 141C115 159 113 180 107 194C92 199 74 199 59 195C54 179 54 160 60 145Z", "url(#red)", "#7d0714", 8)}${stroke("M57 190C74 195 92 195 108 189", "#a86a06", 10)}${stroke("M57 190C74 195 92 195 108 189", "#ffd45e", 6)}
  ${solid("M136 126C150 132 166 130 176 122C184 140 182 160 172 178L166 170L160 192L151 179L142 194L138 176L128 180C126 160 128 142 136 126Z", "url(#ruff)", "#c09a70", 7)}
  <path d="M142 84C126 62 104 62 101 74C104 91 126 98 142 95Z" fill="#9a5f33" stroke="#5f3518" stroke-width="2.5"/><path d="M136 86C124 73 111 71 109 76C112 86 126 92 136 91Z" fill="#f0bda6"/>
  ${solid(HEAD, "url(#fur)", "#5a2f12", 8)}<path d="M184 93C196 92 210 98 211 109C211 122 199 129 185 128C174 127 169 119 171 109C173 100 177 94 184 93Z" fill="#fbe6c8"/><ellipse cx="152" cy="70" rx="14" ry="5" fill="#eeb67c" opacity=".7" filter="url(#s2)"/>
  ${stroke("M184 118C190 122 197 121 203 117", "#5a2f12", 3.5)}<ellipse cx="164" cy="91" rx="9" ry="10" fill="#fbe6c8"/><ellipse cx="165" cy="92" rx="7" ry="8.2" fill="#1a0f08"/><circle cx="162.5" cy="88.5" r="2.8" fill="#fff"/>
  ${stroke(horn, "#6b431f", 12)}${stroke(horn, "#cf9d62", 7)}
  ${rudolph ? `<circle cx="207" cy="103" r="13" fill="url(#red)" stroke="#a00f18" stroke-width="2"/><ellipse cx="203" cy="98" rx="4.5" ry="3.4" fill="#fff" opacity=".9"/>` : `<ellipse cx="206" cy="102" rx="8.5" ry="7" fill="#20130c"/><ellipse cx="203.5" cy="99" rx="2.6" ry="1.8" fill="#fff" opacity=".9"/>`}
  ${stroke("M130 130C142 143 162 145 177 134", "#9d0d19", 15)}${stroke("M130 130C142 143 162 145 177 134", "#e3262c", 11)}${jingle(138, 144)}${jingle(155, 149)}${jingle(171, 145)}`;
}

function beard() {
  const shape = "M-42 84C-52 124 -40 178 1 186C42 178 54 124 44 84C41 101 34 108 22 108C10 108 -8 108 -20 108C-32 108 -39 101 -42 84Z", strands = Array.from({ length: 85 }, (_, i) => { const t = (i * 38 % 85) / 84, row = (i * 53 % 17) / 16, x = -40 + t * 82, y = 112 + row * 52 - Math.abs(t - .5) * 34, bend = (t - .5) * -10; return stroke(`M${x.toFixed(1)} ${y.toFixed(1)}q${(bend * .2).toFixed(1)} 11 ${bend.toFixed(1)} ${(21 - Math.abs(t - .5) * 10).toFixed(1)}`, i % 3 ? "#ffffff" : "#c3c8d2", i % 3 ? 2.2 : 1.5, `opacity="${i % 3 ? .95 : .7}"`); }).join("");
  return `<path d="${shape}" fill="#8a909c" opacity=".5" transform="translate(0 3)" filter="url(#s4)"/>${solid(shape, "url(#snow)", "#9aa1ae", 6)}<clipPath id="hair"><path d="${shape}"/></clipPath><g clip-path="url(#hair)">${strands}</g>`;
}
const LIP = "M1 105C-7 98 -30 100 -42 112C-34 124 -10 126 1 117C12 126 36 124 44 112C32 100 9 98 1 105Z";
function claus(who: "santa" | "mrs") {
  return `${solid("M-60 250C-66 184 -44 150 0 150C44 150 66 184 60 250Z", "url(#cloth)", "#5c060c")}<ellipse cx="-22" cy="176" rx="26" ry="9" fill="#ff8a80" opacity=".4" filter="url(#s4)"/>
  ${who === "santa" ? `<path d="M1 172V250" stroke="#eef0f4" stroke-width="15"/><path d="M8 172V250" stroke="#aab0bc" stroke-width="3" opacity=".6" filter="url(#s1)"/>` : ""}<g transform="translate(-76 6) scale(.48)">${apple(who === "santa" ? "🎅" : "🤶")}</g>
  ${who === "santa" ? `${beard()}<path d="M-8 121C-3 127 5 127 10 121C8 133 -6 133 -8 121Z" fill="#5a1a12"/>${solid(LIP, "#ffffff", "#a6acb8", 5)}` : ""}`;
}
const CAP = "M-47 88C-50 46 -28 18 2 18C32 18 50 46 47 88Z", HAT = "M-47 88C-62 72 -74 58 -70 40C-50 8 -8 4 19 21C39 35 47 60 47 88Z";
function rider(who: "santa" | "mrs") {
  const eyes = [-15, 15].map(x => `<ellipse cx="${x}" cy="107" rx="8.5" ry="7" fill="#fff8e6"/><circle cx="${x + 1}" cy="107" r="6" fill="#3a1d08"/><circle cx="${x - 1}" cy="104.5" r="2" fill="#fff"/>`).join("");
  const face = `<ellipse cx="0" cy="112" rx="42" ry="42" fill="url(#skin)" stroke="#c98408" stroke-width="2.5"/>`, nose = `<ellipse cx="1" cy="119" rx="7.5" ry="6.5" fill="#ffd75a" stroke="#d99a14" stroke-width="2"/>`;
  return `${solid("M-60 250C-66 184 -44 150 0 150C44 150 66 184 60 250Z", "url(#red)", "#7d0714")}${who === "mrs" ? solid("M-52 118C-60 78 -30 66 0 66S60 78 52 118C52 142 40 150 34 146C38 120 30 100 0 96C-30 100 -38 120 -34 146C-40 150 -52 142 -52 118Z", "url(#snow)", "#8f97a6") : ""}${face}${eyes}
  ${who === "santa" ? `${solid("M-43 108C-54 150 -32 188 0 190C32 188 54 150 43 108C38 122 28 126 18 124C8 122 -8 122 -18 124C-28 126 -38 122 -43 108Z", "url(#snow)", "#8f97a6")}<path d="M-10 139C-4 146 6 146 12 139C10 150 -8 150 -10 139Z" fill="#5a1a12"/>${solid("M1 126C-8 120 -26 124 -32 138C-20 142 -6 140 1 133C8 140 22 142 34 138C28 124 10 120 1 126Z", "#ffffff", "#9aa2b0", 5)}`
    : `<path d="M-15 130C-5 134 7 134 17 130C15 144 -13 144 -15 130Z" fill="#33120a"/><g fill="#ffffff30" stroke="#8c8a88" stroke-width="3"><circle cx="-15" cy="108" r="12.5"/><circle cx="16" cy="108" r="12.5"/></g>`}${nose}
  ${solid(who === "mrs" ? CAP : HAT, "url(#red)", "#7d0714")}<ellipse cx="4" cy="34" rx="22" ry="7" fill="#ff9a90" opacity=".7" filter="url(#s4)"/>${solid("M-52 84C-56 72 -46 68 -34 70C-12 66 14 66 36 70C50 68 58 74 53 86C54 98 44 100 34 97C12 93 -12 93 -34 97C-46 100 -54 96 -52 84Z", "url(#snow)", "#8f97a6", 6)}${who === "santa" ? solid("M-84 46A15 15 0 1 1 -54 46A15 15 0 1 1 -84 46Z", "url(#snow)", "#8f97a6", 6) : ""}`;
}
const PAPER = [["#ffcf3f", "#d99512", "#e0242e"], ["#45c06f", "#1f8a45", "#ffe28a"], ["#5aaeff", "#1f6fd0", "#ffffff"], ["#ff6f7d", "#cf2742", "#ffe9a0"]];
const gift = (n: number) => { const [paper, edge, ribbon] = PAPER[n % PAPER.length]; return `${solid("M2 12H54V58H2Z", paper, edge, 8)}<path d="M22 12H34V58H22Z" fill="${ribbon}"/><path d="M28 12C12 12 8 -4 18 -4C26 -3 28 6 28 12C28 6 30 -3 38 -4C48 -4 44 12 28 12Z" fill="${ribbon}" stroke="${edge}" stroke-width="2"/>`; };

const ball = (x: number, y: number, color: string) => `<circle cx="${x}" cy="${y}" r="7" fill="${color}"/><circle cx="${x - 2}" cy="${y - 2.5}" r="2" fill="#fff" opacity=".85"/>`;
const star = (r: number) => solid(`M${Array.from({ length: 10 }, (_, i) => { const far = i % 2 ? r * .5 : r, turn = Math.PI * (i / 5 - .5); return `${(Math.cos(turn) * far).toFixed(1)} ${(Math.sin(turn) * far).toFixed(1)}`; }).join("L")}Z`, "url(#shine)", "#d98a08", r / 6);
const TREE = `<path d="M-10 -26H10V0H-10Z" fill="#7a4a26"/>${["M0 -126L64 -30C62 -14 -62 -14 -64 -30Z", "M0 -164L50 -80C46 -64 -46 -64 -50 -80Z", "M0 -192L35 -124C30 -110 -30 -110 -35 -124Z"].map(d => solid(d, "url(#pine)", "#0a4a1f")).join("")}${stroke("M-26 -116C-8 -106 14 -108 27 -120M-40 -72C-14 -58 18 -60 41 -76", "#ffd45e", 5)}${ball(-34, -34, "#e8323a")}${ball(4, -30, "#4aa3f5")}${ball(38, -36, "#ffcf3f")}${ball(-12, -84, "#ffcf3f")}${ball(22, -88, "#e8323a")}${ball(2, -134, "#4aa3f5")}<g transform="translate(0 -192)">${star(18)}</g>`;
const SNOWMAN = `${stroke("M-36 -58L-60 -84M36 -58L60 -84", "#6b4322", 6)}${solid("M-44 -40A44 42 0 1 1 44 -40A44 42 0 1 1 -44 -40Z", "url(#snow)", "#7f8ba0")}${solid("M-32 -100A32 31 0 1 1 32 -100A32 31 0 1 1 -32 -100Z", "url(#snow)", "#7f8ba0")}<g fill="#22201f"><circle cx="-10" cy="-106" r="4.5"/><circle cx="14" cy="-106" r="4.5"/><circle cx="2" cy="-48" r="4.5"/><circle cx="2" cy="-28" r="4.5"/></g>${stroke("M-7 -86C-1 -81 8 -81 13 -86", "#22201f", 3)}<path d="M2 -101L30 -94L3 -92Z" fill="#f58a24"/>${stroke("M-26 -74C-10 -66 12 -66 27 -74M18 -70L26 -46", "#dd2430", 11)}<path d="M-21 -166H21V-126H-21Z" fill="#2c2a2c"/><path d="M-21 -139H21V-129H-21Z" fill="#dd2430"/><path d="M-34 -129H34V-121H-34Z" fill="#2c2a2c"/>`;
const drift = (d: string, thick: number) => stroke(d, "#c3d0e0", thick + 3) + stroke(d, "#ffffff", thick);
const laden = (snow: number) => { const thick = 5 + Math.min(snow, 6) * 2.4; return snow ? drift([[5, -178, 30, -132], [17, -128, 44, -88], [24, -84, 57, -38]].map(([x, y, a, b]) => `M${x} ${y}L${a} ${b}M${-x} ${y}L${-a} ${b}`).join(""), thick) : ""; };
const BELL = `<circle cx="0" cy="45" r="7" fill="#b87608"/>${solid("M0 0C-14 2 -17 14 -18 27C-19 35 -26 37 -26 44H26C26 37 19 35 18 27C17 14 14 2 0 0Z", "url(#gold)", "#9a6206", 6)}<path d="M-9 10C-12 18 -12 26 -13 32" fill="none" stroke="#fff6d0" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;

export interface Sleigh { drawing: string; wide: number; places: (number | null)[]; seat: number }

export function sleigh(members: string[]): Sleigh {
  begin(); const parts = members.map(emoji => PARTS[bare(emoji)]), many = (part: Part, limit: number) => Math.min(parts.filter(one => one === part).length, limit);
  const team = many("deer", TEAM), gifts = many("gift", GIFTS), trees = many("tree", TREES), bells = many("bell", BELLS), stars = many("star", STARS), snow = parts.filter(part => part === "snow").length, pine = TREE + laden(snow), stacks = Math.ceil(gifts / 2);
  const order: Part[] = ["snowman", "mrs", "santa"], riders = parts.filter(part => order.includes(part)).slice(0, RIDERS).sort((a, b) => order.indexOf(a) - order.indexOf(b)), driver = riders.length > 0 && riders[riders.length - 1] !== "snowman";
  const rides = parts.includes("sled") || driver || (team > 0 && gifts + trees + bells + riders.length > 0);
  const at: Record<Part, (n: number) => number | null> = { santa: () => 0, mrs: () => 0, deer: () => 0, gift: () => 0, sled: () => 0, tree: () => 0, snowman: () => 0, bell: () => 0, star: () => 0, snow: () => null };
  let drawn = "", seat = 0, end = 0;
  if (rides) {
    const w = seat = Math.max(232, BACK + trees * WOOD + stacks * STACK + riders.length * SEAT + 74), load = BACK + trees * WOOD, chair = (n: number) => load + stacks * STACK + 40 + n * SEAT, hand = driver ? chair(riders.length - 1) + 78 : w - 24, front = w + 8;
    const body = `M26 136C8 136 2 154 10 170C22 196 20 238 56 252H${w - 56}C${w - 14} 250 ${w - 1} 216 ${w - 3} 190C${w - 6} 168 ${w - 28} 170 ${w - 31} 186C${w - 34} 201 ${w - 44} 206 ${w - 60} 206H98C70 204 72 168 58 149C50 138 38 134 26 136Z`;
    const runner = `M16 290H${w - 36}C${w + 2} 290 ${w + 12} 262 ${w - 6} 250`, rim = `M26 138C38 135 50 139 58 150C72 168 70 204 98 206H${w - 60}C${w - 44} 206 ${w - 34} 201 ${w - 31} 186C${w - 28} 172 ${w - 8} 170 ${w - 4} 188`, hung = (n: number) => bells < 2 ? w / 2 : 84 + n * Math.min(58, (w - 168) / (bells - 1));
    drawn = Array.from({ length: trees }, (_, n) => put(BACK + 34 + n * WOOD, 218, 1, pine)).join("") + Array.from({ length: gifts }, (_, n) => put(load - 4 + Math.floor(n / 2) * STACK, n % 2 ? 98 : 154, 1, gift(n))).join("") + riders.map((who, n) => who === "snowman" ? put(chair(n), 236, 1.12, SNOWMAN) : put(chair(n), 0, 1, (APPLE ? claus : rider)(who as "santa" | "mrs"))).join("")
      + [70, w - 74].map(x => stroke(`M${x} 250V288`, "#b87608", 9)).join("") + stroke(runner, "#8f5a04", 13) + stroke(runner, "#f3bd3c", 8) + solid(body, "url(#side)", "#4d030c", 12) + stroke(rim, "#a86a06", 10) + stroke(rim, "#ffd45e", 6) + (bells ? Array.from({ length: bells }, (_, n) => put(hung(n), 204, .92, BELL)).join("") : stroke(`M44 226H${w - 52}`, "#ffd45e", 4, `opacity=".9"`))
      + (snow ? drift(`M108 ${203 - Math.min(snow, 6) * 2}H${w - 70}`, 6 + Math.min(snow, 6) * 4) : "")
      + (driver ? `${stroke(`M${hand - 40} 184L${hand - 8} 190`, "#9d0d19", 27)}${stroke(`M${hand - 40} 184L${hand - 8} 190`, "#e3262c", 22)}${stroke(`M${hand - 9} 180V200`, "#ffffff", 10)}<circle cx="${hand + 4}" cy="190" r="12" fill="#2e2a2c"/>` : "");
    end = w + 16; Object.assign(at, { deer: (n: number) => front + n * PITCH, tree: (n: number) => BACK - 30 + n * WOOD, gift: (n: number) => load + Math.floor(n / 2) * STACK, bell: hung });
    const taken = [...riders]; for (const who of order) at[who] = n => { let seen = -1; const i = taken.findIndex(one => one === who && ++seen === n); return chair(Math.max(0, i)) - 60; };
    if (team) drawn += herd(team, front, `M${hand + 8} 188`, hand);
  } else {
    const wood = trees ? trees * 118 + 58 : 0, men = wood + (riders.length ? riders.length * 150 + 34 : 0), pile = men - (trees && gifts && !riders.length ? 34 : 0), ring = pile + stacks * 96, sky = ring + (bells ? bells * 146 + 12 : 0);
    drawn = Array.from({ length: trees }, (_, n) => put(88 + n * 118, 292, n % 2 ? 1.12 : 1.36, pine)).join("") + riders.map((_, n) => put(wood + 92 + n * 150, 292, 1.5, SNOWMAN)).join("") + Array.from({ length: gifts }, (_, n) => put(pile + Math.floor(n / 2) * 96, n % 2 ? 98 : 193, 1.7, gift(n))).join("") + Array.from({ length: bells }, (_, n) => put(ring + 79 + n * 146, 118, 2.4, `<g transform="rotate(${n % 2 ? -12 : 12})">${BELL}</g>`)).join("");
    end = sky; Object.assign(at, { tree: (n: number) => 20 + n * 118, snowman: (n: number) => wood + 20 + n * 150, gift: (n: number) => pile + Math.floor(n / 2) * 96, bell: (n: number) => ring + 6 + n * 146, deer: (n: number) => 14 + n * PITCH });
    if (team) { drawn += herd(team, 14, "", 0); end = 14 + (team - 1) * PITCH + REACH; }
  }
  if (rides && team) end = seat + 8 + (team - 1) * PITCH + REACH;
  const alone = !end, lead = (n: number) => alone ? 70 + n * 124 : end + 34 + n * 66;
  drawn += Array.from({ length: stars }, (_, n) => put(lead(n), alone ? 176 - (n % 2) * 40 : n % 2 ? 112 : 62, 1, star(alone ? 66 : n ? 26 : 36))).join("");
  at.star = n => lead(n) - (alone ? 66 : 36); const wide = Math.max(60, stars ? lead(stars - 1) + (alone ? 70 : 40) : end), seen: Partial<Record<Part, number>> = {}, limits: Partial<Record<Part, number>> = { deer: TEAM, gift: GIFTS, tree: TREES, bell: BELLS, star: STARS };
  const places = parts.map(part => { const n = seen[part] ?? 0; seen[part] = n + 1; const x = at[part](Math.min(n, (limits[part] ?? 99) - 1)); return x === null ? null : x / 320; });
  return { drawing: frame(DEFS, drawn, wide), wide: wide / 320, places, seat: seat / 320 };
}

function herd(team: number, front: number, from: string, hand: number) {
  const [across, high] = RING, collar = (n: number) => front + n * PITCH + across, rein = from || team > 1 ? `${from || `M${collar(0)} ${high}`}${Array.from({ length: team }, (_, n) => n || from ? `Q${(n ? collar(n) - PITCH / 2 : (hand + collar(0)) / 2).toFixed(0)} ${high + 30} ${collar(n)} ${high}` : "").join("")}` : "";
  return `${Array.from({ length: team }, (_, n) => `<g transform="translate(${front + n * PITCH} 0)">${APPLE ? stag(n === TEAM - 1) : deer(n % 2, n === TEAM - 1)}</g>`).join("")}${rein && stroke(rein, "#5d1a10", 5)}`;
}
