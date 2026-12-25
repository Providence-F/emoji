/* The parts all our emoji are drawn from: light from above, and Apple's soft darker edge just inside the outline. */
export const lin = (id: string, ...stops: string[]) => `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1">${stops.map((color, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${color}"/>`).join("")}</linearGradient>`;
export const BLURS = [1, 2, 4].map(by => `<filter id="s${by}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${by}"/></filter>`).join("");
let clips = 0, own = -1;
/** Call before every picture, so the same picture always comes out the same. What was drawn while loading keeps its names. */
export const begin = () => { if (own < 0) own = clips; clips = own; };
export const solid = (d: string, fill: string, edge: string, wide = 9) => { const id = `k${clips++}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><path d="${d}" clip-path="url(#${id})" fill="none" stroke="${edge}" stroke-width="${wide}" opacity=".6" filter="url(#s2)"/>`; };
export const stroke = (d: string, color: string, wide: number, more = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
export const round = (x: number, y: number, r: number) => `M${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}Z`;
export const put = (x: number, y: number, size: number, what: string, turn = 0) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(1)}) scale(${size.toFixed(3)})">${what}</g>`;
export const frame = (defs: string, drawn: string, wide = 320) => `<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="320" viewBox="0 0 ${wide} 320"><defs>${BLURS}${defs}</defs>${drawn}</svg>`;
