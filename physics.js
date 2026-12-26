/* physics.js — 이 게임을 위해 직접 만든 2D 강체 물리. 볼록 다각형 조각을 묶어 한 물체로 움직인다.
 * 고정 시간 간격(1/60초를 넷으로 나눔), 순차 충격량 + 웜 스타팅 + 부드러운 접촉. 같은 입력이면 같은 결과가 나온다. */
export const DT = 1 / 60; const SUB = 4, H = DT / SUB, PUSH = 2.6;
const soft = (hz, z) => { const o = 2 * Math.PI * hz, a1 = 2 * z + H * o, a2 = H * o * a1, a3 = 1 / (1 + a2); return [o / a1, a2 * a3, a3]; }, [BIAS, MS, IS] = soft(30, 10);
export const area = (p) => { let a = 0; for (let i = 0, n = p.length; i < n; i += 2) { const j = (i + 2) % n; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } return a / 2; };
export function centroid(p) { let a = 0, x = 0, y = 0; for (let i = 0, n = p.length; i < n; i += 2) { const j = (i + 2) % n, c = p[i] * p[j + 1] - p[j] * p[i + 1]; a += c; x += (p[i] + p[j]) * c; y += (p[i + 1] + p[j + 1]) * c; } return [x / (3 * a), y / (3 * a), a / 2]; }
/** 조각: 자기 무게중심 기준의 다각형. ox, oy는 물체 안에서의 자리 */
export class Piece {
  constructor(poly, info = {}) { const [cx, cy, a] = centroid(poly); this.p = poly.map((v, i) => v - (i % 2 ? cy : cx)); this.area = a; let I = 0; const p = this.p, n = p.length; for (let i = 0; i < n; i += 2) { const j = (i + 2) % n, c = p[i] * p[j + 1] - p[j] * p[i + 1]; I += (c * (p[i] ** 2 + p[i] * p[j] + p[j] ** 2 + p[i + 1] ** 2 + p[i + 1] * p[j + 1] + p[j + 1] ** 2)) / 12; }
    this.I = I / a; this.x = cx; this.y = cy; this.ox = this.oy = 0; this.w = new Float64Array(n); this.nx = new Float64Array(n / 2); this.ny = new Float64Array(n / 2); this.box = [0, 0, 0, 0]; this.bonds = []; this.alive = true; this.den = 1; this.fr = 0.5; this.re = 0; Object.assign(this, info); }
}
export class Body {
  constructor(pieces, o = {}) { Object.assign(this, { x: 0, y: 0, a: 0, vx: 0, vy: 0, w: 0, dx: 0, dy: 0, da: 0, fixed: false, g: 1, kin: false, wob: 0, damp: 0 }, o); this.ps = pieces; this.refit(); }
  refit() { let m = 0, x = 0, y = 0; for (const p of this.ps) { const k = p.area * p.den; m += k; x += p.x * k; y += p.y * k; } this.x = x / m; this.y = y / m; const c = Math.cos(-this.a), s = Math.sin(-this.a); let I = 0; for (const p of this.ps) { const dx = p.x - this.x, dy = p.y - this.y; p.ox = c * dx - s * dy; p.oy = s * dx + c * dy; I += p.area * p.den * (p.I + dx * dx + dy * dy); p.b = this; } this.m = m; this.im = this.fixed || this.kin ? 0 : 1 / m; this.iI = this.fixed || this.kin ? 0 : 1 / I; this.sync(); }
  sync() { const c = Math.cos(this.a), s = Math.sin(this.a); for (const p of this.ps) { const w = p.w, q = p.p, px = (p.x = this.x + c * p.ox - s * p.oy), py = (p.y = this.y + s * p.ox + c * p.oy); let a0 = 1e9, a1 = 1e9, b0 = -1e9, b1 = -1e9; for (let i = 0; i < q.length; i += 2) { const X = (w[i] = px + c * q[i] - s * q[i + 1]), Y = (w[i + 1] = py + s * q[i] + c * q[i + 1]); if (X < a0) a0 = X; if (X > b0) b0 = X; if (Y < a1) a1 = Y; if (Y > b1) b1 = Y; } for (let i = 0, n = q.length; i < n; i += 2) { const j = (i + 2) % n, ex = w[j] - w[i], ey = w[j + 1] - w[i + 1], l = Math.hypot(ex, ey) || 1; p.nx[i >> 1] = ey / l; p.ny[i >> 1] = -ex / l; } p.box[0] = a0; p.box[1] = a1; p.box[2] = b0; p.box[3] = b1; } }
  push(jx, jy, x, y) { this.vx += jx * this.im; this.vy += jy * this.im; this.w += ((x - this.x) * jy - (y - this.y) * jx) * this.iI; }
}
/* 분리축: A의 변 가운데 가장 많이 떨어진 변 */
let se = 0; const sep = (A, B) => { let best = -1e9; const n = A.nx.length, w = B.w; for (let i = 0; i < n; i++) { const nx = A.nx[i], ny = A.ny[i], c = nx * A.w[2 * i] + ny * A.w[2 * i + 1]; let m = 1e9; for (let k = 0; k < w.length; k += 2) { const d = nx * w[k] + ny * w[k + 1] - c; if (d < m) m = d; } if (m > best) { best = m; se = i; } } return best; };
function collide(A, B, mar) {
  const sa = sep(A, B), ea = se; if (sa > mar) return null; const sb = sep(B, A), eb = se; if (sb > mar) return null;
  const flip = sb > sa + 0.002, R = flip ? B : A, I = flip ? A : B, e = flip ? eb : ea, nx = R.nx[e], ny = R.ny[e]; let k = 0, md = 1e9; for (let i = 0; i < I.nx.length; i++) { const d = I.nx[i] * nx + I.ny[i] * ny; if (d < md) { md = d; k = i; } }
  const rn = R.w.length, e2 = (2 * e + 2) % rn, x1 = R.w[2 * e], y1 = R.w[2 * e + 1], x2 = R.w[e2], y2 = R.w[e2 + 1], tx = -ny, ty = nx, k2 = (2 * k + 2) % I.w.length; let ax = I.w[2 * k], ay = I.w[2 * k + 1], bx = I.w[k2], by = I.w[k2 + 1], ia = 0, ib = 1;
  const lo = x1 * tx + y1 * ty, hi = x2 * tx + y2 * ty, clip = (l, sg) => { const da = sg * (ax * tx + ay * ty) - l, db = sg * (bx * tx + by * ty) - l; if (da < 0 && db < 0) return false; if (da < 0) { const t = da / (da - db); ax += (bx - ax) * t; ay += (by - ay) * t; ia += 2; } else if (db < 0) { const t = db / (db - da); bx += (ax - bx) * t; by += (ay - by) * t; ib += 2; } return true; };
  if (!clip(lo, 1) || !clip(-hi, -1)) return null; const c = x1 * nx + y1 * ny, pts = [], id = (flip ? 4096 : 0) + e * 256 + k * 8, sA = ax * nx + ay * ny - c, sB = bx * nx + by * ny - c;
  if (sA <= mar) pts.push([ax - (nx * sA) / 2, ay - (ny * sA) / 2, sA, id + ia]); if (sB <= mar) pts.push([bx - (nx * sB) / 2, by - (ny * sB) / 2, sB, id + ib]); if (!pts.length) return null; return { nx: flip ? -nx : nx, ny: flip ? -ny : ny, pts };
}
export class Physics {
  constructor() { this.bodies = []; this.g = -15; this.con = new Map(); this.n = 0; this.nid = 0; this.still = 0; this.onsub = null; }
  add(b) { for (const p of b.ps) if (p.id === undefined) p.id = this.nid++; this.bodies.push(b); return b; }
  remove(b) { const i = this.bodies.indexOf(b); if (i >= 0) this.bodies.splice(i, 1); }
  step() {
    const bs = this.bodies, ps = []; for (const b of bs) { const sp = (Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.w) * 0.6) * DT; for (const p of b.ps) { p.mar = 0.02 + sp; p.x0 = p.box[0] - p.mar; ps.push(p); } } ps.sort((a, b) => a.x0 - b.x0 || a.id - b.id);
    const con = new Map(), cs = []; for (let i = 0; i < ps.length; i++) { const A = ps[i], a = A.box, ba = A.b, end = a[2] + A.mar; for (let j = i + 1; j < ps.length; j++) { const B = ps[j]; if (B.x0 > end) break; const bb = B.b; if (ba === bb || (!ba.im && !bb.im) || (ba.gz && !bb.fixed) || (bb.gz && !ba.fixed)) continue; const q = B.box, m = A.mar + B.mar; if (a[1] - m > q[3] || q[1] - m > a[3]) continue; const P = A.id < B.id ? A : B, Q = P === A ? B : A, c = collide(P, Q, m); if (!c) continue; const key = P.id * 65536 + Q.id, old = this.con.get(key); con.set(key, c); cs.push(c); c.A = P; c.B = Q; c.base = old ? old.base : 0; c.age = old ? old.age + 1 : 0; c.fr = Math.sqrt(P.fr * Q.fr); c.re = Math.max(P.re, Q.re); c.imp = 0; c.vn = 0;
        const x = P.b, y = Q.b, iA = x.im, iB = y.im, jA = x.iI, jB = y.iI; c.m = c.pts.map((t) => { const ax = t[0] - x.x, ay = t[1] - x.y, bx = t[0] - y.x, by = t[1] - y.y, rnA = ax * c.ny - ay * c.nx, rnB = bx * c.ny - by * c.nx, rtA = ax * c.nx + ay * c.ny, rtB = bx * c.nx + by * c.ny, kn = iA + iB + jA * rnA * rnA + jB * rnB * rnB, kt = iA + iB + jA * rtA * rtA + jB * rtB * rtB; let n = 0, f = 0; if (old) for (const o of old.m) if (o.id === t[3]) { n = o.n; f = o.f; } const vx = y.vx - y.w * by - x.vx + x.w * ay, vy = y.vy + y.w * bx - x.vy - x.w * ax, v = vx * c.nx + vy * c.ny; if (v < c.vn) c.vn = v; return { ax, ay, bx, by, s: t[2], id: t[3], n, f, nm: 1 / kn, tm: 1 / kt, v, mx: 0, x: t[0], y: t[1] }; }); } }
    this.con = con; this.cs = cs; for (const b of bs) b.dx = b.dy = b.da = 0;
    for (let s = 0; s < SUB; s++) {
      for (const b of bs) if (b.im) { b.vy += this.g * b.g * H; b.vx += (b.fx || 0) * H; b.vy += (b.fy || 0) * H; const d = 1 / (1 + H * (0.05 + b.damp)); b.vx *= d; b.vy *= d; b.w *= 1 / (1 + H * (0.25 + b.damp)); if (Math.abs(b.w) > 14) b.w = 14 * Math.sign(b.w); }
      for (const c of cs) { const A = c.A.b, B = c.B.b, { nx, ny } = c; for (const m of c.m) { const px = m.n * nx - m.f * ny, py = m.n * ny + m.f * nx; A.vx -= A.im * px; A.vy -= A.im * py; A.w -= A.iI * (m.ax * py - m.ay * px); B.vx += B.im * px; B.vy += B.im * py; B.w += B.iI * (m.bx * py - m.by * px); } }
      this.solve(cs, true); this.onsub?.(H); for (const b of bs) if (b.im || b.kin) { b.x += b.vx * H; b.y += b.vy * H; b.a += b.w * H; b.dx += b.vx * H; b.dy += b.vy * H; b.da += b.w * H; } this.solve(cs, false); for (const c of cs) for (const m of c.m) c.imp += m.n;
    }
    for (const c of cs) if (c.re > 0) for (const m of c.m) if (m.v < -1.2 && m.mx > 0) { const A = c.A.b, B = c.B.b, { nx, ny } = c, v = (B.vx - B.w * m.by - A.vx + A.w * m.ay) * nx + (B.vy + B.w * m.bx - A.vy - A.w * m.ax) * ny; let d = -m.nm * (v + c.re * m.v); const n = Math.max(m.n + d, 0); d = n - m.n; m.n = n; c.imp += d; A.push(-d * nx, -d * ny, A.x + m.ax, A.y + m.ay); B.push(d * nx, d * ny, B.x + m.bx, B.y + m.by); }
    let mv = 0; for (const b of bs) { if (b.im || b.kin) b.sync(); if (b.im && !b.tool) mv = Math.max(mv, Math.hypot(b.vx, b.vy), Math.abs(b.w) * 0.4); } this.mv = mv; this.still = mv < 0.09 ? this.still + 1 : 0; this.n++;
  }
  solve(cs, bias) {
    for (const c of cs) { const A = c.A.b, B = c.B.b, { nx, ny } = c, a = A.im, b = B.im, ia = A.iI, ib = B.iI, dx = B.dx - A.dx, dy = B.dy - A.dy;
      for (const m of c.m) { const s = m.s + (dx - B.da * m.by + A.da * m.ay) * nx + (dy + B.da * m.bx - A.da * m.ax) * ny; let bi = 0, ms = 1, is = 0; if (s > 0) bi = s / H; else if (bias) { bi = Math.max(BIAS * (s + 0.004 < 0 ? s + 0.004 : 0), -PUSH); ms = MS; is = IS; } const v = (B.vx - B.w * m.by - A.vx + A.w * m.ay) * nx + (B.vy + B.w * m.bx - A.vy - A.w * m.ax) * ny; let d = -m.nm * ms * (v + bi) - is * m.n; const n = Math.max(m.n + d, 0); d = n - m.n; m.n = n; if (n > m.mx) m.mx = n; const px = d * nx, py = d * ny; A.vx -= a * px; A.vy -= a * py; A.w -= ia * (m.ax * py - m.ay * px); B.vx += b * px; B.vy += b * py; B.w += ib * (m.bx * py - m.by * px); }
      for (const m of c.m) { const v = -(B.vx - B.w * m.by - A.vx + A.w * m.ay) * ny + (B.vy + B.w * m.bx - A.vy - A.w * m.ax) * nx, f = Math.max(-c.fr * m.n, Math.min(c.fr * m.n, m.f - m.tm * v)), d = f - m.f; m.f = f; const px = -d * ny, py = d * nx; A.vx -= a * px; A.vy -= a * py; A.w -= ia * (m.ax * py - m.ay * px); B.vx += b * px; B.vy += b * py; B.w += ib * (m.bx * py - m.by * px); }
    }
  }
}
