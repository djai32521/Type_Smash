/* sound.js — 부딪히고 갈라지는 소리를 WebAudio로 합성한다. 음원 파일 없음.
 * 실시간 재생과 영상용 오프라인 렌더가 같은 fx()를 쓴다. */
export function build(ctx, out) {
  const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -16; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.16; const mk = ctx.createGain(); mk.gain.value = 1.25; lim.connect(mk).connect(out);
  const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0); let a = 11; for (let i = 0; i < d.length; i++) { a = (a * 16807) % 2147483647; d[i] = (a / 2147483647) * 2 - 1; } return { ctx, lim, buf, k: 0 };
}
export function fx(n, name, t, a = {}) {
  const { ctx, lim, buf } = n, r = () => ((n.k = (n.k * 7 + 3) % 97), n.k / 97);
  const tone = (f, at, d, v, type = "sine", to) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + at); if (to) o.frequency.exponentialRampToValueAtTime(to, t + at + d); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d); o.connect(g).connect(lim); o.start(t + at); o.stop(t + at + d + 0.03); };
  const hiss = (at, d, v, f, q = 1, to, rise = 0.003) => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf; s.loop = true; b.type = "bandpass"; b.frequency.setValueAtTime(f, t + at); if (to) b.frequency.exponentialRampToValueAtTime(to, t + at + d); b.Q.value = q; g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + at + rise); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d); s.connect(b).connect(g).connect(lim); s.start(t + at, r() * 1.5); s.stop(t + at + d + 0.03); };
  const v = Math.min(1, (a.s || 1) * 0.32), j = 0.85 + r() * 0.35;
  if (name === "hit") {
    if (a.m === "glass") { tone(2100 * j, 0, 0.16, 0.10 * v); tone(3350 * j, 0, 0.1, 0.05 * v); } else if (a.m === "ice") { tone(1250 * j, 0, 0.09, 0.12 * v, "triangle"); hiss(0, 0.05, 0.10 * v, 3200); }
    else if (a.m === "stone") { tone(120 * j, 0, 0.18, 0.5 * v, "triangle", 60); hiss(0, 0.12, 0.26 * v, 620, 0.7); } else if (a.m === "jelly") tone(150 * j, 0, 0.26, 0.34 * v, "sine", 330 * j); else if (a.m === "gold") { tone(740 * j, 0, 0.5, 0.12 * v); tone(1190 * j, 0, 0.3, 0.06 * v); } else if (a.m === "iron") { tone(260, 0, 0.3, 0.2 * v, "triangle", 180); }
    else { tone(330 * j, 0, 0.09, 0.34 * v, "triangle", 210 * j); tone(760 * j, 0, 0.04, 0.14 * v, "triangle"); hiss(0, 0.04, 0.16 * v, 1500 * j, 1.4); }
  }
  if (name === "crack") { if (a.m === "glass") { hiss(0, 0.22, 0.2, 5200, 0.8); for (let i = 0; i < 4; i++) tone(1800 + r() * 3200, r() * 0.18, 0.12 + r() * 0.16, 0.05); } else if (a.m === "ice") { hiss(0, 0.12, 0.24, 3600, 0.9); tone(1500 * j, 0.01, 0.1, 0.08, "triangle", 900); } else if (a.m === "stone") { hiss(0, 0.26, 0.34, 420, 0.6); tone(80, 0, 0.26, 0.34, "triangle", 46); } else if (a.m === "jelly") tone(420 * j, 0, 0.18, 0.2, "sine", 140); else if (a.m === "gold") tone(520, 0, 0.4, 0.18, "triangle", 380); else { hiss(0, 0.07, 0.3, 1900 * j, 1.1); tone(420 * j, 0, 0.06, 0.2, "square", 240); } }
  if (name === "boom") { tone(120, 0, 0.5, 0.75, "sine", 38); hiss(0, 0.6, 0.45, 700, 0.4, 160); for (let i = 0; i < 6; i++) hiss(0.12 + r() * 0.5, 0.04, 0.12, 2400 + r() * 2400, 2); }
  if (name === "fuse") hiss(0, 0.72, 0.10, 5200, 1.2, 7600, 0.1); if (name === "swing") hiss(0, 0.75, 0.16, 260, 1.2, 760, 0.4); if (name === "fall") tone(900, 0, 0.5, 0.09, "sine", 220);
  if (name === "saw") for (let i = 0; i < 5; i++) hiss(i * 0.065, 0.055, 0.2, i % 2 ? 2300 : 3000, 2.2); if (name === "mag") { tone(170, 0, 0.35, 0.2, "sawtooth", 340); tone(880, 0.3, 0.12, 0.12, "triangle"); }
  if (name === "wind") hiss(0, 1.9, 0.55, 420, 0.7, 640, 0.35); if (name === "flip") { tone(180, 0, 1.2, 0.22, "sine", 720); tone(720, 1.25, 0.5, 0.16, "sine", 160); }
  if (name === "win") [0, 4, 7, 12, 16].forEach((h, i) => tone(392 * 2 ** (h / 12), i * 0.085, 0.55, 0.2, "triangle")); if (name === "star") tone(784 * 2 ** ((a.s || 0) / 6), 0, 0.4, 0.2, "triangle"); if (name === "fail") [5, 0].forEach((h, i) => tone(196 * 2 ** (h / 12), i * 0.18, 0.4, 0.2, "triangle")); if (name === "read") [0, 7].forEach((h, i) => tone(587 * 2 ** (h / 12), i * 0.1, 0.5, 0.18)); if (name === "tick") tone(620, 0, 0.05, 0.1, "triangle");
}
