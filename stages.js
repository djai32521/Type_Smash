/* stages.js — 단계 열네 개, 오늘의 글자와 무한 철거에 쓰는 탑, 도감, 예시 답변. rows는 위에서 아래로 읽는 차례다. */
export const STAGES = [
  { id: "topple", bg: "#ff5a3c", rows: [{ t: "글자", c: 0 }, { t: "탑은", c: 1 }, { t: "무너", c: 2 }, { t: "져야", c: 3 }, { t: "제맛", c: 4 }], ped: [3.4, 0.5], tools: { ball: 2 }, goal: [{ k: "line", y: 3.35 }], par: 1, s3: ["chain", 25] },
  { id: "glass", bg: "#2f9e8f", rows: [{ t: "쨍" , m: "glass" }, { t: "그랑", m: "glass" }, { t: "유리컵", m: "glass" }], tools: { pop: 2 }, goal: [{ k: "smash" }], par: 1, s3: ["chain", 40] },
  { id: "tokki", bg: "#ffb52e", rows: [{ t: "토끼", c: 2 }], ped: [3.4, 0.9], tools: { mag: 2 }, goal: [{ k: "read", to: "도끼" }], par: 1, s3: ["clean"], from: "토끼" },
  { id: "stone", bg: "#5b6fd6", rows: [{ t: "돌", m: "stone" }, { t: "머리", m: "stone" }, { t: "단단해", m: "stone" }], tools: { ball: 2, drop: 1 }, goal: [{ k: "line", y: 2.4 }], par: 2, s3: ["chain", 6] },
  { id: "bear", bg: "#7cc04b", rows: [{ t: "곰", m: "jelly", c: 1 }, { t: "젤리", m: "jelly", c: 3 }], tools: { saw: 1, ball: 2 }, goal: [{ k: "read", to: "고", at: [0] }], par: 2, s3: ["clean"], from: "곰" },
  { id: "ice", bg: "#e8506e", rows: [{ t: "빙판", m: "ice" }, { t: "미끌", m: "ice" }, { t: "꽁꽁", m: "ice" }], ped: [2.9, 1.2], tools: { wind: 2 }, goal: [{ k: "line", y: 1.4 }], par: 1, s3: ["chain", 14] },
  { id: "gold", bg: "#1f8fd0", rows: [{ t: "와장창", m: "glass" }, { t: "금쪽이", c: 1, gold: [0, 1, 2] }, { t: "살살해", c: 4 }], tools: { ball: 1, wind: 1, pop: 1 }, goal: [{ k: "smash", rows: [0] }, { k: "gold" }], par: 1, s3: ["chain", 20] },
  { id: "domino", bg: "#a45bd0", rows: [{ t: "도미노도미노", c: 0, sx: 0.55, sy: 1.75, gap: 0.45 }], tools: { ball: 1 }, goal: [{ k: "smash" }], par: 1, s3: ["chain", 14] },
  { id: "sign", bg: "#ff8a2b", rows: [{ t: "유리요리", m: "glass", pin: true, y: 1.6 }], tools: { saw: 1, mag: 1 }, goal: [{ k: "read", to: "우리오리" }], par: 2, s3: ["clean"], from: "유리요리" },
  { id: "jelly", bg: "#3fae6a", rows: [{ t: "젤리", m: "jelly" }, { t: "말랑", m: "jelly" }, { t: "말랑", m: "jelly", c: 3 }], ped: [3, 1], tools: { ball: 1, pop: 1, wind: 1 }, goal: [{ k: "line", y: 1.9 }], par: 2, s3: ["fall", 4] },
  { id: "move", bg: "#e94f9b", rows: [{ t: "흔들", c: 2 }, { t: "버스", c: 4 }], ped: [3.2, 1.5], move: { a: 1.3, T: 4.2 }, tools: { ball: 1, drop: 2 }, goal: [{ k: "line", y: 2.6 }], par: 2, s3: ["chain", 8] },
  { id: "order", bg: "#23a3a3", rows: [{ t: "셋", m: "stone", ord: [3], y: 0 , x: 0 }, { t: "하나", m: "wood", ord: [1, 1], y: 0, x: -2.25 }, { t: "둘", m: "glass", ord: [2], y: 0, x: 1.75 }], tools: { ball: 1, drop: 1, pop: 1, mag: 1 }, goal: [{ k: "order" }], par: 3, s3: ["chain", 10] },
  { id: "flip", bg: "#6a5be2", rows: [{ t: "물구", m: "glass" }, { t: "나무", m: "wood", c: 3 }, { t: "서기", m: "ice" }], tools: { flip: 1, ball: 1 }, goal: [{ k: "smash" }], par: 1, s3: ["chain", 30] },
  { id: "final", bg: "#e5352b", rows: [{ t: "남", c: 5, pin: true, y: 4.35, tgt: [0] }, { t: "도로", c: 0 }, { t: "유리", m: "glass" }, { t: "얼음벽", m: "ice" }], tools: { saw: 1, ball: 1, pop: 1, wind: 1 }, goal: [{ k: "read", to: "님", at: [0] }, { k: "line", y: 1.6, skip: [0] }], par: 3, s3: ["chain", 25], from: "남" },
];
/* 획을 떼면 다른 글자가 되는 짝 (변신 도감). 어느 판에서든 똑바로 읽히는 순간 기록된다 */
export const MORPH = [["토", "도", "토끼 → 도끼", "rabbit → axe"], ["유", "우", "유리 → 우리", "glass → us"], ["요", "오", "요리 → 오리", "cooking → duck"], ["곰", "고", "곰 → 고", "bear → go"], ["남", "님", "남 → 님", "stranger → dear"], ["겨", "거", "겨울 → 거울", "winter → mirror"], ["탑", "답", "탑 → 답", "tower → answer"], ["콩", "공", "콩 → 공", "bean → ball"], ["별", "벌", "별 → 벌", "star → bee"], ["달", "다", "달 → 다", "moon → all"], ["문", "무", "문 → 무", "door → radish"], ["밤", "바", "밤 → 바", "night → bar"], ["말", "밀", "말 → 밀", "horse → wheat"], ["손", "소", "손 → 소", "hand → cow"], ["양", "앙", "양 → 앙", "sheep → chomp"], ["형", "영", "형 → 영", "brother → zero"]];
const POOL = ["와르르", "쿵쾅", "우당탕", "덜컹", "흔들", "삐걱", "콰직", "툭툭", "바스락", "뚝딱", "들썩", "기우뚱", "휘청", "퍽퍽", "월요일", "숙제", "알람", "방청소", "설거지", "미루기", "지각", "야근", "다이어트", "작심삼일", "걱정", "하품", "졸음", "만우절", "눈사람", "모래성"].filter((s) => s.length <= 3);
/** 오늘의 글자·무한 철거의 탑. 씨앗이 같으면 같은 탑 */
export function gen(seed) {
  let s = (seed * 7919 + 13) % 2147483647; const r = () => (s = (s * 48271) % 2147483647) / 2147483647, pick = (a) => a[(r() * a.length) | 0], n = 3 + ((r() * 2.4) | 0), ms = ["wood", "wood", "glass", "ice", "stone", "jelly"], a = pick(ms), b = pick(ms); let w = [...new Set(Array.from({ length: 12 }, () => pick(POOL)))].slice(0, n).sort((x, y) => x.length - y.length);
  const rows = w.map((t, i) => ({ t, m: r() < 0.6 ? a : b, c: (r() * 6) | 0 })), gold = r() < 0.28; if (gold) { const g = rows[rows.length - 1]; g.gold = [...g.t].map((_, i) => i); g.m = "wood"; } const bag = ["ball", "drop", "pop", "wind", "ball", "pop"], tools = {}; for (let i = 0; i < 2; i++) { const k = pick(bag); tools[k] = (tools[k] || 0) + 1; }
  const H = n * 1.33, soft = rows.every((q) => q.m === "glass" || q.m === "ice"), goal = [soft && !gold ? { k: "smash" } : { k: "line", y: +(gold ? 2.4 : H * (n > 3 ? 0.42 : 0.5)).toFixed(1) }]; if (gold) goal.push({ k: "gold" });
  return { id: "g" + seed, seed, bg: pick(["#ff5a3c", "#2f9e8f", "#ffb52e", "#5b6fd6", "#7cc04b", "#e8506e", "#1f8fd0", "#a45bd0", "#ff8a2b", "#e94f9b"]), rows, ped: r() < 0.5 ? [3.6 + r(), 0.6] : undefined, tools, goal, par: 1, s3: ["chain", 12] };
}
/* solve.mjs로 풀리는 것을 확인한 씨앗 */
export const SEEDS = [8, 16, 19, 23, 47, 52, 56, 60, 63, 68, 81, 83, 92, 96, 102, 106, 109, 122, 130, 132, 138, 141, 147, 150, 154, 164, 176, 186, 187, 189, 192, 200, 205, 218, 224, 237, 250, 251, 259, 262];
export const SAMPLE = {
  ko: { wish: "월요일 아침이 너무 싫어요", v: { rows: ["월요일", "알람은", "이제그만"], material: "glass", tool: "ball", why: "알람 소리는 쨍하니까 유리로 만들었어요. 쇠공 한 번이면 조용해집니다." }, line: "쇠공이 허리를 치자 위층 글자들이 먼저 포기했습니다. 끝까지 버틴 획에게 박수를!" },
  en: { wish: "I really dislike Monday mornings", v: { rows: ["MON", "DAY", "ALARM"], material: "glass", tool: "ball", why: "An alarm is a sharp sound, so it is made of glass. One swing and it goes quiet." }, line: "The ball hit the waist and the upper letters gave up first. A round of applause for the last stroke standing!" },
};
