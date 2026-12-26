/* glyph.js — 글자를 획(볼록 다각형)으로 만든다. 한글은 자모를 조합하고, 획이 떨어진 뒤 어떤 글자로 읽히는지도 여기서 판정한다.
 * 좌표는 글자 칸 하나를 0~1로 본 값(위가 +y). 모든 획은 서로 겹치지 않게 맞물린다. */
const CHO = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"], JUNG = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"], JONG = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"];
const PAIR = { ㄲ: "ㄱㄱ", ㄸ: "ㄷㄷ", ㅃ: "ㅂㅂ", ㅆ: "ㅅㅅ", ㅉ: "ㅈㅈ", ㄳ: "ㄱㅅ", ㄵ: "ㄴㅈ", ㄶ: "ㄴㅎ", ㄺ: "ㄹㄱ", ㄻ: "ㄹㅁ", ㄼ: "ㄹㅂ", ㄽ: "ㄹㅅ", ㄾ: "ㄹㅌ", ㄿ: "ㄹㅍ", ㅀ: "ㄹㅎ", ㅄ: "ㅂㅅ" };
const MIX = { ㅘ: "ㅗㅏ", ㅙ: "ㅗㅐ", ㅚ: "ㅗㅣ", ㅝ: "ㅜㅓ", ㅞ: "ㅜㅔ", ㅟ: "ㅜㅣ", ㅢ: "ㅡㅣ" }, HOR = "ㅗㅛㅜㅠㅡ";
const T = 0.17, min = Math.min;
const R = (s, x0, y0, x1, y1) => ({ s, p: [x0, y0, x1, y0, x1, y1, x0, y1] }), P = (s, ...p) => ({ s, p });
/** 여덟 조각 고리 */
function ring(x0, y0, x1, y1, t, tag = "o") { const o = [], inn = [], c = 0.29, w = x1 - x0, h = y1 - y0, oct = (a, b, W, H) => [[a + W * c, b], [a + W * (1 - c), b], [a + W, b + H * c], [a + W, b + H * (1 - c)], [a + W * (1 - c), b + H], [a + W * c, b + H], [a, b + H * (1 - c)], [a, b + H * c]]; o.push(...oct(x0, y0, w, h)); inn.push(...oct(x0 + t, y0 + t, w - 2 * t, h - 2 * t)); return o.map((q, i) => { const j = (i + 1) % 8; return P(tag + i, ...q, ...o[j], ...inn[j], ...inn[i]); }); }
/** 시옷 다리 두 개 */
function legs(x0, y0, x1, y1, w) { const c = (x0 + x1) / 2, h = y1 - y0, ym = y0 + ((c - x0 - w) * h) / (c - w / 2 - x0); return [P("a", x0, y0, x0 + w, y0, c, ym, c, y1, c - w / 2, y1), P("b", x1, y0, c + w / 2, y1, c, y1, c, ym, x1 - w, y0)]; }
function con(j, x0, y0, x1, y1) {
  if (PAIR[j]) { const m = (x0 + x1) / 2, g = 0.025, [a, b] = PAIR[j]; return [...con(a, x0, y0, m - g, y1).map((q) => ({ ...q, s: "1" + q.s })), ...con(b, m + g, y0, x1, y1).map((q) => ({ ...q, s: "2" + q.s }))]; }
  const w = x1 - x0, h = y1 - y0, v = min(T, w * 0.3), t = (n) => min(T, h / n), a = t(3.1), b = t(4.2), m = (y0 + y1) / 2;
  switch (j) {
    case "ㄱ": return [R("t", x0, y1 - a, x1, y1), R("r", x1 - v, y0, x1, y1 - a)];
    case "ㄴ": return [R("l", x0, y0 + a, x0 + v, y1), R("d", x0, y0, x1, y0 + a)];
    case "ㄷ": return [R("t", x0, y1 - a, x1, y1), R("l", x0, y0 + a, x0 + v, y1 - a), R("d", x0, y0, x1, y0 + a)];
    case "ㄹ": { const c = t(5); return [R("t", x0, y1 - c, x1, y1), R("r", x1 - v, m + c / 2, x1, y1 - c), R("m", x0, m - c / 2, x1, m + c / 2), R("l", x0, y0 + c, x0 + v, m - c / 2), R("d", x0, y0, x1, y0 + c)]; }
    case "ㅁ": return [R("t", x0, y1 - a, x1, y1), R("l", x0, y0 + a, x0 + v, y1 - a), R("r", x1 - v, y0 + a, x1, y1 - a), R("d", x0, y0, x1, y0 + a)];
    case "ㅂ": return [R("l", x0, y0, x0 + v, y1), R("r", x1 - v, y0, x1, y1), R("m", x0 + v, m, x1 - v, m + b), R("d", x0 + v, y0, x1 - v, y0 + b)];
    case "ㅅ": return legs(x0, y0, x1, y1, v * 1.15);
    case "ㅇ": return ring(x0, y0, x1, y1, min(T, w * 0.27, h * 0.29));
    case "ㅈ": return [R("t", x0, y1 - a, x1, y1), ...legs(x0, y0, x1, y1 - a, v * 1.15)];
    case "ㅊ": { const c = t(4.6), q = (x0 + x1) / 2; return [R("k", q - v * 0.75, y1 - c * 0.9, q + v * 0.75, y1), R("t", x0, y1 - c * 1.9, x1, y1 - c * 0.9), ...legs(x0, y0, x1, y1 - c * 1.9, v * 1.1)]; }
    case "ㅋ": return [R("t", x0, y1 - b, x1, y1), R("m", x0, m - b * 0.6, x1 - v, m + b * 0.4), R("r", x1 - v, y0, x1, y1 - b)];
    case "ㅌ": { const c = t(4.6); return [R("t", x0, y1 - c, x1, y1), R("m", x0 + v, m - c / 2, x1, m + c / 2), R("l", x0, y0 + c, x0 + v, y1 - c), R("d", x0, y0, x1, y0 + c)]; }
    case "ㅍ": { const q = w * 0.17; return [R("t", x0, y1 - a, x1, y1), R("l", x0 + q, y0 + a, x0 + q + v, y1 - a), R("r", x1 - q - v, y0 + a, x1 - q, y1 - a), R("d", x0, y0, x1, y0 + a)]; }
    case "ㅎ": { const c = t(6), q = (x0 + x1) / 2, y = y1 - c * 1.9, i = min(w * 0.1, 0.06); return [R("k", q - v * 0.75, y1 - c * 0.9, q + v * 0.75, y1), R("t", x0, y, x1, y1 - c * 0.9), ...ring(x0 + i, y0, x1 - i, y, min(T, w * 0.24, (y - y0) * 0.29))]; }
  }
}
function vow(j, x0, y0, x1, y1) {
  const w = x1 - x0, h = y1 - y0, m = (y0 + y1) / 2, c = (x0 + x1) / 2, v = min(T * 1.05, w * 0.5), a = min(T * 0.95, h * 0.28), k = min(0.19, h * 0.5), tk = T * 1.1, lo = m - a * 1.35, hi = m + a * 0.35;
  switch (j) {
    case "ㅣ": return [R("i", x1 - v, y0, x1, y1)];
    case "ㅏ": return [R("i", x0, y0, x0 + v, y1), R("a", x0 + v, m - a / 2, x1, m + a / 2)];
    case "ㅑ": return [R("i", x0, y0, x0 + v, y1), R("a", x0 + v, hi, x1, hi + a), R("b", x0 + v, lo, x1, lo + a)];
    case "ㅓ": return [R("i", x1 - v, y0, x1, y1), R("a", x0, m - a / 2, x1 - v, m + a / 2)];
    case "ㅕ": return [R("i", x1 - v, y0, x1, y1), R("a", x0, hi, x1 - v, hi + a), R("b", x0, lo, x1 - v, lo + a)];
    case "ㅐ": { const u = w * 0.34; return [R("i", x0, y0, x0 + u, y1), R("a", x0 + u, m - a / 2, x1 - u, m + a / 2), R("j", x1 - u, y0, x1, y1)]; }
    case "ㅒ": { const u = w * 0.34; return [R("i", x0, y0, x0 + u, y1), R("a", x0 + u, hi, x1 - u, hi + a), R("b", x0 + u, lo, x1 - u, lo + a), R("j", x1 - u, y0, x1, y1)]; }
    case "ㅔ": { const u = w * 0.32; return [R("a", x0, m - a / 2, x1 - 2 * u - 0.03, m + a / 2), R("i", x1 - 2 * u - 0.03, y0, x1 - u - 0.03, y1), R("j", x1 - u, y0, x1, y1)]; }
    case "ㅖ": { const u = w * 0.32; return [R("a", x0, hi, x1 - 2 * u - 0.03, hi + a), R("b", x0, lo, x1 - 2 * u - 0.03, lo + a), R("i", x1 - 2 * u - 0.03, y0, x1 - u - 0.03, y1), R("j", x1 - u, y0, x1, y1)]; }
    case "ㅡ": return [R("h", x0, y0, x1, min(y1, y0 + T))];
    case "ㅗ": return [R("a", c - tk / 2, y1 - k, c + tk / 2, y1), R("h", x0, y0, x1, y1 - k)];
    case "ㅛ": { const d = w * 0.2; return [R("a", c - d - tk / 2, y1 - k, c - d + tk / 2, y1), R("b", c + d - tk / 2, y1 - k, c + d + tk / 2, y1), R("h", x0, y0, x1, y1 - k)]; }
    case "ㅜ": return [R("h", x0, y0 + k, x1, y1), R("a", c - tk * 0.65, y0, c + tk * 0.65, y0 + k)];
    case "ㅠ": { const d = w * 0.2; return [R("h", x0, y0 + k, x1, y1), R("a", c - d - tk / 2, y0, c - d + tk / 2, y0 + k), R("b", c + d - tk / 2, y0, c + d + tk / 2, y0 + k)]; }
  }
}
const tag = (l, r) => l.map((q) => ({ ...q, r }));
function hangul(ch) {
  const n = ch.charCodeAt(0) - 0xac00, c = CHO[(n / 588) | 0], v = JUNG[((n % 588) / 28) | 0], f = JONG[n % 28], F = !!f; let out;
  if (HOR.includes(v)) out = F ? [...tag(con(c, 0.1, 0.62, 0.9, 1), 0), ...tag(vow(v, 0, 0.375, 1, 0.585), 1)] : [...tag(con(c, 0.1, v === "ㅡ" ? 0.24 : 0.42, 0.9, 1), 0), ...tag(vow(v, 0, 0, 1, v === "ㅡ" ? 0.2 : 0.38), 1)];
  else if (MIX[v]) { const [a, b] = MIX[v], y = F ? 0.375 : 0; out = [...tag(con(c, 0.03, F ? (a === "ㅡ" ? 0.585 : 0.64) : a === "ㅡ" ? 0.21 : 0.44, 0.57, 1), 0), ...tag(vow(a, 0, y, 0.6, F ? 0.6 : 0.4), 1), ...tag(vow(b, b === "ㅓ" || b === "ㅔ" ? 0.61 : 0.64, y, 1, 1), 2)]; }
  else { const wide = "ㅐㅒㅔㅖ".includes(v), y = F ? 0.4 : 0, x = wide ? 0.5 : v === "ㅣ" ? 0.7 : 0.6; out = [...tag(con(c, 0, y, wide ? 0.46 : v === "ㅣ" ? 0.76 : "ㅓㅕ".includes(v) ? 0.55 : 0.56, 1), 0), ...tag(vow(v, x, y, 1, 1), 1)]; }
  if (F) out.push(...tag(con(f, 0.08, 0, 0.94, HOR.includes(v) || MIX[v] ? 0.335 : 0.36), 3));
  return { ch, w: 1, cho: c, jung: v, jong: f, st: out };
}
/* 라틴 문자·숫자·기호. 넘어지지 않게 외다리 글자에는 발을 달았다. */
const S = 0.2, H = 0.17, L = (x) => R("l", 0, 0, S, x ?? 1), top = (x0 = 0, x1 = 0.78) => R("t", x0, 1 - H, x1, 1), bot = (x0 = 0, x1 = 0.78) => R("d", x0, 0, x1, H), mid = (x0 = S, x1 = 0.58) => R("m", x0, 0.42, x1, 0.42 + H), foot = (x0, x1) => R("f", x0, 0, x1, H), W = 0.78;
const G = {
  A: [top(), R("l", 0, 0, S, 1 - H), R("r", W - S, 0, W, 1 - H), mid()], B: [L(), top(S, 0.68), mid(S, 0.68), bot(S, 0.68), R("u", 0.58, 0.42 + H, W, 1 - H), R("r", 0.58, H, W, 0.42)], C: [top(), R("l", 0, H, S, 1 - H), bot()],
  D: [L(), top(S, 0.6), bot(S, 0.6), P("r", 0.6, 0, W, 0.2, W, 0.8, 0.6, 1)], E: [L(), top(S), mid(S, 0.68), bot(S)], F: [R("l", 0.08, H, 0.08 + S, 1), top(0.08 + S), mid(0.08 + S, 0.68), foot(0, 0.5)], G: [top(), R("l", 0, H, S, 1 - H), bot(), R("r", W - S, H, W, 0.4), R("m", 0.4, 0.4, W, 0.4 + H)],
  H: [L(), R("r", W - S, 0, W, 1), mid()], I: [R("t", 0, 1 - H, 0.56, 1), R("l", 0.17, H, 0.39, 1 - H), R("d", 0, 0, 0.56, H)], J: [R("r", W - S, H, W, 1), bot(), R("l", 0, H, S, 0.42)], K: [L(), P("a", S, 0.38, S, 0.62, 0.52, 1, W, 1), P("b", S, 0.38, 0.38, 0.6, W, 0, 0.54, 0)], L: [R("l", 0, H, S, 1), bot()],
  M: [L(), R("r", 0.8, 0, 1, 1), P("a", S, 0.72, 0.5, 0.4, 0.5, 0.68, S, 1), P("b", 0.5, 0.4, 0.8, 0.72, 0.8, 1, 0.5, 0.68)], N: [L(), R("r", 0.64, 0, 0.84, 1), P("m", S, 0.72, 0.64, 0, 0.64, 0.28, S, 1)], O: ring(0, 0, 0.9, 1, 0.19), P: [R("l", 0.04, H, 0.04 + S, 1), top(0.04 + S), R("r", W - S, 0.42 + H, W, 1 - H), mid(0.04 + S, W), foot(0, 0.52)],
  Q: [...ring(0, 0, 0.9, 1, 0.19), P("k", 0.74, 0.02, 1, 0, 0.86, 0.22, 0.79, 0.16)], R: [L(), top(S), R("r", W - S, 0.42 + H, W, 1 - H), mid(S, W), P("k", 0.54, 0, W, 0, 0.52, 0.42, 0.28, 0.42)], S: [top(), R("l", 0, 0.42 + H, S, 1 - H), mid(0, W), R("r", W - S, H, W, 0.42), bot()], T: [top(0, 0.8), R("l", 0.29, H, 0.51, 1 - H), foot(0.16, 0.64)],
  U: [R("l", 0, H, S, 1), R("r", W - S, H, W, 1), bot()], V: [P("a", 0.32, H, 0.45, H, 0.45, 0.36, 0.22, 1, 0, 1), P("b", 0.45, H, 0.58, H, 0.9, 1, 0.68, 1, 0.45, 0.36), foot(0.22, 0.68)], W: [R("l", 0, H, S, 1), R("m", 0.41, H, 0.59, 0.7), R("r", 0.8, H, 1, 1), R("d", 0, 0, 1, H)],
  Y: [P("a", 0.32, 0.46, 0.45, 0.46, 0.45, 0.62, 0.22, 1, 0, 1), P("b", 0.45, 0.46, 0.58, 0.46, 0.9, 1, 0.68, 1, 0.45, 0.62), R("l", 0.34, H, 0.56, 0.46), foot(0.2, 0.7)], Z: [top(), P("m", 0, H, 0.26, H, W, 1 - H, 0.52, 1 - H), bot()],
  0: ring(0, 0, 0.76, 1, 0.18), 1: [P("k", 0.02, 0.7, 0.2, 0.7, 0.2, 1), R("l", 0.2, H, 0.42, 1), foot(0.03, 0.59)], 2: [top(), R("r", W - S, 0.42 + H, W, 1 - H), mid(0, W), R("l", 0, H, S, 0.42), bot()], 3: [top(), R("u", W - S, 0.42 + H, W, 1 - H), mid(0.14, W), R("r", W - S, H, W, 0.42), bot()], 4: [R("l", 0, 0.5, S, 1), R("m", 0, 0.33, 0.8, 0.5), R("r", 0.44, 0.5, 0.44 + S, 1), R("u", 0.44, H, 0.44 + S, 0.33), foot(0.24, 0.8)],
  5: [top(), R("l", 0, 0.42 + H, S, 1 - H), mid(0, W), R("r", W - S, H, W, 0.42), bot()], 6: [top(), R("l", 0, H, S, 1 - H), mid(S, W), R("r", W - S, H, W, 0.42), bot()], 7: [top(), P("m", 0.26, H, 0.49, H, W, 1 - H, 0.54, 1 - H), foot(0.1, 0.66)], 8: [top(), R("l", 0, 0.42 + H, S, 1 - H), R("u", W - S, 0.42 + H, W, 1 - H), mid(0, W), R("k", 0, H, S, 0.42), R("r", W - S, H, W, 0.42), bot()], 9: [top(), R("l", 0, 0.42 + H, S, 1 - H), mid(0, W - S), R("r", W - S, H, W, 1 - H), bot(0.12)],
  "!": [P("t", 0.1, 0.26, 0.26, 0.26, 0.34, 1, 0.02, 1), R("d", 0.04, 0, 0.32, 0.24)], "?": [top(0, 0.7), R("r", 0.5, 0.58, 0.7, 1 - H), R("m", 0.22, 0.42, 0.7, 0.58), R("l", 0.22, 0.26, 0.44, 0.42), R("d", 0.18, 0, 0.48, 0.24)], ".": [R("d", 0, 0, 0.28, 0.26)], "-": [R("m", 0, 0, 0.5, 0.2)], "+": [R("m", 0, 0.34, 0.68, 0.54), R("t", 0.24, 0.54, 0.44, 0.88), R("d", 0.24, 0, 0.44, 0.34)],
  "♥": [P("a", 0.5, 0, 0.5, 0.74, 0.36, 0.96, 0.14, 0.96, 0, 0.74, 0, 0.5), P("b", 0.5, 0, 1, 0.5, 1, 0.74, 0.86, 0.96, 0.64, 0.96, 0.5, 0.74)],
};
G.X = [P("a", 0, 0, 0.25, 0, 0.42, 0.36, 0.42, 0.64, 0.3, 0.5), P("c", 0, 1, 0.3, 0.5, 0.42, 0.64, 0.25, 1), P("b", 0.84, 0, 0.54, 0.5, 0.42, 0.64, 0.42, 0.36, 0.59, 0), P("d", 0.84, 1, 0.59, 1, 0.42, 0.64, 0.54, 0.5)];
/* 볼록하게: 하트와 X는 볼록 조각으로 다시 나눈다 */
G["♥"] = [P("a", 0.5, 0, 0.5, 0.72, 0, 0.72, 0, 0.5), P("b", 0.5, 0, 1, 0.5, 1, 0.72, 0.5, 0.72), P("c", 0, 0.72, 0.5, 0.72, 0.37, 0.96, 0.13, 0.96), P("d", 0.5, 0.72, 1, 0.72, 0.87, 0.96, 0.63, 0.96)]; G["♥"].push(R("f", 0.28, -0.001, 0.72, 0.12)); G["♥"][0].p = [0.5, 0.12, 0.5, 0.72, 0, 0.72, 0, 0.5, 0.38, 0.12]; G["♥"][1].p = [0.5, 0.12, 0.62, 0.12, 1, 0.5, 1, 0.72, 0.5, 0.72];
/* ㅋㅋㅋ, ㅠㅠ처럼 홀로 쓴 자모. ㄱ과 ㅋ은 혼자 설 수 있게 기둥을 굵게 한다 */
const lone = (c) => { if (c === "ㄱ" || c === "ㅋ") return [R("t", 0, 0.83, 0.84, 1), R("r", 0.47, 0, 0.84, 0.83), ...(c === "ㅋ" ? [R("m", 0, 0.42, 0.47, 0.58)] : [])]; if (c >= "ㄱ" && c <= "ㅎ") return con(c, 0, 0, PAIR[c] ? 1 : 0.86, 1); if (JUNG.includes(c) && !MIX[c]) return HOR.includes(c) ? vow(c, 0, 0, 0.9, c === "ㅡ" ? 0.2 : 0.62) : c === "ㅣ" ? [R("i", 0, 0, 0.26, 1)] : "ㅏㅑ".includes(c) ? vow(c, 0, 0, 0.5, 1).map((s) => (s.s === "i" ? R("i", 0, 0, 0.29, 1) : { ...s, p: s.p.map((v, i) => (i % 2 || v > 0.3 ? v : 0.29)) })) : "ㅓㅕ".includes(c) ? vow(c, 0, 0, 0.5, 1).map((s) => (s.s === "i" ? R("i", 0.21, 0, 0.5, 1) : { ...s, p: s.p.map((v, i) => (i % 2 || v < 0.2 ? v : 0.21)) })) : vow(c, 0, 0, 0.56, 1); return null; };
export const isHangul = (c) => c >= "가" && c <= "힣", ok = (c) => isHangul(c) || !!G[c] || !!lone(c);
const ccw = (p) => { let a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length; a += p[i] * p[j + 1] - p[j] * p[i + 1]; } if (a >= 0) return p; const o = []; for (let i = p.length - 2; i >= 0; i -= 2) o.push(p[i], p[i + 1]); return o; };
export function glyph(ch) {
  const q = isHangul(ch) ? null : G[ch] || lone(ch), g = isHangul(ch) ? hangul(ch) : q && { ch, w: 0, st: q }; if (!g) return null;
  if (!g.w) g.w = Math.max(...g.st.flatMap((s) => s.p.filter((_, i) => i % 2 === 0))); return { ...g, st: g.st.map((s) => ({ ...s, r: s.r ?? 0, p: ccw(s.p) })) };
}
/* ---------- 획이 떨어진 뒤 읽기 ---------- */
const O8 = "o0 o1 o2 o3 o4 o5 o6 o7", CUT = { ㅋ: { "r t": "ㄱ" }, ㅌ: { "d l t": "ㄷ", "d l": "ㄴ" }, ㄷ: { "d l": "ㄴ" }, ㅁ: { "d l t": "ㄷ", "r t": "ㄱ", "d l": "ㄴ" }, ㅈ: { "a b": "ㅅ" }, ㅊ: { "a b t": "ㅈ", "a b": "ㅅ" }, ㅎ: { [O8]: "ㅇ" }, ㅏ: { i: "ㅣ" }, ㅑ: { "a i": "ㅏ", "b i": "ㅏ", i: "ㅣ" }, ㅓ: { i: "ㅣ" }, ㅕ: { "a i": "ㅓ", "b i": "ㅓ", i: "ㅣ" }, ㅐ: { "a i": "ㅏ", "a j": "ㅓ", i: "ㅣ", j: "ㅣ" }, ㅔ: { "a i": "ㅓ" }, ㅖ: { "a b i": "ㅕ", "a i j": "ㅔ", "b i j": "ㅔ", "a i": "ㅓ", "b i": "ㅓ" }, ㅒ: { "a b i": "ㅑ", "a i j": "ㅐ", "b i j": "ㅐ" }, ㅗ: { h: "ㅡ" }, ㅛ: { "a h": "ㅗ", "b h": "ㅗ", h: "ㅡ" }, ㅜ: { h: "ㅡ" }, ㅠ: { "a h": "ㅜ", "b h": "ㅜ", h: "ㅡ" } };
const key = (a) => [...a].sort().join(" ");
function jamo(j, left) { // j에서 left 획만 남았을 때의 자모. 읽을 수 없으면 null, 다 없어졌으면 ""
  if (!left.length) return ""; const full = (PAIR[j] ? con(j, 0, 0, 1, 1) : "ㅏ" <= j ? vow(j, 0, 0, 1, 1) : con(j, 0, 0, 1, 1)).map((s) => s.s); if (left.length === full.length) return j;
  if (PAIR[j]) { const a = jamo(PAIR[j][0], left.filter((s) => s[0] === "1").map((s) => s.slice(1))), b = jamo(PAIR[j][1], left.filter((s) => s[0] === "2").map((s) => s.slice(1))); if (a === null || b === null) return null; if (!a || !b) return a || b; const k = Object.keys(PAIR).find((x) => PAIR[x] === a + b); return k || null; }
  return CUT[j]?.[key(left)] ?? null;
}
const LAT = { Q: { [O8]: "O" }, E: { "l m t": "F", "d l": "L" }, R: { "l m r t": "P" }, G: { "d l t": "C" }, 8: { "d l m r t": "5", "d m r t u": "3", "d k l m r t": "6" }, 6: { "d l m r t": "6" }, "+": { m: "-" }, "!": { d: "." }, "?": { d: "." } };
/** left: 똑바로 붙어 있는 획 [{r,s}] */
export function readAs(g, left) {
  if (left.length === g.st.length) return g.ch; if (!isHangul(g.ch)) return LAT[g.ch]?.[key(left.map((x) => x.s))] ?? null;
  const by = (r) => left.filter((x) => x.r === r).map((x) => x.s), c = jamo(g.cho, by(0)), f = g.jong ? jamo(g.jong, by(3)) : ""; let v;
  if (MIX[g.jung]) { const [p, q] = MIX[g.jung], a = jamo(p, by(1)), b = jamo(q, by(2)); if (a === null || b === null) return null; v = !a || !b ? a || b : Object.keys(MIX).find((x) => MIX[x] === a + b); } else v = jamo(g.jung, by(1));
  const i = CHO.indexOf(c), m = JUNG.indexOf(v), n = JONG.indexOf(f ?? "x"); return c && v && i >= 0 && m >= 0 && n >= 0 ? String.fromCharCode(0xac00 + i * 588 + m * 28 + n) : null;
}
