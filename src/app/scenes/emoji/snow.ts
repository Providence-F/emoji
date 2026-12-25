import { FINE, relief, sharpness } from "./relief";

interface Flake { x: number; y: number; r: number; speed: number; turn: number; sway: number; lands: boolean }

const SHADE = "rgb(84 112 150 / .78)";
export interface Snow { amount: number; flakes: Flake[]; depth: Float32Array; bank: Float32Array; left: number; gust: number }

export function snowfall(canvas: HTMLCanvasElement, line: HTMLElement, { shade = SHADE, deep = 26, words = 1 } = {}) {
  const page = canvas.getContext("2d")!, layer = document.createElement("canvas"), pen = layer.getContext("2d")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  let amount = 0, frame = 0, last = 0, wide = 0, high = 0, sharp = 1, unit = 1, loose = Infinity, gust = 0, flakes: Flake[] = [];
  let lineStart = 0, lineSeen = 0, lineSlid = 0;
  let top = new Float32Array(0), depth = new Float32Array(0), most = new Float32Array(0), floor = new Float32Array(0), bank = new Float32Array(0), full = new Float32Array(0), lying = new Float32Array(0);

  function syncLineMetrics() {
    lineStart = line.offsetLeft;
    lineSeen = line.clientWidth;
    lineSlid = line.scrollLeft;
  }

  function size() {
    syncLineMetrics();
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    if (!w || !h || (w === wide && h === high)) return;
    wide = w; high = h; sharp = sharpness(canvas);
    canvas.width = layer.width = Math.round(wide * sharp);
    canvas.height = layer.height = Math.round(high * sharp);
    const round = high / 2;
    floor = Float32Array.from({ length: wide }, (_, x) => { const in_ = Math.max(0, round - Math.min(x + .5, wide - x - .5)); return round + Math.sqrt(round * round - in_ * in_); });
    bank = new Float32Array(wide);
  }

  function measure() {
    loose = Infinity; if (!amount) return;
    size(); if (!wide || !high) return;
    unit = Math.min(1, parseFloat(getComputedStyle(line).fontSize) / 32);
    const before = top, lay = depth; top = relief(line, high); const width = top.length; depth = new Float32Array(width); most = new Float32Array(width);
    for (let x = 0; x < width; x++) if (Math.abs(top[x] - before[x]) < 1.1) depth[x] = lay[x];
    const tall = Math.min(10, 1.2 + amount * 1.35) * unit, step = 2.6 / FINE;
    for (let from = 0; from < width; from++) {
      if (top[from] > high) continue;
      let to = from; while (to + 1 < width && Math.abs(top[to + 1] - top[to]) < step) to++;
      const long = (to - from + 1) / FINE, rise = Math.min(tall, .15 + long * .36);
      for (let x = from; x <= to; x++) { const near = Math.min(1, (Math.min(x - from, to - x) + .5) / FINE / (rise * 1.15)), k = FINE * 2, steep = Math.abs(top[Math.min(to, x + k)] - top[Math.max(from, x - k)]) / 4; most[x] = Math.min(rise * Math.sqrt(near * (2 - near)) / (1 + steep * .8), top[x] - 1); }
      from = to;
    }
    if (words < 1) { const start = line.getBoundingClientRect().left - line.scrollLeft, pictures = [...line.querySelectorAll("canvas, img")].map(one => one.getBoundingClientRect()); for (let x = 0; x < width; x++) { const at = start + x / FINE; if (!pictures.some(box => at >= box.left && at <= box.right)) most[x] *= words; } }
    full = Float32Array.from({ length: wide }, (_, x) => Math.min(deep, 3.5 + amount * 2.1) * unit * (.84 + .16 * Math.sin(x / 37) * Math.cos(x / 23)) * Math.min(1, Math.min(x, wide - x) / (high / 2)));
    if (still.matches) { depth.set(most); bank.set(full); draw(0); } else wake();
  }

  const lie = (heap: Float32Array, limit: Float32Array, at: number, reach: number, much: number, level?: Float32Array) => { for (let k = -reach; k <= reach; k++) { const x = at + k; if (x < 0 || x >= heap.length || (level && Math.abs(level[x] - level[at]) > 5)) continue; heap[x] = Math.min(Math.max(limit[x], 0), heap[x] + much * Math.exp(-3 * (k / reach) ** 2)); } };
  const fresh = (above: boolean): Flake => { const near = Math.random(); return { x: Math.random() * (wide + 20) - 10, y: above ? -16 - Math.random() * high : -4, r: (.8 + near * 1.5) * Math.max(.75, unit), speed: (17 + near * 21) * Math.max(.75, unit), turn: Math.random() * 7, sway: 3 + Math.random() * 6, lands: Math.random() < .8 }; };
  const soft = (heap: Float32Array, x: number, reach: number, level?: Float32Array) => { let sum = 0, all = 0; for (let k = -reach; k <= reach; k++) { const by = reach + 1 - Math.abs(k); all += by; if (x + k >= 0 && x + k < heap.length && !(level && Math.abs(level[x + k] - level[x]) > 3)) sum += heap[x + k] * by; } return sum / all; };

  function heaps(on: CanvasRenderingContext2D, first: number, end: number) {
    const start = lineStart - lineSlid, at = (one: number) => start + (one + .5) / FINE; on.fillStyle = "#fff";
    for (let x = first; x < end; x++) {
      if (!(lying[x] >= .12)) continue;
      let to = x; while (to + 1 < end && lying[to + 1] >= .12 && Math.abs(top[to + 1] - top[to]) < 2.6 / FINE) to++;
      on.beginPath(); on.moveTo(at(x) - .3, top[x] + .3); for (let one = x; one <= to; one++) on.lineTo(at(one), top[one] - lying[one]); on.lineTo(at(to) + .3, top[to] + .3); for (let one = to; one >= x; one -= 2) on.lineTo(at(one), top[one] + .4); on.fill(); x = to;
    }
  }

  const shaded = (on: CanvasRenderingContext2D, sheet: HTMLCanvasElement, dots: number) => { on.clearRect(0, 0, sheet.width, sheet.height); on.shadowColor = shade; on.shadowBlur = 2.1 * dots; on.shadowOffsetY = .25 * dots; on.drawImage(sheet, 0, 0); };

  function draw(step: number) {
    if (!wide || !high) return;
    pen.setTransform(sharp, 0, 0, sharp, 0, 0); pen.clearRect(0, 0, wide, high); pen.fillStyle = "#fff";
    if (lying.length !== depth.length) lying = new Float32Array(depth.length);
    const first = Math.max(0, Math.floor(lineSlid * FINE)), end = Math.min(depth.length, Math.floor((lineSlid + lineSeen) * FINE));
    for (let x = first; x < end; x++) lying[x] = top[x] < high ? soft(depth, x, FINE * 2, top) : 0;
    heaps(pen, first, end);
    const ground = pen.createLinearGradient(0, high - Math.max(8, 4 + amount * 2.1) * unit, 0, high); ground.addColorStop(0, "#fff"); ground.addColorStop(.4, "#fbfcfe"); ground.addColorStop(1, "#dde6f0"); pen.fillStyle = ground;
    pen.beginPath(); pen.moveTo(0, high); for (let x = 0; x <= wide; x += 2) { const on = Math.min(wide - 1, x); pen.lineTo(x, floor[on] - soft(bank, on, 12) + .6); } pen.lineTo(wide, high); pen.fill(); pen.fillStyle = "#fff";
    for (const flake of flakes) {
      const from = flake.y; flake.turn += step * 1.3; flake.y += flake.speed * step; flake.x += (Math.sin(flake.turn) * flake.sway + 3) * step;
      const under = Math.round((flake.x - lineStart + lineSlid) * FINE), on = flake.x > lineStart && flake.x < lineStart + lineSeen && under < loose ? top[under] - depth[under] : 1e4, x = Math.min(wide - 1, Math.max(0, Math.round(flake.x)));
      if (flake.lands && from <= on && flake.y > on) { lie(depth, most, under, Math.round(FINE * 5), (.7 + flake.r * .45) * (.8 + amount * .2), top); flake.y = 1e4; }
      else if (flake.y > floor[x] - bank[x]) { lie(bank, full, x, 22, (.4 + flake.r * .25) * (.8 + amount * .2)); flake.y = 1e4; }
      if (flake.y > high) { if (amount) Object.assign(flake, fresh(false)); continue; }
      pen.globalAlpha = .72 + flake.r * .12; pen.beginPath(); pen.arc(flake.x, flake.y, flake.r, 0, 7); pen.fill();
    }
    pen.globalAlpha = 1;
    shaded(page, layer, sharp);
  }

  function tick(now: number) {
    if (!seen) { frame = 0; return; }
    const passed = Math.min(.05, (now - last) / 1000), step = passed * (1 + gust); last = now; gust *= Math.exp(-passed / .5);
    if (!amount) { flakes = flakes.filter(flake => flake.y < high); const melt = Math.exp(-4 * step); let left = 0; for (const heap of [depth, bank]) for (let x = 0; x < heap.length; x++) { heap[x] *= melt; left = Math.max(left, heap[x]); } if (!flakes.length && left < .1) { frame = 0; page.clearRect(0, 0, canvas.width, canvas.height); return; } }
    else for (const [heap, limit] of [[depth, most], [bank, full]]) for (let x = 0; x < heap.length; x++) if (heap === depth && x >= loose) heap[x] *= Math.exp(-18 * step); else heap[x] += (limit[x] * .92 - heap[x]) * step * (heap[x] > limit[x] ? 1.5 : .4);
    draw(step); frame = requestAnimationFrame(tick);
  }

  const onScroll = () => { lineSlid = line.scrollLeft; };
  line.addEventListener("scroll", onScroll, { passive: true });
  const resize = new ResizeObserver(() => { if (amount) measure(); else size(); });
  resize.observe(canvas);
  let seen = true;
  const watch = new IntersectionObserver(all => { seen = all[all.length - 1].isIntersecting; if (seen && amount && !still.matches) wake(); });
  watch.observe(canvas);
  const wake = () => { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } };

  return {
    measure,
    shed(x: number) { loose = Math.min(loose, Math.max(0, Math.round(x * FINE))); },
    set(next: number) {
      if (next === amount) return;
      const began = !amount, held = loose; amount = next; gust = amount && began ? 5 : amount ? gust : 0; if (!amount) { if (still.matches) { depth.fill(0); bank.fill(0); draw(0); } else wake(); return; }
      measure(); loose = held; const many = still.matches ? 0 : Math.min(180, 30 + amount * 24); while (flakes.length < many) flakes.push(fresh(true)); flakes.length = many;
    },
    give(): Snow | null {
      if (!amount) return null;
      syncLineMetrics();
      const all = { amount, flakes, depth, bank, left: lineStart - lineSlid, gust }; amount = 0; gust = 0; flakes = []; depth = new Float32Array(depth.length); bank = new Float32Array(wide); lying.fill(0); cancelAnimationFrame(frame); frame = 0; page.clearRect(0, 0, canvas.width, canvas.height); return all;
    },
    take(all: Snow, x: number, y: number, by: number) {
      amount = all.amount; gust = all.gust; measure(); if (still.matches) return;
      for (let i = 0; i < depth.length; i++) depth[i] = Math.min(Math.max(0, most[i]), (all.depth[Math.round((i - x * FINE) / by)] ?? 0) * by);
      for (let i = 0; i < wide; i++) bank[i] = Math.min(full[i], all.bank[Math.round((i - x) / by + all.left)] ?? 0);
      flakes = all.flakes.map(flake => ({ ...flake, x: (flake.x - all.left) * by + x, y: flake.y * by + y })).filter(flake => flake.x > -4 && flake.x < wide + 4 && flake.y < high); draw(0);
    },
    stop() { cancelAnimationFrame(frame); frame = 0; watch.disconnect(); resize.disconnect(); line.removeEventListener("scroll", onScroll); },
  };
}
