// 가구 도트: 캡슐마다 다른 모양·색 + 1px 부드러운 외곽선. 크기와 놓는 곳(벽/바닥)은 data.js의 FURNI 표에서.
import { PAL } from './palette.js?v=ea43cb644b';
import { Grid } from './pixel.js?v=ea43cb644b';
import { FURNI } from './data.js?v=ea43cb644b';
import { HD_FURNI } from './art_croissant.js?v=ea43cb644b';

// 색 → [밝음, 중간, 그늘]
const TONES = {
  straw: ['cream', 'straw', 'caramel'], tan: ['straw', 'tan', 'wood'], ember: ['straw', 'ember', 'clay'],
  rose: ['blush', 'rose', 'berry'], berry: ['rose', 'berry', 'clayDark'], fur: ['fur', 'cream', 'furShade'],
  glow: ['fur', 'glow', 'straw'], wood: ['tan', 'wood', 'bark'], moss: ['olive', 'moss', 'bark'],
  dusk: ['lavender', 'dusk', 'bark'], lavender: ['fur', 'lavender', 'dusk'], sprout: ['sprout', 'olive', 'moss'],
  mist: ['fur', 'mist', 'dusk'], mint: ['fur', 'mint', 'glass'],
};

// 가구마다 모양과 색이 모두 달라요. P = 팔레트
const P = PAL;
const dots = (g, list, c, w = 1, h = w) => { for (const [x, y] of list) g.rect(x, y, w, h, c); };
const tri = (g, a, b, c, col) => g.fillPoly([{ x: a[0], y: a[1] }, { x: b[0], y: b[1] }, { x: c[0], y: c[1] }], col);
const ART = {
  snowpine: g => { tri(g, [9, 1], [3, 9], [15, 9], P.moss); tri(g, [9, 5], [1, 15], [17, 15], P.olive); for (const [x, y, w] of [[7, 3, 4], [4, 8, 4], [11, 8, 3], [2, 14, 5], [8, 13, 3], [12, 14, 4]]) { g.rect(x, y, w, 1, P.fur); g.rect(x + 1, y - 1, w - 2, 1, P.fur); }
    g.rect(8, 15, 3, 2, P.wood); g.rect(3, 17, 12, 2, P.mist); g.rect(4, 19, 10, 5, P.dusk); g.rect(5, 19, 2, 4, P.mist); dots(g, [[8, 21], [11, 21]], P.fur); },
  sled: g => { g.rect(3, 4, 20, 3, P.tan); g.rect(3, 4, 20, 1, P.straw); g.rect(3, 7, 20, 1, P.wood); for (const x of [6, 18]) g.rect(x, 8, 2, 4, P.wood);
    g.rect(1, 12, 22, 2, P.berry); g.rect(22, 10, 3, 2, P.berry); g.rect(24, 7, 2, 4, P.berry); g.set(23, 6, P.berry); g.line(24, 5, 12, 1, P.straw); g.rect(7, 2, 8, 3, P.fur); g.rect(9, 1, 4, 1, P.fur); },
  igloo: g => { g.ellipse(15, 19, 14, 17, P.fur); g.rect(0, 20, 32, 4, null); for (let y = 7; y < 20; y += 5) { g.rect(2, y, 26, 1, P.mist); for (let x = 5 + (y % 2) * 4; x < 27; x += 8) g.rect(x, y - 4, 1, 4, P.mist); }
    g.ellipse(25, 17, 6.5, 6.5, P.furShade); g.rect(19, 17, 13, 5, P.furShade); g.ellipse(26, 18, 4, 4.4, P.dusk); g.rect(22, 18, 9, 4, P.dusk); g.rect(0, 20, 21, 2, P.mist); },
  crystalpot: g => { for (const [x, top, w, c, h] of [[7, 0, 5, 'mint', 'fur'], [2, 5, 4, 'lilac', 'fur'], [12, 4, 4, 'glass', 'fur']]) { tri(g, [x + w / 2, top], [x, top + 4], [x + w, top + 4], P[c]); g.rect(x, top + 4, w, 11 - top, P[c]); g.rect(x + 1, top + 2, 1, 9 - top, P[h]); }
    g.rect(1, 13, 16, 2, P.lavender); g.ellipse(9, 16, 7, 4, P.lavender); g.rect(3, 15, 2, 3, P.lilac); dots(g, [[8, 16], [12, 17]], P.glow); },
  glasschair: g => { g.ellipse(8, 6, 6, 6, P.glass); g.rect(2, 6, 12, 7, P.glass); g.ellipse(8, 6, 3, 3.4, P.mint); g.rect(4, 3, 1, 6, P.fur); g.rect(1, 12, 14, 3, P.lilac); g.rect(1, 12, 14, 1, P.fur); g.line(3, 15, 1, 21, P.lavender); g.line(12, 15, 14, 21, P.lavender); g.rect(4, 17, 8, 1, P.lavender); },
  lyre: g => { g.ellipse(10, 13, 9, 11, P.glow); g.ellipse(10, 11, 6, 9, null); g.rect(5, 0, 11, 8, null); dots(g, [[1, 3], [17, 3]], P.glow, 2, 4); g.rect(3, 6, 15, 2, P.straw); for (const [x, c] of [[6, 'mint'], [8, 'glass'], [10, 'lilac'], [12, 'blush'], [14, 'mist']]) g.rect(x, 8, 1, 13, P[c]);
    g.rect(8, 23, 5, 2, P.straw); g.rect(5, 25, 11, 3, P.lavender); g.rect(5, 25, 11, 1, P.lilac); },
  mushpot: g => { for (const [cx, cy, rx, c] of [[6, 5, 5.4, 'clay'], [13, 8, 4.4, 'straw']]) { g.rect(cx - 1, cy, 3, 8, P.cream); g.ellipse(cx, cy, rx, 3.4, P[c]); g.rect(cx - Math.floor(rx), cy + 2, Math.ceil(rx) * 2, 2, null); dots(g, [[cx - 2, cy - 2], [cx + 2, cy]], P.fur, 2, 1); }
    g.rect(1, 12, 16, 2, P.wood); g.rect(3, 14, 12, 5, P.tan); g.rect(4, 14, 2, 4, P.straw); g.rect(2, 12, 4, 1, P.olive); g.rect(10, 12, 5, 1, P.sprout); },
  mushtable: g => { g.rect(9, 7, 6, 9, P.cream); g.rect(13, 7, 2, 9, P.furShade); g.rect(7, 15, 10, 2, P.straw); g.ellipse(12, 5, 12, 4.4, P.tan); g.ellipse(12, 4, 11, 3.2, P.straw); dots(g, [[5, 3], [15, 2], [18, 5]], P.cream, 3, 1);
    g.rect(2, 8, 20, 1, P.wood); g.rect(7, 0, 3, 3, P.berry); g.rect(8, 0, 1, 1, P.fur); dots(g, [[3, 15], [20, 14]], P.olive, 2, 2); },
  mushhouse: g => { g.rect(6, 12, 17, 18, P.cream); g.rect(19, 12, 4, 18, P.furShade); g.ellipse(14, 11, 14, 11, P.clay); g.rect(0, 14, 28, 9, null); g.rect(1, 12, 26, 2, P.clayDark); for (const [x, y, r] of [[7, 6, 2.6], [17, 3, 2], [22, 9, 2.4], [13, 9, 1.4]]) g.ellipse(x, y, r, r * 0.8, P.fur);
    g.ellipse(12, 22, 4, 4, P.wood); g.rect(8, 22, 9, 8, P.wood); g.rect(11, 20, 1, 10, P.tan); g.set(15, 25, P.glow); g.ellipse(19.5, 18, 2.4, 2.4, P.glow); g.rect(19, 16, 1, 5, P.wood); dots(g, [[2, 27], [23, 28]], P.olive, 4, 2); },
  berrypot: g => { g.ellipse(8, 6, 6.5, 4.5, P.olive); g.ellipse(5, 4, 3, 2.2, P.sprout); g.ellipse(11, 7, 3, 2, P.moss);
    g.rect(2, 8, 12, 2, P.blush); g.rect(3, 10, 10, 5, P.rose); g.rect(4, 14, 8, 1, P.berry); g.rect(5, 11, 1, 3, P.blush);
    for (const [x, y] of [[1, 9], [12, 10], [7, 5], [2, 3], [10, 2]]) { g.rect(x, y, 3, 2, P.berry); g.rect(x + 1, y + 2, 1, 1, P.berry); g.set(x + 1, y - 1, P.moss); g.set(x, y, P.blush); } },
  cupstool: g => { g.ellipse(7, 6, 6.5, 3.4, P.fur); g.ellipse(7, 4, 4.6, 2.6, P.cream); g.ellipse(7, 2.8, 2.6, 1.8, P.fur); g.rect(6, 0, 2, 2, P.berry);
    for (let y = 8; y < 16; y++) { const in_ = Math.floor((y - 8) / 3); for (let x = 2 + in_; x < 12 - in_ + 0; x++) g.set(x, y, x % 3 === 0 ? P.dusk : P.mist); } dots(g, [[4, 5], [9, 6], [7, 3]], P.rose); },
  cakebed: g => { g.ellipse(6, 8, 5, 6, P.rose); g.rect(1, 8, 10, 12, P.rose); g.ellipse(6, 8, 3, 4, P.blush); g.rect(28, 11, 5, 10, P.berry);
    g.rect(6, 12, 24, 4, P.fur); g.ellipse(10, 11.5, 4, 2.4, P.fur); g.rect(14, 12, 17, 5, P.blush); for (let x = 15; x < 31; x += 4) g.ellipse(x + 1, 17, 1.6, 2, P.blush);
    g.rect(4, 17, 28, 3, P.straw); g.rect(4, 19, 28, 1, P.caramel); dots(g, [[18, 13], [24, 14], [28, 13]], P.berry, 2, 1); dots(g, [[4, 20], [30, 20]], P.wood, 2, 2); },
  poinsettia: g => { for (const [x, y] of [[2, 6], [14, 6], [4, 10], [12, 10]]) tri(g, [8, 7], [x, y - 2], [x, y + 2], P.moss);
    for (const [x, y] of [[8, 0], [2, 3], [14, 3], [4, 10], [12, 10]]) tri(g, [x, y], [8 - (y - 6) * 0.35 - 1, 7], [9 + (y - 6) * 0.35, 5], P.berry);
    g.ellipse(8, 6.5, 3.6, 3, P.berry); dots(g, [[7, 6], [9, 7], [8, 5]], P.glow); g.rect(3, 11, 10, 2, P.glow); g.rect(4, 13, 8, 4, P.straw); g.rect(5, 16, 6, 1, P.caramel); },
  gifts: g => { g.rect(1, 8, 12, 10, P.moss); g.rect(1, 8, 12, 2, P.olive); g.rect(6, 8, 2, 10, P.glow);
    g.rect(11, 11, 8, 7, P.berry); g.rect(11, 11, 8, 1, P.rose); g.rect(11, 14, 8, 1, P.fur);
    g.rect(5, 3, 8, 5, P.cream); g.rect(8, 3, 2, 5, P.berry); g.ellipse(6.5, 2, 2, 1.6, P.berry); g.ellipse(11.5, 2, 2, 1.6, P.berry); dots(g, [[3, 12], [10, 15]], P.sprout); },
  xmastree: g => { tri(g, [12, 3], [5, 12], [19, 12], P.olive); tri(g, [12, 7], [3, 19], [21, 19], P.moss); tri(g, [12, 12], [1, 27], [23, 27], P.olive);
    g.rect(10, 26, 5, 4, P.wood); g.rect(8, 29, 9, 3, P.clay); g.rect(10, 0, 5, 3, P.glow); g.rect(12, 0, 1, 5, P.glow);
    for (const [x, y, c] of [[9, 9, 'berry'], [15, 14, 'glow'], [7, 17, 'fur'], [13, 20, 'berry'], [5, 24, 'glow'], [18, 23, 'dusk'], [10, 24, 'fur']]) g.rect(x, y, 2, 2, P[c]); },
  fern: g => { for (const [x, y] of [[0, 6], [2, 2], [7, 0], [12, 0], [15, 3], [17, 7]]) { g.line(9, 11, x, y, P.moss); for (let t = 0.3; t < 1; t += 0.22) { const px = 9 + (x - 9) * t, py = 11 + (y - 11) * t; g.rect(px - 1, py, 3, 1, P.olive); g.set(px, py - 1, P.sprout); } }
    g.rect(3, 10, 12, 2, P.furShade); g.rect(4, 12, 10, 5, P.stone); g.rect(5, 16, 8, 1, P.wood); g.rect(6, 12, 1, 4, P.furShade); },
  logpile: g => { for (const [x, y] of [[5, 10], [11, 10], [17, 10], [8, 5], [14, 5]]) { g.ellipse(x, y, 4.2, 3.8, P.bark); g.ellipse(x, y, 3, 2.8, P.straw); g.ellipse(x, y, 1.6, 1.4, P.tan); g.set(x, y, P.wood); } g.rect(1, 14, 20, 1, P.bark); },
  tent: g => { tri(g, [15, 2], [0, 23], [30, 23], P.ember); tri(g, [15, 2], [18, 23], [30, 23], P.clay); tri(g, [12, 9], [6, 23], [18, 23], P.bark); tri(g, [12, 9], [6, 23], [10, 23], P.straw);
    g.rect(15, 0, 1, 4, P.wood); g.rect(16, 0, 5, 2, P.moss); dots(g, [[20, 14], [23, 18]], P.straw, 2, 1); g.rect(0, 23, 30, 1, P.wood); },
  terrarium: g => { g.ellipse(7, 7, 6, 6.5, P.glass); g.rect(1, 7, 12, 7, P.glass); g.line(7, 13, 7, 7, P.moss); g.ellipse(7, 6, 3, 2.4, P.lavender); g.ellipse(7, 6, 1.2, 1, P.glow); g.rect(4, 11, 3, 1, P.olive); g.rect(8, 10, 2, 1, P.olive);
    g.rect(3, 4, 1, 5, P.fur); g.rect(0, 14, 14, 2, P.dusk); g.rect(2, 16, 10, 2, P.wood); },
  mobile: g => { g.rect(1, 1, 20, 2, P.wood); g.rect(10, 0, 2, 1, P.bark); for (const [x, h] of [[3, 8], [11, 5], [18, 11]]) g.rect(x, 3, 1, h, P.stone);
    g.ellipse(11, 13, 5.4, 5.4, P.glow); g.ellipse(13.6, 11, 4.4, 4.4, null); g.rect(1, 12, 5, 1, P.lavender); g.rect(3, 10, 1, 5, P.lavender); g.rect(2, 11, 3, 3, P.lavender);
    g.rect(16, 15, 5, 1, P.dusk); g.rect(18, 13, 1, 5, P.dusk); g.rect(17, 14, 3, 3, P.dusk); },
  telescope: g => { for (const x of [3, 10, 16]) g.line(10, 13, x, 23, P.wood); g.rect(9, 11, 3, 4, P.bark);
    for (let k = 0; k < 4; k++) g.line(2, 14 + k - 2, 15, 3 + k - 1, k < 1 ? P.mist : P.dusk); g.ellipse(16.5, 4, 3, 3.6, P.glow); g.ellipse(17, 3.6, 1.4, 2, P.glass); g.rect(1, 12, 3, 4, P.straw); },
  cattail: g => { for (const [x, y] of [[3, 2], [7, 0], [11, 4]]) { g.line(7, 15, x, y + 2, P.olive); g.rect(x - 1, y + 1, 3, 6, P.wood); g.rect(x - 1, y + 1, 1, 5, P.tan); g.set(x, y, P.moss); }
    g.line(6, 15, 0, 8, P.sprout); g.line(8, 15, 13, 11, P.sprout); g.rect(4, 14, 6, 2, P.clayDark); g.ellipse(7, 19.5, 5.5, 4.4, P.clay); g.rect(3, 18, 8, 1, P.straw); g.rect(4, 20, 1, 2, P.tan); },
  mushstool: g => { g.rect(5, 7, 6, 6, P.cream); g.rect(9, 7, 2, 6, P.furShade); g.ellipse(8, 6, 8, 5.5, P.berry); g.rect(0, 7, 16, 2, P.clayDark); g.rect(0, 9, 5, 3, null); g.rect(11, 9, 5, 3, null); dots(g, [[3, 3], [9, 1], [12, 5]], P.fur, 2, 2); dots(g, [[6, 5]], P.blush, 2, 1); },
  jarlamp: g => { g.rect(3, 0, 6, 1, P.bark); g.rect(2, 1, 8, 3, P.wood); g.rect(2, 1, 8, 1, P.tan); g.ellipse(6, 11, 6, 7.5, P.glass); g.rect(1, 9, 10, 8, P.glass); g.ellipse(6, 13, 3.6, 3.4, P.glow);
    dots(g, [[4, 8], [8, 10], [5, 13], [7, 6]], P.fur); dots(g, [[3, 15], [8, 14]], P.sprout); g.rect(2, 7, 1, 7, P.fur); g.rect(2, 18, 8, 1, P.moss); },
};

