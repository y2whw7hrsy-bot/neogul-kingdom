// 크루아상 캡슐의 세밀한 그림 (작은 도트, 등급이 높을수록 화려하게).
// 가구·벽지는 방 도트의 2배 해상도, 
import { PAL as P } from './palette.js?v=ea43cb644b';
import { Grid, fromMap } from './pixel.js?v=ea43cb644b';

/* ── 그리기 도우미: 왼쪽 위에서 빛이 드는 3단 명암. 조각마다 외곽선을 둘러 겹쳐요 ── */
function part(g, soft, draw) { const l = new Grid(g.w, g.h); draw(l); l.selout(soft); g.blit(l); }
function ball(g, cx, cy, rx, ry, [hi, mid, lo]) {
  g.ellipse(cx, cy, rx, ry, P[lo]);
  g.ellipse(cx - rx * 0.08, cy - ry * 0.12, rx * 0.88, ry * 0.84, P[mid]);
  g.ellipse(cx - rx * 0.34, cy - ry * 0.42, rx * 0.34, ry * 0.26, P[hi]);
}
function box(g, x, y, w, h, [hi, mid, lo]) {
  g.rect(x, y, w, h, P[mid]); g.rect(x, y, w, 1, P[hi]); g.rect(x, y, 1, h, P[hi]);
  g.rect(x + w - 2, y + 1, 2, h - 1, P[lo]); g.rect(x + 1, y + h - 1, w - 1, 1, P[lo]);
}
const BREAD = ['glow', 'caramel', 'wood'], CRUST = ['straw', 'tan', 'wood'], DOUGH = ['fur', 'straw', 'caramel'];
const dots = (g, list, c) => { for (const [x, y] of list) g.set(x, y, P[c]); };
const spark = (g, x, y, c = 'fur', r = 2) => { for (let i = -r; i <= r; i++) { g.set(x + i, y, P[c]); g.set(x, y + i, P[c]); } g.set(x, y, P.fur); };
// 초승달 모양 크루아상: 작아도 알아보게 도트 지도로 (s < 0.8 이면 더 작은 것)
const CROISSANT = ['....wwwwwww....', '..wwgsusgsuww..', '.wgsusssusssuw.', 'wssusssusssussw', 'wuuuwwwwwwwuuuw', '.ww.........ww.'];
const CROISSANT_S = ['..wwwww..', '.wgsusuw.', 'wssusussw', 'wuwwwwwuw', '.w.....w.'];
function croissant(g, soft, cx, cy, s = 1) {
  const m = fromMap(s < 0.8 ? CROISSANT_S : CROISSANT);
  g.blit(m, Math.round(cx - m.w / 2), Math.round(cy - m.h / 2));
}
// 둥근 식빵 / 번
function bun(g, soft, cx, cy, rx, ry) {
  part(g, soft, l => { ball(l, cx, cy, rx, ry, CRUST); });
  for (let i = -1; i <= 1; i++) g.line(cx + i * rx * 0.45 - 1, cy - ry * 0.45, cx + i * rx * 0.45 + 1, cy + ry * 0.05, P.glow);
}

