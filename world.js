/* world.js — 글자 탑 세우기, 이음매와 부서짐, 도구 일곱 가지, 목표 판정. 화면과 무관하다(노드에서도 그대로 돌아간다). */
import { Physics, Body, Piece, DT, area, centroid } from "./physics.js";
import { glyph, readAs, ok } from "./glyph.js";
export { DT };
/* den 밀도, fr 마찰, re 튕김, str 이음매가 견디는 충격, shard 이만큼 세게 맞으면 획도 조각난다 */
export const MAT = { wood: { den: 0.7, fr: 0.5, re: 0.12, str: 1.0 }, glass: { den: 1, fr: 0.35, re: 0.05, str: 0.42, shard: 0.8 }, stone: { den: 2.2, fr: 0.62, re: 0.02, str: 5 }, jelly: { den: 0.75, fr: 0.8, re: 0.62, str: 9 }, ice: { den: 0.9, fr: 0.035, re: 0.05, str: 0.9, shard: 2.2 }, gold: { den: 1.3, fr: 0.5, re: 0.05, str: 2.6 }, plank: { den: 0.6, fr: 0.6, re: 0.02 }, base: { den: 1, fr: 0.7, re: 0.02 }, iron: { den: 9, fr: 0.35, re: 0.05 } };
export const TOOLS = ["ball", "drop", "pop", "mag", "saw", "wind", "flip"], U = 1.2, LEAD = 0.13, MAXP = 340;
const hyp = Math.hypot, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* 두 다각형 사이의 가장 가까운 두 점 */
function near(a, b) { let best = 1e9, bx = 0, by = 0; const go = (p, q) => { for (let i = 0; i < p.length; i += 2) for (let j = 0; j < q.length; j += 2) { const k = (j + 2) % q.length, ex = q[k] - q[j], ey = q[k + 1] - q[j + 1], t = clamp(((p[i] - q[j]) * ex + (p[i + 1] - q[j + 1]) * ey) / (ex * ex + ey * ey), 0, 1), x = q[j] + ex * t, y = q[j + 1] + ey * t, d = hyp(x - p[i], y - p[i + 1]); if (d < best - 1e-6) { best = d; bx = (x + p[i]) / 2; by = (y + p[i + 1]) / 2; } else if (d < best + 1e-6) { bx = (bx + (x + p[i]) / 2) / 2; by = (by + (y + p[i + 1]) / 2) / 2; } } }; go(a, b); go(b, a); return [best, bx, by]; }
const cut = (p, x, y, nx, ny) => { const o = []; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, a = (p[i] - x) * nx + (p[i + 1] - y) * ny, b = (p[j] - x) * nx + (p[j + 1] - y) * ny; if (a >= 0) o.push(p[i], p[i + 1]); if (a * b < 0) { const t = a / (a - b); o.push(p[i] + (p[j] - p[i]) * t, p[i + 1] + (p[j + 1] - p[i + 1]) * t); } } return o; };

