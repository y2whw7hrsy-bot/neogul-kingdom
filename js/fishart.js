// 우물 물고기 4종의 작고 날렵한 도트 (24×16, 머리가 왼쪽). 황금 잉어는 작은 왕관과 반짝이를 둘러요.
import { Grid } from './pixel.js?v=d8438bb0bf';
import { PAL } from './palette.js?v=d8438bb0bf';

export const FISH_W = 24, FISH_H = 16;

// head: 코 위치 · len: 몸 길이 · ry: 몸 두께의 절반 · tail: 꼬리 길이 / 몸 색: 등 · 몸 · 배 · 지느러미
const LOOK = {
  minnow:   { head: 3, cy: 8,  len: 13, ry: 3,   tail: 5, body: PAL.mist,    dark: PAL.dusk,    belly: PAL.fur,   fin: PAL.glass },
  carp:     { head: 2, cy: 8,  len: 15, ry: 4,   tail: 5, body: PAL.caramel, dark: PAL.clay,    belly: PAL.straw, fin: PAL.tan },
  trout:    { head: 1, cy: 8,  len: 17, ry: 3.6, tail: 5, body: PAL.glass,   dark: PAL.mist,    belly: PAL.fur,   fin: PAL.lilac },
  goldfish: { head: 2, cy: 10, len: 14, ry: 3.8, tail: 6, body: PAL.glow,    dark: PAL.ember,   belly: PAL.cream, fin: PAL.ember },
};

function body(id, wag) {
  const L = LOOK[id], g = new Grid(FISH_W, FISH_H), { head, cy, len, ry, tail } = L;
  const end = head + len, spread = ry + (id === 'goldfish' ? 1.2 : 0.4);
  // 두 갈래로 갈라진 꼬리 (wag 만큼 살랑)
  g.fillPoly([{ x: end - 2, y: cy }, { x: end + tail, y: cy - spread + wag }, { x: end + tail - 2.5, y: cy + wag * 0.5 }, { x: end + tail, y: cy + spread + wag }], L.fin);
  g.line(end, cy, end + tail - 3, cy + wag, L.dark);
  // 뒤로 누운 등지느러미 · 배지느러미
  g.fillPoly([{ x: head + len * 0.35, y: cy - ry + 1 }, { x: head + len * 0.68, y: cy - ry - 2 }, { x: head + len * 0.7, y: cy - ry + 1.5 }], L.fin);
  g.fillPoly([{ x: head + len * 0.45, y: cy + ry - 1 }, { x: head + len * 0.68, y: cy + ry + 2 }, { x: head + len * 0.66, y: cy + ry - 1 }], L.fin);
  // 유선형 몸: 둥근 머리에서 꼬리로 갈수록 가늘게
  const b = new Grid(FISH_W, FISH_H);
  for (let x = head; x < end; x++) {
    const u = (x + 0.5 - head) / len;
    const h = u < 0.38 ? ry * Math.sqrt(1 - ((0.38 - u) / 0.42) ** 2) : ry * (1 - ((u - 0.38) / 0.62) ** 1.5 * 0.72);
    for (let y = Math.floor(cy - h); y < Math.ceil(cy + h); y++) {
      const v = (y + 0.5 - cy) / ry;
      if (Math.abs(y + 0.5 - cy) > h) continue;
      const c = v < -0.45 && u > 0.22 ? L.dark : v > 0.2 ? L.belly : L.body;
      b.set(x, y, c); g.set(x, y, c);
    }
  }
  const on = (x, y, c) => { if (b.get(Math.round(x), Math.round(y))) g.set(x, y, c); };
  if (id === 'trout') { // 무지개 줄과 점
    for (let x = head + 6; x < end; x++) { on(x, cy, x % 3 ? PAL.rose : PAL.blush); on(x, cy - 1, PAL.lilac); }
    for (const x of [head + 7, head + 10, head + 13]) on(x, cy - 3, PAL.dusk);
  } else if (id === 'minnow') {
    for (let x = head + 6; x < end; x++) on(x, cy, PAL.fur);
  } else { // 작은 비늘
    for (let x = head + 7; x < end - 2; x += 3) { on(x, cy - 1, L.dark); on(x + 1, cy, L.dark); on(x, cy + 1, L.dark); }
  }
  // 반짝이는 눈과 작은 볼터치 (입은 그리지 않아요)
  const ex = head + 2, ey = cy - 2;
  g.rect(ex, ey, 2, 2, PAL.ink); g.set(ex, ey, PAL.fur);
  on(ex + 2, cy + 1, PAL.rose); on(ex + 3, cy + 1, PAL.rose);
  return g;
}

// 황금 잉어의 왕관 (외곽선까지 직접 그려요): w 테두리 · g 금 · f 빛 · e 띠 · a 붉은 보석
const CROWN = [
  '.w.w.w.',
  'wfwfwfw',
  'wgggggw',
  'weeaeew',
  '.wwwww.',
];
const CROWN_COLOR = { w: PAL.wood, g: PAL.glow, f: PAL.fur, e: PAL.ember, a: PAL.berry };
// 네 갈래 반짝임 (외곽선 뒤에 찍어요)
function twinkle(g, x, y, r) {
  for (let k = 1; k <= r; k++) for (const [dx, dy] of [[k, 0], [-k, 0], [0, k], [0, -k]]) g.set(x + dx, y + dy, PAL.ember);
  g.set(x, y, r ? PAL.fur : PAL.ember);
}
const SPARKS = [[2, 3, 1], [16, 2, 1], [22, 3, 0], [2, 14, 0], [13, 15, 0], [19, 1, 0]];

// frame: 0·1·2 … 헤엄칠 때 꼬리와 반짝임이 움직여요
export function fishGrid(id, soft, frame = 0) {
  const g = body(id, [0, 1, 0, -1][((frame % 4) + 4) % 4]);
  g.outline(PAL.wood); // 그림책처럼 부드러운 테두리
  if (id === 'goldfish') {
    CROWN.forEach((row, j) => [...row].forEach((ch, i) => { if (CROWN_COLOR[ch]) g.set(i + 5, j + 2, CROWN_COLOR[ch]); }));
    SPARKS.forEach(([x, y, r], i) => {
      const phase = (((frame + i) % 4) + 4) % 4;
      twinkle(g, x, y, phase === 1 ? r : 0);
    });
  }
  return g;
}
