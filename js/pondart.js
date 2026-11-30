// 우물 연못: 크레파스로 칠한 동화 삽화 느낌의 도트 (150×110). 한 번 그려 두고 다시 써요.
import { Grid, mulberry32 } from './pixel.js?v=8660a1c135';
import { PAL } from './palette.js?v=8660a1c135';

export const POND_W = 150, POND_H = 110;
export const POND = { cx: 74, cy: 58, rx: 54, ry: 34 };

// 삐뚤빼뚤한 둥근 모양의 반지름 (각도에 따라 들쭉날쭉)
const wobble = a => 1 + 0.11 * Math.sin(a * 2 + 0.7) + 0.07 * Math.sin(a * 3 + 2.6) + 0.035 * Math.sin(a * 7 + 1.2);
// 점이 모양 가운데에서 얼마나 떨어졌는지 (1 이 가장자리)
export function dist(x, y, s = POND) {
  const dx = (x + 0.5 - s.cx) / s.rx, dy = (y + 0.5 - s.cy) / s.ry;
  return Math.hypot(dx, dy) / wobble(Math.atan2(dy, dx) + (s.turn || 0));
}

// mask: 물고기가 보여도 되는 곳 (물 위에 돌·연잎·갈대가 덮이지 않은 점)
export function pondGrid() {
  const g = new Grid(POND_W, POND_H), rnd = mulberry32(20261130);
  const pick = a => a[Math.floor(rnd() * a.length)];
  // 크레파스 칠: 바탕 위에 비스듬한 짧은 획 + 종이가 비치는 점
  const crayon = (inside, base, strokes, paper = 0.025, count = 520) => {
    for (let y = 0; y < POND_H; y++) for (let x = 0; x < POND_W; x++) if (inside(x, y)) g.set(x, y, rnd() < paper ? PAL.cream : base);
    for (let i = 0; i < count; i++) {
      const x = Math.floor(rnd() * POND_W), y = Math.floor(rnd() * POND_H), c = pick(strokes), len = 2 + Math.floor(rnd() * 5);
      for (let k = 0; k < len; k++) if (inside(x + k, y - Math.floor(k / 2))) g.set(x + k, y - Math.floor(k / 2), c);
    }
  };
  // 크레파스 테두리: 두께가 들쭉날쭉하고 군데군데 끊겨요
  const edge = (s, color, gap = 0.1) => {
    for (let i = 0; i < 520; i++) {
      const a = (i / 520) * Math.PI * 2, r = wobble(a + (s.turn || 0)), j = (rnd() - 0.5) * 0.9;
      if (rnd() < gap) continue;
      const x = s.cx + Math.cos(a) * (s.rx * r + j), y = s.cy + Math.sin(a) * (s.ry * r + j);
      g.set(x - 0.5, y - 0.5, color);
      if (Math.sin(a * 5 + 1) > 0.45) g.set(x - 0.5, y + 0.5, color);
    }
  };
  const blob = (s, base, strokes, line, paper, count) => {
    crayon((x, y) => dist(x, y, s) <= 1, base, strokes, paper, count);
    if (line) edge(s, line);
  };

  // 풀밭
  crayon(() => true, PAL.sprout, [PAL.mint, PAL.olive, PAL.sprout, PAL.mint], 0.03, 780);
  // 모래 둑 → 물 → 깊은 곳
  const bank = { ...POND, rx: POND.rx + 9, ry: POND.ry + 8, turn: 0.15 };
  blob({ ...bank, cy: bank.cy + 3 }, PAL.olive, [PAL.olive, PAL.sprout], null, 0, 500);
  blob(bank, PAL.straw, [PAL.straw, PAL.cream, PAL.straw], PAL.tan, 0.04, 800);
  blob(POND, PAL.mist, [PAL.glass, PAL.mist, PAL.fur, PAL.dusk], PAL.dusk, 0.02, 700);
  blob({ cx: POND.cx + 3, cy: POND.cy + 4, rx: POND.rx * 0.72, ry: POND.ry * 0.66, turn: 1.9 }, PAL.dusk, [PAL.dusk, PAL.mist, PAL.lavender, PAL.dusk], null, 0.008, 420);

  const water = g.d.slice(); // 여기까지의 물 모습을 기억해 두면, 뒤에 덮인 점을 알 수 있어요

  // 크기가 제각각인 돌 (몇 개씩 삐뚤빼뚤)
  const stones = [[0.25, 7, 5], [0.55, 4, 3], [1.35, 6, 4], [2.5, 8, 5], [2.88, 4, 3], [3.55, 5, 4], [4.25, 7, 4], [4.55, 3, 3], [5.35, 5, 3]];
  for (const [a, rx, ry] of stones) {
    const r = wobble(a + bank.turn), s = { cx: Math.round(POND.cx + Math.cos(a) * (POND.rx + 5) * r), cy: Math.round(POND.cy + Math.sin(a) * (POND.ry + 4) * r), rx, ry, turn: a * 3 };
    blob({ ...s, cy: s.cy + 1 }, PAL.tan, [PAL.tan], null, 0, 20);
    blob(s, pick([PAL.furShade, PAL.cream, PAL.furShade]), [PAL.cream, PAL.furShade, PAL.fur], PAL.taupe, 0.05, 160);
    g.line(s.cx - rx + 3, s.cy - 1, s.cx - 1, s.cy - ry + 2, PAL.fur);
  }
  // 풀포기
  for (const [x, y] of [[10, 22], [24, 9], [126, 8], [140, 40], [8, 74], [22, 101], [60, 104], [112, 102], [141, 86], [96, 7]]) {
    for (const [dx, h, c] of [[-3, 4, PAL.olive], [-1, 7, PAL.moss], [1, 5, PAL.olive], [3, 6, PAL.moss]]) g.line(x + dx, y, x + dx + Math.sign(dx) * 2, y - h, c);
  }
  // 갈대와 부들
  for (const [x, y, h] of [[131, 70, 27], [138, 74, 21], [124, 75, 17]]) {
    g.line(x, y, x + 2, y - h, PAL.moss); g.line(x + 1, y, x + 3, y - h, PAL.olive);
    blob({ cx: x + 2.5, cy: y - h + 3, rx: 2.5, ry: 5, turn: x }, PAL.clay, [PAL.clayDark, PAL.caramel], PAL.bark, 0, 15);
    g.line(x - 1, y, x - 7, y - h * 0.6, PAL.moss);
  }
  // 연잎과 연꽃
  const pad = (cx, cy, rx, ry, flower) => {
    blob({ cx, cy, rx, ry, turn: cx }, PAL.olive, [PAL.sprout, PAL.moss, PAL.olive], PAL.moss, 0, 90);
    g.line(cx, cy, cx + rx - 1, cy - 2, PAL.mist); g.line(cx, cy, cx + rx - 1, cy - 1, PAL.mist);
    g.line(cx - 1, cy, cx - rx + 3, cy + 1, PAL.sprout);
    if (!flower) return;
    for (const [dx, dy, r] of [[-4, -3, 3], [3, -3, 3], [0, -6, 3.2]]) blob({ cx: cx + dx, cy: cy + dy, rx: r, ry: r, turn: dx }, PAL.blush, [PAL.rose, PAL.blush, PAL.fur], PAL.rose, 0, 10);
    g.rect(cx - 1, cy - 4, 3, 2, PAL.glow); g.set(cx, cy - 4, PAL.ember);
  };
  pad(115, 83, 9, 5, true); pad(27, 50, 9, 5, false); pad(39, 36, 5, 3, false);
  // 손으로 그린 작은 꽃
  for (const [x, y, c] of [[16, 13, PAL.fur], [33, 96, PAL.rose], [136, 20, PAL.glow], [12, 88, PAL.lilac], [130, 98, PAL.fur], [112, 12, PAL.rose]]) {
    for (const [dx, dy] of [[0, -3], [-3, -1], [3, -1], [-2, 2], [2, 2]]) { g.rect(x + dx - 1, y + dy - 1, 3, 3, c); g.set(x + dx + (dx < 0 ? -2 : dx > 0 ? 2 : 0), y + dy, PAL.wood); }
    g.rect(x - 1, y - 1, 3, 3, c === PAL.glow ? PAL.ember : PAL.glow);
  }
  // 나비
  for (const [dx, dy, c] of [[-2, -1, PAL.lilac], [2, -1, PAL.lilac], [-1, 1, PAL.rose], [1, 1, PAL.rose]]) g.rect(26 + dx - 1, 25 + dy - 1, 3, 2, c);
  g.line(26, 23, 26, 27, PAL.bark); g.set(24, 21, PAL.bark); g.set(28, 21, PAL.bark);
  g.mask = new Grid(POND_W, POND_H);
  for (let y = 0; y < POND_H; y++) for (let x = 0; x < POND_W; x++) {
    const i = y * POND_W + x;
    if (dist(x, y) <= 0.97 && g.d[i] === water[i]) g.mask.set(x, y, PAL.ink);
  }
  return g;
}