export class World {
  /** stage = { rows:[{t, m, gold, ord, pin, sx, sy, y}], ped, move, goal } — rows는 위에서 아래 차례 */
  constructor(stage) {
    this.S = stage; this.ph = new Physics(); this.ph.onsub = (h) => this.sub(h); this.letters = []; this.pieces = []; this.fx = []; this.ev = []; this.seed = 12345; this.busy = false; this.t = 0; this.use = 0; this.stat = { loose: 0, best: 0 }; this.break = false; this.low = false; this.build(); this.settle();
  }
  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
  piece(poly, mat, info) { const p = new Piece(poly, { mat, ...MAT[mat], ...info, z: ((this.pieces.length * 37) % 11) / 11 - 0.5 }); this.pieces.push(p); return p; }
  rect(x0, y0, x1, y1, mat, o, info) { return this.ph.add(new Body([this.piece([x0, y0, x1, y0, x1, y1, x0, y1], mat, info)], o)); }
  build() {
    const S = this.S; this.floor = this.rect(-40, -2, 40, 0, "base", { fixed: true }, { hide: true }); let y0 = 0;
    if (S.ped) { const [w, h] = S.ped; this.ped = this.rect(-w / 2, S.move ? h - 0.35 : 0, w / 2, h, "base", S.move ? { kin: true } : { fixed: true }, { solid: true }); y0 = h; }
    const rows = [...S.rows].reverse(), wd = rows.map((r) => this.width(r)); let y = y0;
    rows.forEach((r, i) => { const h = U * (r.sy ?? 1); if (r.y !== undefined) y = r.y; let x = -wd[i] / 2 + (r.x || 0); [...r.t].forEach((ch, k) => { if (ch === " ") { x += 0.5; return; } const g = glyph(ch), sx = U * (r.sx ?? 1); this.letter(g, x, y, sx, h, r, k); x += g.w * sx + (r.gap ?? 0.05); });
      if (r.pad) for (const s of [-1, 1]) { const a = s * (wd[i] / 2 + 0.05), b = s * (r.pad / 2); if (Math.abs(b - a) > 0.15) this.rect(Math.min(a, b), y, Math.max(a, b), y + h, "plank", {}, { quad: true }); }
      y += h; const up = rows[i + 1]; if (up && up.y === undefined && !r.pin) { const w = Math.max(r.pad || wd[i], wd[i + 1]) + 0.1; this.rect(-w / 2 + (r.x || 0), y, w / 2 + (r.x || 0), y + LEAD, "plank"); y += LEAD; } });
    this.byRead = this.letters.slice().sort((a, b) => a.row - b.row || a.k - b.k); this.byRead.forEach((L, i) => (L.no = i)); this.top = y; this.half = Math.max(...this.pieces.filter((p) => p.L || p.mat === "plank").map((p) => Math.max(Math.abs(p.box[0]), Math.abs(p.box[2]))));
  }
  width(r) { let w = 0; for (const ch of r.t) w += (ch === " " ? 0.45 : glyph(ch).w * U * (r.sx ?? 1)) + (r.gap ?? 0.05); return w - (r.gap ?? 0.05); }
  letter(g, x, y, sx, sy, r, k) {
    const L = { g, ch: g.ch, i: this.letters.length, gold: r.gold?.includes(k), ord: r.ord?.[k], tgt: r.tgt?.includes(k), k, row: this.S.rows.indexOf(r), n: g.st.length, broken: 0 }, mat = L.gold ? "gold" : r.m || "wood"; L.mat = mat;
    L.ps = g.st.map((s) => this.piece(s.p.map((v, i) => (i % 2 ? y + v * sy : x + v * sx)), mat, { L, r: s.r, s: s.s, tone: (this.letters.length * 3 + (r.c || 0)) % 6 }));
    const seam = r.seam ?? 1, mk = (a, b, d) => { const q = { a, b, x: d[1] - a.x, y: d[2] - a.y, str: MAT[mat].str * (a.r !== b.r ? 0.7 : 1) * seam, hp: 1 }; a.bonds.push(q); b.bonds.push(q); }, W = L.ps.map((p) => p.p.map((v, i) => v + (i % 2 ? p.y : p.x)));
    const grp = L.ps.map((_, i) => i), find = (i) => (grp[i] === i ? i : (grp[i] = find(grp[i]))), rest = []; for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) { const d = near(W[i], W[j]), same = L.ps[i].r === L.ps[j].r; if (d[0] < (same ? 0.012 : 0.085) * U) { mk(L.ps[i], L.ps[j], d); grp[find(i)] = find(j); } else rest.push([d, i, j]); }
    rest.sort((a, b) => a[0][0] - b[0][0]); for (const [d, i, j] of rest) if (find(i) !== find(j)) { mk(L.ps[i], L.ps[j], d); grp[find(i)] = find(j); }
    if (r.pin) { const at = r.pin === true ? "auto" : r.pin; const c = at === "auto" ? L.ps.reduce((a, b) => (b.r === 1 && (a.r !== 1 || b.area > a.area) ? b : a)) : L.ps.find((p) => p.r + p.s === at); c.pin = r.pinStr ?? 7; }
    this.ph.add(new Body(L.ps, { fixed: !!r.pin })); this.letters.push(L);
  }
  /** 부서짐을 끈 채 가라앉힌 뒤, 도구를 쓸 때까지 그대로 멈춰 둔다 */
  settle() { const g = this.ph; const mv = this.S.move; for (let i = 0; i < 240; i++) { g.step(); this.base(); if (g.still > 20) break; } for (const b of g.bodies) b.vx = b.vy = b.w = 0; this.start = this.letters.map((L) => ({ x: L.ps[0].b.x, y: L.ps[0].b.y, })); this.break = true; this.ok = this.letters.every((L) => Math.abs(L.ps[0].b.a) < 0.12); this.ph.n = 0; this.t = 0; if (mv) this.live = true; for (const p of this.pieces) { p.hx = p.x; p.hy = p.y; } }
  base() { for (const c of this.ph.cs) c.base += (c.imp - c.base) * 0.25; }
  /* ---------- 부서짐 ---------- */
  hit(p, S, x, y, depth = 0) {
    if (!this.break || S <= 0 || !p.alive || !p.L) return; const M = MAT[p.mat]; let any = false; if (p.pin && S > p.pin) { p.pin = 0; any = true; this.dirty.add(p.b); }
    for (const b of [...p.bonds]) { const k = S / b.str; if (k > 0.45) { b.hp -= k; if (b.hp <= 0) { this.unbond(b); any = true; } } if (depth < 1 && b.hp > 0) { const o = b.a === p ? b.b : b.a; this.hit(o, S * 0.45, x, y, depth + 1); } }
    if (M.shard && S > M.shard && !p.pin && p.area > 0.014 && (p.gen || 0) < 2 && this.pieces.length < (this.low ? 170 : MAXP)) this.crack.push([p, x, y, S]); return any;
  }
  unbond(b) { if (b.dead) return; b.dead = true; for (const p of [b.a, b.b]) { const i = p.bonds.indexOf(b); if (i >= 0) p.bonds.splice(i, 1); this.dirty.add(p.b); } this.ev.push({ k: "crack", m: b.a.mat, x: b.a.x, y: b.a.y, s: 1 }); const L = b.a.L; if (!L.broken) { L.broken = this.t || DT; this.ev.push({ k: "letter", L }); } }
  split() { // 이음매가 끊긴 물체를 연결된 덩어리끼리 나눈다
    for (const b of this.dirty) { if (!this.ph.bodies.includes(b)) continue; const seen = new Set(), comps = []; for (const p of b.ps) { if (seen.has(p) || !p.alive) continue; const st = [p], c = []; seen.add(p); while (st.length) { const q = st.pop(); c.push(q); for (const e of q.bonds) { const o = e.a === q ? e.b : e.a; if (!seen.has(o)) { seen.add(o); st.push(o); } } } comps.push(c); } const pin = (c) => c.some((p) => p.pin > 0); if (comps.length === 1 && (!b.fixed || pin(comps[0])) && comps[0].length === b.ps.length) continue; comps.sort((x, y) => y.reduce((s, p) => s + p.area, 0) - x.reduce((s, p) => s + p.area, 0)); if (!comps.length) { this.ph.remove(b); continue; }
      const { x, y, a, vx, vy, w } = b, main = comps[0]; const mk = (c, B) => { B.vx = vx - w * (B.y - y); B.vy = vy + w * (B.x - x); B.w = w; }; b.ps = main; b.fixed = pin(main); b.refit(); mk(main, b); for (const c of comps.slice(1)) { const n = new Body(c, { a, fixed: pin(c), wob: b.wob }); if (!n.fixed) { mk(c, n); n.w += (this.rnd() - 0.5) * 1.6; } this.ph.add(n); this.stat.loose += c.length; } } this.dirty.clear();
  }
  shatter() { for (const [p, x, y, S] of this.crack) { if (!p.alive || !this.ph.bodies.includes(p.b)) continue; const b = p.b; for (const e of [...p.bonds]) this.unbond(e); const w = [...p.w]; let bits = [w]; const n = S > MAT[p.mat].shard * 2.4 ? 2 : 1; for (let i = 0; i < n; i++) bits = bits.flatMap((q) => { const [cx, cy, a] = centroid(q); if (a < 0.008) return [q]; let mx = 0, dx = 1, dy = 0; for (let j = 0; j < q.length; j += 2) { const d = hyp(q[j] - cx, q[j + 1] - cy); if (d > mx) { mx = d; dx = (q[j] - cx) / d; dy = (q[j + 1] - cy) / d; } } const t = (this.rnd() - 0.5) * 1.3, nx = dx * Math.cos(t) - dy * Math.sin(t), ny = dx * Math.sin(t) + dy * Math.cos(t), k = (this.rnd() - 0.5) * mx * 0.5, A = cut(q, cx + nx * k, cy + ny * k, nx, ny), B = cut(q, cx + nx * k, cy + ny * k, -nx, -ny); return A.length > 5 && B.length > 5 && area(A) > 0.003 && area(B) > 0.003 ? [A, B] : [q]; });
      if (bits.length < 2) continue; p.alive = false; p.dead = this.t; b.ps = b.ps.filter((q) => q !== p); if (b.ps.length) { b.refit(); this.dirty.add(b); } else this.ph.remove(b); for (const q of bits) { const clean = this.tidy(q); if (!clean) continue; const c = this.piece(clean, p.mat, { bit: true, gen: (p.gen || 0) + 1, tone: p.tone, L: p.L, born: this.ph.n }); c.z = p.z; const B = new Body([c]); B.vx = b.vx - b.w * (B.y - b.y) + (this.rnd() - 0.5) * 1.5; B.vy = b.vy + b.w * (B.x - b.x) + this.rnd() * 1.1; B.w = b.w + (this.rnd() - 0.5) * 6; this.ph.add(B); } this.stat.loose++; this.ev.push({ k: "crack", m: p.mat, x, y, s: Math.min(3, S), sh: 1 }); } this.crack.length = 0; }
  tidy(q) { const o = []; for (let i = 0; i < q.length; i += 2) { const j = o.length - 2; if (j < 0 || hyp(q[i] - o[j], q[i + 1] - o[j + 1]) > 0.006) o.push(q[i], q[i + 1]); } while (o.length > 4 && hyp(o[0] - o[o.length - 2], o[1] - o[o.length - 1]) <= 0.006) o.length -= 2; return o.length >= 6 && area(o) > 0.0012 ? o : null; }
  /* ---------- 한 걸음 ---------- */
  step() {
    this.dirty = this.dirty || new Set(); this.crack = this.crack || []; this.ev.length = 0; this.t += DT; const ph = this.ph; if (this.S.move && this.ped) { const { a, T } = this.S.move, w = (2 * Math.PI) / T, k = clamp(this.t / 2, 0, 1); this.ped.vx = a * w * Math.cos(this.t * w) * k; }
    for (const f of this.fx) this.act(f); if (this.out?.length) this.out = this.out.filter((p) => { const b = p.b; if (!p.alive || !this.touching(p)) { b.gz = 0; return false; } b.vx += (b.x < 0 ? -1 : 1) * 0.2; return true; }); ph.step();
    for (const c of ph.cs) { const S = c.imp - c.base * 1.6; if (c.vn < -0.5 && S > 0.08) { const m = c.m[0]; if (S > 0.25) this.ev.push({ k: "hit", m: c.A.mat === "base" || c.A.mat === "plank" || c.A.mat === "iron" ? c.B.mat : c.A.mat, x: m.x, y: m.y, s: S }); const rub = c.A.mat === "jelly" || c.B.mat === "jelly" ? 0.45 : 1; this.hit(c.A, S * rub, m.x, m.y); this.hit(c.B, S * rub, m.x, m.y); for (const p of [c.A, c.B]) if (p.mat === "jelly") p.b.wob = Math.min(1, p.b.wob + S * 0.12); } } this.base();
    if (this.crack.length) this.shatter(); if (this.dirty.size) this.split(); for (const b of ph.bodies) { b.fx = b.fy = 0; if (b.wob) b.wob *= 0.96; if (b.im && !b.tool && Math.abs(b.x) > 30) { ph.remove(b); for (const p of b.ps) p.alive = false; } }
    this.fx = this.fx.filter((f) => !f.done); this.age = (this.age || 0) + DT; if (this.busy && !this.fx.length && (ph.still > 24 || (this.S.move && this.quiet()) || this.age > 9)) { this.busy = false; this.stat.best = Math.max(this.stat.best, this.stat.loose); }
  }
  quiet() { let mv = 0; for (const b of this.ph.bodies) if (b.im) { const on = Math.abs(b.vx - this.ped.vx) < Math.abs(b.vx) ? this.ped.vx : 0; mv = Math.max(mv, hyp(b.vx - on, b.vy)); } this.qn = mv < 0.12 ? (this.qn || 0) + 1 : 0; return this.qn > 24; }
  /* ---------- 도구 ---------- */
  pick(x, y, r = 0.4) { let best = null, bd = r; for (const p of this.pieces) { if (!p.alive || !p.L || p.bit) continue; const w = p.w; let inn = true, d = 1e9; for (let i = 0; i < w.length; i += 2) { const j = (i + 2) % w.length, ex = w[j] - w[i], ey = w[j + 1] - w[i + 1]; if (ex * (y - w[i + 1]) - ey * (x - w[i]) < 0) inn = false; const t = clamp(((x - w[i]) * ex + (y - w[i + 1]) * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, hyp(w[i] + ex * t - x, w[i + 1] + ey * t - y)); } if (inn) d = 0; if (d < bd) { bd = d; best = p; } } return best; }
  /** 톱이 지나갈 이음매. a=(x,y)에서 (dx,dy)만큼 */
  joints(x, y, dx, dy) { const o = [], l = hyp(dx, dy) || 1e-6; for (const p of this.pieces) if (p.alive) for (const b of p.bonds) { if (b.a !== p) continue; const [jx, jy] = this.joint(b), t = clamp(((jx - x) * dx + (jy - y) * dy) / (l * l), 0, 1); if (hyp(x + dx * t - jx, y + dy * t - jy) < 0.085) o.push(b); } return o; }
  joint(b) { const c = Math.cos(b.a.b.a), s = Math.sin(b.a.b.a); return [b.a.x + c * b.x - s * b.y, b.a.y + s * b.x + c * b.y]; }
  fire(tool, a) {
    let { x, y, dx = 0, dy = 0 } = a; this.busy = true; this.age = 0; this.ph.still = 0; this.use++; this.stat.loose = 0; const f = { tool, x, y, dx, dy, t: 0 }, sg = dx < 0 ? -1 : 1; f.sg = sg; this.fx.push(f); const poly = (n, r) => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI)]).flat();
    if (tool === "ball") { f.L = 4.4; f.px = x - sg * 0.32; f.py = y + f.L; const th = 1.2; x = f.px - sg * f.L * Math.sin(th); y = f.py - f.L * Math.cos(th); f.b = this.ph.add(new Body([this.piece(poly(14, 0.42), "iron", { tool: "ball" })], { tool: true })); }
    if (tool === "drop") { const h = 0.42; y = Math.max(this.high() + 3.2, y + 3); f.b = this.ph.add(new Body([this.piece([x - h, y, x + h, y, x + h * 0.72, y + 0.8, x - h * 0.72, y + 0.8], "iron", { tool: "drop" })], { tool: true, vy: -5 })); }
    if (tool === "flip") { const g = this.top + (this.S.tools?.flip ? 1.4 : 0.6), w = this.half + 2.4; f.b = this.rect(-w, g, w, g + 0.3, "base", { fixed: true, tool: true }, { solid: true }); }
    if (tool === "mag") { f.p = this.pick(x, y); const l = hyp(dx, dy); if (l < 0.05) { f.dx = 0; f.dy = 1; } else { f.dx = dx / l; f.dy = dy / l; } if (!f.p) f.done = true; }
    if (tool === "saw") { const l = hyp(dx, dy), m = 2.4; if (l > m) { f.dx *= m / l; f.dy *= m / l; } }
  }
  high() { let h = 0; for (const p of this.pieces) if (p.alive && p.L) h = Math.max(h, p.box[3]); return h; }
  sub() { for (const f of this.fx) if (f.tool === "ball" && f.b && !f.cut) { const b = f.b, rx = b.x - f.px, ry = b.y - f.py, d = hyp(rx, ry); if (d > f.L - 0.002) { const nx = rx / d, ny = ry / d, v = b.vx * nx + b.vy * ny + (d - f.L) * 20; if (v > 0) { b.vx -= v * nx; b.vy -= v * ny; } } } }
  act(f) {
    f.t += DT; const ph = this.ph, gone = () => { if (f.b) { ph.remove(f.b); for (const p of f.b.ps) p.alive = false; } f.done = true; };
    if (f.tool === "ball" && (f.t > 2.6 || (f.t > 0.8 && (f.b.x - f.px) * f.sg > 2.4))) gone(); if (f.tool === "drop" && f.t > 2.4) gone();
    if (f.tool === "pop" && f.t >= 0.75) { f.done = true; this.boom(f.x, f.y, 1.75, 1); }
    if (f.tool === "saw" && f.t >= 0.35 && !f.cutd) { f.cutd = true; const j = this.joints(f.x, f.y, f.dx, f.dy); f.n = j.length; for (const b of j) this.unbond(b); this.ev.push({ k: "saw" }); f.done = true; }
    if (f.tool === "mag") { const p = f.p; if (!p?.alive) { f.done = true; return; } if (f.t >= 0.3) { if (!f.got) { f.got = true; p.pin = 0; for (const b of [...p.bonds]) this.unbond(b); this.dirty.add(p.b); this.split(); this.ev.push({ k: "mag" }); } const b = p.b, k = 26; b.fx = (f.dx * 5.5 - b.vx) * k; b.fy = (f.dy * 5.5 - b.vy) * k - ph.g; b.w *= 0.8; b.gz = Math.min(0.5, (b.gz || 0) + DT * 4); } if (f.t > 0.95) { f.done = true; this.out = [...(this.out || []), p]; } }
    if (f.tool === "wind") { const k = clamp(f.t / 0.25, 0, 1) * clamp((1.9 - f.t) / 0.3, 0, 1); for (const b of ph.bodies) { if (!b.im || b.tool) continue; let F = 0, T = 0; for (const p of b.ps) { const lo = Math.max(p.box[1], f.y - 0.75), hi = Math.min(p.box[3], f.y + 0.75); if (hi > lo) { const q = (hi - lo) * 9.5 * k; F += q; T += q * (f.y * 0 + (lo + hi) / 2 - b.y); } } if (F) { b.fx = (f.sg * F) / Math.max(b.m, 0.05); b.fx = clamp(b.fx, -34, 34) * clamp(1.4 - (b.vx * f.sg) / 11, 0, 1); b.w -= f.sg * clamp(T * b.iI, -40, 40) * DT; } } if (f.t > 1.9) f.done = true; }
    if (f.tool === "flip") { ph.g = f.t < 1.25 ? 13 : -15; if (f.t > 2) { ph.g = -15; gone(); } }
  }
  boom(x, y, R, pw) { this.ev.push({ k: "boom", x, y, s: 3 }); for (const p of [...this.pieces]) { if (!p.alive || p.b.tool || p.mat === "base") continue; const d0 = this.dist(p, x, y); if (d0 > R) continue; const k = 1 - d0 / R; if (p.L) this.hit(p, (p.mat === "jelly" ? 11 : 9) * pw * k * k, x, y); } this.shatter(); this.split(); for (const b of this.ph.bodies) { if (!b.im || b.tool) continue; for (const p of b.ps) { const d = hyp(p.x - x, p.y - y), k = 1 - d / (R + 0.3); if (k <= 0) continue; const j = 7.5 * pw * k * Math.min(p.area * p.den, 0.09 + p.area * 0.3), ux = (p.x - x) / (d + 0.05), uy = (p.y - y) / (d + 0.05) + 0.25; b.push(j * ux * 1.3, j * uy * 1.3, p.x, p.y); } } }
  dist(p, x, y) { const w = p.w; let inn = true, d = 1e9; for (let i = 0; i < w.length; i += 2) { const j = (i + 2) % w.length, ex = w[j] - w[i], ey = w[j + 1] - w[i + 1]; if (ex * (y - w[i + 1]) - ey * (x - w[i]) < 0) inn = false; const t = clamp(((x - w[i]) * ex + (y - w[i + 1]) * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, hyp(w[i] + ex * t - x, w[i + 1] + ey * t - y)); } return inn ? 0 : d; }
  /** 자석은 획을 앞쪽으로 빼내므로 다른 글자에 걸리지 않는다. 겹친 채로 놓이면 벗어날 때까지 앞에 둔다 */
  touching(p) { return this.pieces.some((q) => q !== p && q.alive && q.b !== p.b && !q.b.fixed && q.box[0] < p.box[2] && q.box[2] > p.box[0] && q.box[1] < p.box[3] && q.box[3] > p.box[1]); }
  /* ---------- 판정 ---------- */
  /** 글자마다 지금 읽히는 글자. 기울었거나 읽을 수 없으면 null. 이음매가 끊겼어도 제자리에 있는 획은 눈에 보이는 대로 붙어 있는 것으로 읽는다 */
  read(L) { const g = new Map(); for (const p of L.ps) if (p.alive && !p.bit) { const o = g.get(p.b) || []; o.push(p); g.set(p.b, o); } let best = null, ba = 0; for (const [b, o] of g) { const a = o.reduce((s, p) => s + p.area, 0); if (a > ba) { ba = a; best = [b, o]; } } if (!best) return null; let a = best[0].a % (2 * Math.PI); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; if (Math.abs(a) > 0.4) return null; const q = best[1][0], c = Math.cos(a), n = Math.sin(a), still = L.ps.filter((p) => { if (!p.alive || p.b === best[0]) return false; const dx = p.hx - q.hx, dy = p.hy - q.hy, e = Math.sin((p.b.a - best[0].a) / 1); return hyp(q.x + c * dx - n * dy - p.x, q.y + n * dx + c * dy - p.y) < 0.13 && Math.abs(e) < 0.25; }); return readAs(L.g, [...best[1], ...still].map((p) => ({ r: p.r, s: p.s }))); }
  text(at) { return this.byRead.filter((_, i) => !at || at.includes(i)).map((L) => this.read(L) ?? "▢").join(""); }
  /** 받침에서 벗어나거나 원래 높이보다 크게 내려온 글자 수 */
  fallen() { return this.letters.filter((L, i) => { const p = L.ps.find((q) => q.alive) || null; return !p || p.b.y < this.start[i].y - 0.8; }).length; }
  tall(skip) { let h = 0; for (const p of this.pieces) if (p.alive && p.L && !p.L.gold && !skip?.includes(p.L.no)) h = Math.max(h, p.box[3]); return h; }
  /** 목표를 하나씩 확인한다: { done, fail, parts:[{k, ok, n, m, h, now}] } */
  judge() {
    const r = { done: true, fail: null, parts: [] }, B = this.byRead; for (const G of this.S.goal) { const q = { k: G.k, n: 0, m: 0, ok: false };
      if (G.k === "line") { q.h = this.tall(G.skip); q.ok = q.h < G.y; q.y = G.y; }
      if (G.k === "smash") { const T = B.filter((L) => !L.gold && (!G.rows || G.rows.includes(L.row))); q.m = T.length; q.n = T.filter((L) => L.broken).length; q.ok = q.n === q.m; }
      if (G.k === "gold") { const T = B.filter((L) => L.gold); q.m = T.length; q.n = T.filter((L) => !L.broken).length; q.ok = q.n === q.m; if (!q.ok) r.fail = "gold"; }
      if (G.k === "order") { const T = B.filter((L) => L.ord), mx = Math.max(...T.map((L) => L.ord)); q.m = mx; const at = []; for (let k = 1; k <= mx; k++) { const g = T.filter((L) => L.ord === k); at.push({ all: g.every((L) => L.broken), any: g.some((L) => L.broken), lo: Math.min(...g.map((L) => L.broken || 1e9)), hi: Math.max(...g.map((L) => L.broken || 0)) }); } while (q.n < mx && at[q.n].all) q.n++; for (let k = 1; k < mx; k++) if (at[k].any && (!at[k - 1].all || at[k].lo < at[k - 1].hi)) r.fail = "order"; q.ok = q.n === mx; }
      if (G.k === "read") { q.now = this.text(G.at); q.to = G.to; q.ok = q.now === G.to; }
      if (!q.ok) r.done = false; r.parts.push(q); } if (r.fail) r.done = false; return r;
  }
  /** 바꿔 읽어야 할 획 말고는 아무 글자도 부서지지 않았는가 */
  clean() { const G = this.S.goal.find((g) => g.k === "read"); if (!G) return true; const from = [...this.S.from], to = [...G.to]; return this.byRead.every((L, i) => { const k = G.at ? G.at.indexOf(i) : i; return k >= 0 && from[k] !== to[k] ? L.ps.every((p) => p.alive) : !L.broken; }); }
}
export { glyph, ok, readAs };