/* ───────── 가구 (크기 = FURNI 의 w·h × 2) ───────── */
export const HD_FURNI = {
  // 노멀: 바게트 바구니
  breadbasket: (g, s) => {
    for (const [x, y] of [[8, 14], [18, 9], [28, 12]]) {
      part(g, s, l => { for (let t = 0; t <= 8; t++) l.ellipse(x + t * 0.9, y + 12 - t * 1.5, 3.2, 2.8, P.caramel); });
      for (let t = 1; t <= 7; t += 2) g.line(x + t * 0.9 - 2, y + 11 - t * 1.5, x + t * 0.9 + 1, y + 13 - t * 1.5, P.glow);
    }
    bun(g, s, 9, 18, 6, 4.5);
    part(g, s, l => { l.fillPoly([[2, 20], [38, 20], [35, 35], [5, 35]].map(([x, y]) => ({ x, y })), P.tan); });
    for (let y = 22, r = 0; y < 34; y += 3, r++) for (let x = 5 + (r % 2) * 3; x < 35; x += 6) { g.rect(x, y, 3, 2, P.wood); g.rect(x, y, 3, 1, P.straw); }
    part(g, s, l => { box(l, 1, 18, 38, 4, CRUST); });
    for (let x = 4; x < 37; x += 4) g.line(x, 21, x + 2, 19, P.wood);
    part(g, s, l => { l.fillPoly([[22, 21], [33, 21], [31, 29], [27, 27], [24, 30]].map(([x, y]) => ({ x, y })), P.fur); });
    for (let x = 24; x < 32; x += 3) g.rect(x, 22, 1, 5, P.rose);
    g.rect(23, 24, 9, 1, P.rose);
  },
  // 노멀(새 가구): 세 단 빵 진열대
  breadshelf: (g, s) => {
    part(g, s, l => { box(l, 3, 6, 3, 40, ['tan', 'wood', 'bark']); box(l, 38, 6, 3, 40, ['tan', 'wood', 'bark']); });
    part(g, s, l => { box(l, 1, 3, 42, 4, CRUST); });
    for (const y of [18, 31, 43]) part(g, s, l => { box(l, 2, y, 40, 3, CRUST); });
    bun(g, s, 12, 14, 5.5, 4); bun(g, s, 23, 14.5, 4.5, 3.5); croissant(g, s, 34, 14, 0.8);
    croissant(g, s, 13, 26.5, 0.95);
    for (const x of [24, 32]) { part(g, s, l => { box(l, x, 23, 6, 8, ['fur', 'glass', 'dusk']); }); part(g, s, l => { box(l, x, 21, 6, 2, ['straw', 'tan', 'wood']); }); g.rect(x + 1, 27, 4, 3, x === 24 ? P.berry : P.ember); }
    part(g, s, l => { for (let t = 0; t < 7; t++) l.ellipse(9 + t * 2.6, 39.5 - t * 0.2, 2.6, 2.4, P.caramel); });
    for (let t = 1; t < 7; t += 2) g.line(8 + t * 2.6, 38, 10 + t * 2.6, 41, P.glow);
    bun(g, s, 34, 39, 5, 3.8);
    part(g, s, l => { box(l, 4, 46, 4, 2, ['tan', 'wood', 'bark']); box(l, 36, 46, 4, 2, ['tan', 'wood', 'bark']); });
  },
  // 레어: 아치 벽돌 화덕 (불빛 · 굴뚝 · 간판 · 갓 구운 빵)
  brickoven: (g, s) => {
    part(g, s, l => { box(l, 40, 6, 9, 16, ['tan', 'clay', 'clayDark']); box(l, 38, 3, 13, 4, ['furShade', 'stone', 'bark']); });
    for (const [x, y, r] of [[45, 0, 1.6], [50, 0, 1]]) g.ellipse(x, y + 1, r, r, P.fur);
    part(g, s, l => { l.ellipse(30, 30, 27, 22, P.clay); l.rect(3, 30, 54, 17, P.clay); });
    for (let y = 11, r = 0; y < 46; y += 5, r++) for (let x = 5 + (r % 2) * 5; x < 55; x += 10) {
      if (((x + 4 - 30) / 25) ** 2 + ((y + 1 - 30) / 21) ** 2 > 1 && y < 30) continue;
      g.rect(x, y, 8, 3, (x + y) % 3 ? P.tan : P.caramel); g.rect(x, y, 8, 1, P.straw); g.rect(x, y + 3, 8, 1, P.clayDark);
    }
    part(g, s, l => { l.ellipse(30, 33, 17, 15, P.straw); l.rect(13, 33, 34, 12, P.straw); });
    g.ellipse(30, 34, 14, 12, P.ink); g.rect(16, 34, 28, 11, P.ink);
    for (let a = 0; a <= 8; a++) { const t = Math.PI * (1 + a / 8); g.line(30 + Math.cos(t) * 14, 33 + Math.sin(t) * 12, 30 + Math.cos(t) * 17, 33 + Math.sin(t) * 15, P.wood); }
    for (const [x, y, rx, ry, c] of [[22, 42, 4, 5, 'berry'], [38, 42, 4, 4.4, 'berry'], [30, 41, 6, 7, 'ember'], [30, 43, 3.4, 4.4, 'glow'], [30, 44, 1.6, 2.2, 'fur']]) g.ellipse(x, y, rx, ry, P[c]);
    part(g, s, l => { box(l, 18, 40, 24, 2, ['tan', 'wood', 'bark']); });
    bun(g, s, 24, 37.5, 4, 2.8); croissant(g, s, 36, 37, 0.65);
    part(g, s, l => { box(l, 1, 45, 58, 4, ['fur', 'furShade', 'stone']); box(l, 4, 49, 52, 3, ['furShade', 'stone', 'bark']); });
    part(g, s, l => { l.ellipse(14, 14, 7, 5.4, P.fur); });
    croissant(g, s, 14, 13.6, 0.62);
    spark(g, 54, 26, 'glow', 2); spark(g, 4, 24, 'fur', 1);
  },
};

/* ───────── 벽지 (너비 w × 높이 h, 방 도트의 2배): 차양 · 줄무늬 · 크루아상 액자 무늬 · 아래 원목 판 ───────── */
export const HD_WALL = {
  croissant: (g, s) => {
    const w = g.w, h = g.h;
    g.rect(0, 0, w, h, P.cream);
    for (let x = 0; x < w; x += 12) { g.rect(x, 0, 4, h, P.fur); g.rect(x + 5, 0, 1, h, P.straw); }
    for (let y = 20, r = 0; y < h - 18; y += 16, r++) for (let x = 14 + (r % 2) * 18; x < w - 4; x += 36) { spark(g, x, y, 'glow', 2); dots(g, [[x - 9, y + 8], [x + 9, y + 8]], 'caramel'); }
    for (let x = 0, i = 0; x < w; x += 16, i++) { const c = i % 2 ? 'fur' : 'rose'; g.rect(x, 0, 16, 7, P[c]); g.ellipse(x + 8, 7, 8, 4.4, P[c]); g.rect(x, 0, 16, 1, P.berry); for (let k = 0; k < 16; k++) { const d = ((k + 0.5 - 8) / 8) ** 2; g.set(x + k, Math.round(7 + 4.4 * Math.sqrt(Math.max(0, 1 - d))), P[i % 2 ? 'furShade' : 'berry']); } }
    const top = h - 14;
    g.rect(0, top, w, 14, P.tan); g.rect(0, top, w, 2, P.glow); g.rect(0, top + 2, w, 1, P.wood);
    for (let x = 2; x < w; x += 20) { box(g, x, top + 5, 16, 7, ['straw', 'tan', 'wood']); g.set(x + 8, top + 8, P.glow); }
  },
};
export function wallHD(key, w, h, soft) { const g = new Grid(w, h); HD_WALL[key](g, soft); return g; }