// soft: 외곽선 색 고르기 (sprites.js?v=ea43cb644b)
export function furniGrid(type, soft) {
  const f = FURNI[type], k = f.hd ? 2 : 1, g = new Grid(f.w * k, f.h * k);
  if (f.hd) { HD_FURNI[type](g, soft); return g; } // 세밀한 가구는 2배 해상도 (조각마다 외곽선이 있어요)
  ART[type](g);
  g.selout(soft);
  return g;
}

/* ── 바닥재·벽지: 무늬 6가지 × 기계 색. 방 전체와 아이콘에 같은 함수를 써요 ── */
const SURFACE = {
  floor: [
    (x, y) => ((x >> 3) + (y >> 3)) % 2,                                     // 체크 타일
    (x, y) => (((x + y) >> 3) + ((x - y + 96) >> 3)) % 2,                    // 마름모 타일
    (x, y) => (y % 9 === 0 || (x + (Math.floor(y / 9) % 2) * 16) % 32 === 0 ? 2 : 0), // 넓은 마루
    (x, y) => (y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 5) % 10 === 0 ? 1 : 0),  // 작은 벽돌 타일
    (x, y) => { const a = x % 12, b = (y + (Math.floor(x / 12) % 2) * 6) % 12; return Math.abs(a - 5) + Math.abs(b - 5) <= 2 ? 1 : 0; }, // 별 조각
    (x, y) => ((Math.floor(x / 8) + Math.floor(y / 8)) % 2 ? (x % 3 === 0 ? 1 : 0) : (y % 3 === 0 ? 1 : 0)), // 바구니 짜임
  ],
  wall: [
    x => (x % 12 < 4 ? 1 : 0),                                               // 줄무늬
    (x, y) => ((x + (Math.floor(y / 8) % 2) * 5) % 10 < 3 && y % 8 < 3 ? 1 : 0),      // 물방울
    (x, y) => { const a = (x + (Math.floor(y / 12) % 2) * 7) % 14 - 4, b = y % 12 - 4; return Math.abs(a) + Math.abs(b) === 2 ? 1 : !a && !b ? 2 : 0; }, // 작은 꽃
    (x, y) => (y % 10 === 0 || x % 16 === 0 ? 1 : 0),                        // 격자
    (x, y) => { const a = (x + (Math.floor(y / 11) % 2) * 8) % 16 - 5, b = y % 11 - 4; return (!a && Math.abs(b) <= 2) || (!b && Math.abs(a) <= 2) ? 1 : 0; }, // 반짝 별
    (x, y) => { const a = (x + (Math.floor(y / 9) % 2) * 6) % 12, b = y % 9; return a >= 3 && a <= 7 && b === 7 - a + 2 || (a >= 4 && a <= 6 && b === 7 - a + 3) ? 1 : 0; }, // 나뭇잎
    (x, y) => { const a = x % 8, drip = 4 + ((x >> 3) * 5) % 6; return y < drip - Math.abs(a - 3) ? 2 : (x * 3 + y * 7) % 37 === 0 ? 1 : 0; }, // 고드름과 눈발
    (x, y) => { const k = Math.floor((x + Math.sin(y / 5) * 4 + 16) / 6) % 4; return k === 1 ? 1 : k === 3 && y % 3 ? 2 : 0; }, // 빛 커튼
    (x, y) => { const a = (x + (Math.floor(y / 12) % 2) * 8) % 16 - 7, b = (y % 12) - 4; return (b === 0 && Math.abs(a) <= 3) || (b === -1 && Math.abs(a) <= 2) || (b === -2 && !a) ? 2 : !a && b > 0 && b <= 2 ? 1 : 0; }, // 작은 버섯
  ],
};
export function surfaceGrid(kind, style, color, w, h) {
  const g = new Grid(w, h);
  const [hi, mid, lo] = (TONES[color] || TONES.tan).map(k => PAL[k]);
  const f = SURFACE[kind][style % SURFACE[kind].length];
  const cols = kind === 'wall' ? [hi, mid, lo] : [mid, hi, lo];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) g.set(x, y, cols[f(x, y)]);
  return g;
}
// 목록에 보이는 견본: 바닥재는 비스듬한 판, 벽지는 두루마리 천
export function swatchGrid(kind, style, color, soft) {
  const g = new Grid(18, 16), p = surfaceGrid(kind, style, color, 32, 28);
  for (let y = 0; y < 14; y++) for (let x = 0; x < 16; x++) {
    if (kind === 'floor' && (y < 3 || Math.abs(x - 7.5) > 4.5 + (y - 3) * 0.36)) continue; // 비스듬한 판
    g.set(x + 1, y + 1, p.get(x * 2, y * 2));
  }
  if (kind === 'floor') for (let x = 1; x < 17; x++) if (g.get(x, 14)) g.set(x, 14, PAL.wood);
  if (kind === 'wall') { g.rect(1, 1, 16, 2, PAL.wood); g.rect(1, 13, 16, 2, PAL.tan); }
  g.selout(soft);
  return g;
}
