import { FINE, NONE, relief, sharpness } from "./relief";

export interface Sky { rain: number; sun: number; fire: number }
interface Drop { x: number; y: number; long: number; speed: number; near: number }
interface Spark { x: number; y: number; vx: number; vy: number; age: number; life: number; color: string; size: number }
interface Rocket { x: number; y: number; to: number; speed: number; colors: string[] }
const SHOWS = [["#ffd86b", "#fff3c4"], ["#ff6b81", "#ffc2cb"], ["#6bb8ff", "#d2ebff"], ["#7de495", "#e0ffe2"], ["#c79bff", "#f0e2ff"], ["#ff9f4a", "#ffe08a"]], BANDS = ["#f0453f", "#ff9a2b", "#ffdc3d", "#4cc264", "#3f9cf2", "#8a63e0"], LEAN = .12;

export function skies(canvas: HTMLCanvasElement, line: HTMLElement) {
  const pen = canvas.getContext("2d")!, still = matchMedia("(prefers-reduced-motion: reduce)");
  let now: Sky = { rain: 0, sun: 0, fire: 0 }, frame = 0, last = 0, wide = 0, high = 0, sharp = 1, lineStart = 0, lineSeen = 0, lineSlid = 0, top = new Float32Array(0), arc = 0, wait = 0, show = 0;
  let drops: Drop[] = [], sparks: Spark[] = [], rockets: Rocket[] = [];
  const any = (from: number, to: number) => from + Math.random() * (to - from), bow = () => now.rain > 0 && now.sun > 0;

  function syncLineMetrics() {
    lineStart = line.offsetLeft;
    lineSeen = line.clientWidth;
    lineSlid = line.scrollLeft;
  }

  function size() {
    syncLineMetrics();
    const w = Math.round(canvas.offsetWidth), h = Math.round(canvas.offsetHeight);
    if (!w || !h) return;
    const nextSharp = sharpness(canvas);
    if (w !== wide || h !== high || nextSharp !== sharp) {
      wide = w; high = h; sharp = nextSharp;
      canvas.width = Math.round(wide * sharp);
      canvas.height = Math.round(high * sharp);
    }
    pen.setTransform(canvas.width / wide, 0, 0, canvas.height / high, 0, 0);
  }

  function measure() { if (!now.rain) return; size(); if (wide && high) top = relief(line, high); }
  const drop = (anywhere: boolean): Drop => { const near = Math.random(); return { x: any(-6, wide + 14), y: anywhere ? any(-high, high) : any(-34, -8), long: 7 + near * 8, speed: 210 + near * 170, near }; };
  function burst({ x, y, colors }: Rocket) {
    const many = 52, reach = any(92, 128) * high / 84, turn = Math.random();
    for (let i = 0; i < many; i++) { const inner = i % 4 === 0, at = Math.PI * 2 * (i + turn) / many, speed = reach * (inner ? any(.35, .6) : any(.88, 1.06)); sparks.push({ x, y, vx: Math.cos(at) * speed, vy: Math.sin(at) * speed * .92, age: 0, life: any(1.15, 1.8), color: colors[inner ? 1 : 0], size: inner ? 1.6 : 2.1 }); }
  }
  const launch = () => { show++; rockets.push({ x: any(wide * .1, wide * .9), y: high + 4, to: any(high * .24, high * .5), speed: any(120, 150), colors: SHOWS[show % SHOWS.length] }); };

  function rainbow(step: number) {
    arc = bow() ? Math.min(1, arc + step / 1.5) : Math.max(0, arc - step / .5); if (!arc) return;
    const reach = 1 - (1 - arc) ** 3, by = high / 84, x = wide * .56, y = high + 138 * by, r = 206 * by; pen.lineWidth = 5.3 * by; pen.globalAlpha = .62;
    BANDS.forEach((color, i) => { pen.strokeStyle = color; pen.beginPath(); pen.arc(x, y, r - i * 5 * by, Math.PI * 1.22, Math.PI * (1.22 + .56 * reach)); pen.stroke(); }); pen.globalAlpha = 1;
  }
  function rain(step: number) {
    pen.lineCap = "round";
    for (const one of drops) {
      const from = one.y; one.y += one.speed * step; one.x -= one.speed * LEAN * step;
      const on = one.x > lineStart && one.x < lineStart + lineSeen ? top[Math.round((one.x - lineStart + lineSlid) * FINE)] ?? NONE : NONE, ground = one.near > .35 && from <= on && one.y > on ? on : high - 1;
      if (one.y > ground) { if (one.near > .3 && step) for (const side of [-1, 1]) sparks.push({ x: one.x, y: ground - .5, vx: side * any(8, 26), vy: -any(22, 46), age: 0, life: .26, color: "#5f82a6", size: .8 }); if (now.rain && drops.length <= wanted()) Object.assign(one, drop(false)); else one.y = NONE; continue; }
      pen.strokeStyle = "#587ca3"; pen.globalAlpha = .26 + one.near * .36; pen.lineWidth = .8 + one.near * .7; pen.beginPath(); pen.moveTo(one.x, one.y); pen.lineTo(one.x + one.long * LEAN, one.y - one.long); pen.stroke();
    }
    pen.globalAlpha = 1; drops = drops.filter(one => one.y < NONE);
  }
  function fire(step: number) {
    if (now.fire) { wait -= step; if (wait <= 0) { launch(); wait = any(.6, 1) / Math.min(now.fire, 4) ** .7; } }
    for (const one of rockets) { one.y -= one.speed * step; pen.strokeStyle = one.colors[1]; pen.lineWidth = 1.4; pen.globalAlpha = .9; pen.beginPath(); pen.moveTo(one.x, one.y); pen.lineTo(one.x, one.y + 8); pen.stroke(); if (one.y <= one.to) burst(one); }
    rockets = rockets.filter(one => one.y > one.to); pen.globalAlpha = 1;
  }
  function fly(step: number) {
    pen.lineCap = "round";
    for (const one of sparks) { one.age += step; const drag = Math.exp(-2.5 * step), wet = one.life < .5; if (!wet) { one.vx *= drag; one.vy *= drag; } one.vy += (wet ? 260 : 24) * step; one.x += one.vx * step; one.y += one.vy * step; const left = Math.max(0, 1 - one.age / one.life); pen.globalAlpha = Math.min(1, left * 1.7); pen.strokeStyle = one.color; pen.lineWidth = one.size * (.55 + left * .45); pen.beginPath(); pen.moveTo(one.x - one.vx * (wet ? .008 : .13), one.y - one.vy * (wet ? .008 : .13)); pen.lineTo(one.x, one.y); pen.stroke(); }
    pen.globalAlpha = 1; sparks = sparks.filter(one => one.age < one.life);
  }
  const wanted = () => bow() ? 14 : now.rain ? Math.min(120, 34 + now.rain * 22) : 0;
  function draw(step: number) { if (!wide || !high) return; pen.setTransform(canvas.width / wide, 0, 0, canvas.height / high, 0, 0); pen.clearRect(0, 0, wide, high); rainbow(step); rain(step); fire(step); fly(step); }
  function tick(time: number) { const step = Math.min(.05, (time - last) / 1000); last = time; draw(step); frame = arc || now.rain || now.fire || drops.length || sparks.length || rockets.length ? requestAnimationFrame(tick) : 0; }

  const onScroll = () => { lineSlid = line.scrollLeft; };
  line.addEventListener("scroll", onScroll, { passive: true });
  const resize = new ResizeObserver(() => { size(); if (now.rain) measure(); });
  resize.observe(canvas);

  return {
    measure,
    set(next: Sky) {
      const wetter = next.rain !== now.rain || next.sun !== now.sun, lit = next.fire > now.fire; now = next;
      if (!wide || !high) size();
      if (wetter) measure();
      if (still.matches) { size(); drops = Array.from({ length: wanted() }, () => drop(true)); sparks = []; if (now.fire) for (let i = 0; i < 3; i++) burst({ x: wide * (.3 + i * .24), y: high * (i % 2 ? .3 : .5), to: 0, speed: 0, colors: SHOWS[i] }); arc = bow() ? 1 : 0; for (const one of sparks) { one.x += one.vx * .4; one.y += one.vy * .4; one.age = .3; } draw(0); return; }
      if (lit) wait = Math.min(wait, .1);
      while (drops.length < wanted()) drops.push({ ...drop(true), y: any(-high * 1.6, -4) });
      if (!frame && (now.rain || now.fire)) { last = performance.now(); frame = requestAnimationFrame(tick); }
    },
    stop() { cancelAnimationFrame(frame); frame = 0; resize.disconnect(); line.removeEventListener("scroll", onScroll); },
  };
}
