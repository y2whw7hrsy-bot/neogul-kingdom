// 우물 물고기 4종의 세밀한 도트 (30×24, 머리가 왼쪽). 황금 잉어는 왕관과 반짝이를 둘러요.
import { Grid } from './pixel.js?v=3c6e3f75f5';
import { PAL } from './palette.js?v=3c6e3f75f5';

export const FISH_W = 30, FISH_H = 24;

// 몸 색: 등(dark) · 몸(body) · 배(belly) · 지느러미(fin) · 무늬(mark)
const LOOK = {
  minnow:   { cx: 14, cy: 13, rx: 8,  ry: 4,   tail: 5, body: PAL.mist,    dark: PAL.dusk,    belly: PAL.fur,   fin: PAL.glass,   mark: PAL.dusk },
  carp:     { cx: 14, cy: 13, rx: 9,  ry: 6,   tail: 6, body: PAL.caramel, dark: PAL.clay,    belly: PAL.straw, fin: PAL.tan,     mark: PAL.clay },
  trout:    { cx: 14, cy: 13, rx: 10, ry: 5.5, tail: 6, body: PAL.glass,   dark: PAL.dusk,    belly: PAL.fur,   fin: PAL.lavender, mark: PAL.moss },
  goldfish: { cx: 13, cy: 15, rx: 9,  ry: 6,   tail: 9, body: PAL.glow,    dark: PAL.ember,   belly: PAL.straw, fin: PAL.ember,   mark: PAL.ember },
};

function body(id, wag) {
  const L = LOOK[id], g = new Grid(FISH_W, FISH_H), { cx, cy, rx, ry } = L;
  const end = cx + rx - 1, tip = Math.min(FISH_W - 2, end + L.tail);
  // 꼬리 (wag 만큼 위아래로 살랑)
  const spread = id === 'goldfish' ? ry + 1 : ry;
  g.fillPoly([{ x: end - 1, y: cy }, { x: tip, y: cy - spread + wag }, { x: tip - 2, y: cy + wag }, { x: tip, y: cy + spread + wag }], L.fin);
  g.line(end, cy, tip - 2, cy - Math.round(spread / 2) + wag, L.dark);
  g.line(end, cy, tip - 2, cy + Math.round(spread / 2) + wag, L.dark);
  // 등·배 지느러미
  g.fillPoly([{ x: cx - 2, y: cy - ry + 1 }, { x: cx + 4, y: cy - ry - 2 }, { x: cx + 6, y: cy - ry + 2 }], L.fin);
  g.fillPoly([{ x: cx - 1, y: cy + ry - 1 }, { x: cx + 3, y: cy + ry + 2 }, { x: cx + 4, y: cy + ry - 1 }], L.fin);
  // 몸통: 등은 진하게, 배는 밝게
  const b = new Grid(FISH_W, FISH_H).ellipse(cx, cy, rx, ry, L.body);
  b.each((x, y) => {
    const v = (y + 0.5 - cy) / ry;
    if (v < -0.5) g.set(x, y, L.dark); else if (v > 0.35) g.set(x, y, L.belly); else g.set(x, y, L.body);
  });
  const on = (x, y, c) => { if (b.get(x, y)) g.set(x, y, c); };
  if (id === 'trout') { // 무지개 줄과 점
    for (let x = cx - 3; x <= end; x++) { on(x, cy, PAL.rose); on(x, cy - 1, x % 2 ? PAL.rose : PAL.blush); on(x, cy + 1, PAL.lilac); }
    for (const [dx, dy] of [[-1, -3], [2, -4], [4, -2], [6, -3], [1, -2]]) on(cx + dx, cy + dy, L.mark);
  } else if (id === 'minnow') {
    for (let x = cx - 2; x <= end; x++) on(x, cy, L.mark);
  } else { // 비늘
    for (let y = cy - 3; y <= cy + 2; y += 2) for (let x = cx - 1 + (y % 4 ? 1 : 0); x < end; x += 3) { on(x, y, L.mark); on(x + 1, y + 1, L.mark); }
    if (id === 'goldfish') for (const [dx, dy] of [[0, -2], [3, 0], [-1, 1], [5, -1]]) on(cx + dx, cy + dy, PAL.fur);
  }
  // 아가미 · 눈 · 볼 · 입
  const ex = Math.round(cx - rx + 3), ey = Math.round(cy - 2);
  for (let y = cy - 2; y <= cy + 2; y++) on(ex + 3 + (Math.abs(y - cy) === 2 ? -1 : 0), y, L.dark);
  g.rect(ex - 1, ey, 2, 2, PAL.ink); g.set(ex - 1, ey, PAL.fur);
  on(ex, ey + 3, PAL.rose); on(ex + 1, ey + 3, PAL.rose);
  on(Math.round(cx - rx), cy + 1, PAL.bark);
  if (id === 'carp' || id === 'goldfish') { g.set(cx - rx - 1, cy + 3, L.dark); g.set(cx - rx - 2, cy + 4, L.dark); } // 수염
  return g;
}

// 황금 잉어의 왕관 (외곽선까지 직접 그려요): w 테두리 · g 금 · f 빛 · e 띠 · a 붉은 보석 · d 푸른 보석
const CROWN = [
  '.w...w...w.',
  'wfw.wfw.wfw',
  'wgfwgfgwfgw',
  'wgggggggggw',
  'wdggaaaggdw',
  'weeeeeeeeew',
  '.wwwwwwwww.',
];
const CROWN_COLOR = { w: PAL.wood, g: PAL.glow, f: PAL.fur, e: PAL.ember, a: PAL.berry, d: PAL.dusk };
// 네 갈래 반짝임 (외곽선 뒤에 찍어요)
function twinkle(g, x, y, r) {
  for (let k = 1; k <= r; k++) for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k]]) g.set(x + dx, y + dy, PAL.ember);
  g.set(x, y, r ? PAL.fur : PAL.ember);
}
const SPARKS = [[2, 5, 2], [24, 4, 2], [26, 21, 2], [3, 21, 1], [19, 2, 1], [28, 11, 0], [18, 8, 0], [20, 22, 0], [1, 12, 0]];

// frame: 0·1·2 … 헤엄칠 때 꼬리와 반짝임이 움직여요
export function fishGrid(id, soft, frame = 0) {
  const g = body(id, [0, 1, 0, -1][frame % 4]);
  g.selout(soft);
  if (id === 'goldfish') CROWN.forEach((row, j) => [...row].forEach((ch, i) => { if (CROWN_COLOR[ch]) g.set(i + 5, j + 2, CROWN_COLOR[ch]); }));
  if (id === 'goldfish') SPARKS.forEach(([x, y, r], i) => {
    const phase = (frame + i) % 4;
    twinkle(g, x, y, phase === 3 ? 0 : phase === 1 ? r : Math.max(0, r - 1));
  });
  return g;
}
