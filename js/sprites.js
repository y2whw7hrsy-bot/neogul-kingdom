// 도트 그래픽 생성기: 너구리 스프라이트(표정/포즈/성장/개체차), 먹이·소품·재료 아이콘, 마당 배경.
import { PAL } from './palette.js?v=28451249e5';
import { Grid, fromMap, mulberry32 } from './pixel.js?v=28451249e5';
import { ITEMS, FURNI, NPCS, RARITY, FISH } from './data.js?v=28451249e5';
import { furniGrid, swatchGrid } from './furniture.js?v=28451249e5';
import { wallHD } from './art_croissant.js?v=28451249e5';
import { fxGrid, fxIcon } from './fxart.js?v=28451249e5';
import { MUSHROOMS } from './fairyring.js?v=28451249e5';
import { paintDeco } from './racdeco.js?v=28451249e5';
import { accLayer, accIcon, bgHD, floorHD, goodGrid, soilGrid, pouchGrid, yardArtGrid, uiArtGrid, arrowGrid } from './art.js?v=28451249e5';
import { fishGrid } from './fishart.js?v=28451249e5';

const cache = new Map();
function cached(key, make) {
  let c = cache.get(key);
  if (!c) { c = make(); cache.set(key, c); }
  return c;
}

/* ───────────────────────── 너구리 ───────────────────────── */
export const RW = 28, RH = 24, RCX = 13, RFOOT = 22;
const mir = x => 25 - x; // 좌우 대칭 (중심 x=13)

// 눈: 마스크 안의 작은 까만 점 (1px 폭)
const EYES = {
  open:   [[9, 0], [9, 1]],
  blink:  [[8, 1], [9, 1]],
  grumpy: [[8, 0], [9, 1], [8, 2]],           // > <
  dazed:  [[9, -1], [8, 0], [10, 0], [9, 1]], // o o (멍)
  sleep:  [[8, 0], [9, 1], [10, 0]],          // ᴗ ᴗ
};

/* ── 부드러운 유채색 외곽선: 안쪽 색 → [윗변·옆변, 아랫변] ── */
const OUT = {};
for (const [k, a, b] of [
  ['fur', 'taupe', 'stone'], ['cream', 'taupe', 'stone'], ['furShade', 'stone', 'wood'], ['taupe', 'stone', 'wood'],
  ['straw', 'caramel', 'tan'], ['caramel', 'tan', 'wood'], ['tan', 'wood', 'bark'], ['wood', 'bark', 'bark'],
  ['glow', 'straw', 'caramel'], ['ember', 'clay', 'clayDark'], ['rose', 'berry', 'clayDark'], ['blush', 'rose', 'berry'],
  ['berry', 'clayDark', 'bark'], ['sprout', 'olive', 'moss'], ['mint', 'olive', 'moss'], ['olive', 'moss', 'bark'], ['moss', 'bark', 'bark'],
  ['mist', 'dusk', 'dusk'], ['lilac', 'lavender', 'dusk'], ['lavender', 'dusk', 'bark'], ['dusk', 'bark', 'bark'],
  ['glass', 'dusk', 'dusk'], ['stone', 'wood', 'bark'], ['bark', 'bark', 'ink'], ['ink', 'ink', 'ink'],
  ['clay', 'clayDark', 'bark'], ['clayDark', 'bark', 'ink'],
]) OUT[PAL[k]] = [PAL[a], PAL[b]];
export const soft = (c, edge) => { const o = OUT[c] || [PAL.stone, PAL.bark]; return edge === 'bottom' ? o[1] : o[0]; };

// 털 색 세트: [밝음, 중간, 그늘, 마스크, 꼬리 줄무늬]
const COATS = {
  cream:   ['fur', 'cream', 'furShade', 'stone', 'bark'],
  caramel: ['cream', 'straw', 'caramel', 'tan', 'wood'],
  berry:   ['fur', 'blush', 'rose', 'tan', 'berry'],
  honey:   ['cream', 'glow', 'caramel', 'tan', 'wood'],
  ember:   ['straw', 'caramel', 'tan', 'wood', 'bark'],
  lilac:   ['fur', 'lilac', 'lavender', 'dusk', 'dusk'],
  mist:    ['fur', 'mist', 'dusk', 'stone', 'dusk'],
  gray:    ['furShade', 'taupe', 'stone', 'bark', 'ink'],
  snow:    ['fur', 'fur', 'furShade', 'stone', 'berry'],
  elder:   ['cream', 'furShade', 'taupe', 'stone', 'wood'],
  frost:   ['fur', 'fur', 'mist', 'mist', 'dusk'],
  aurora:  ['fur', 'glass', 'mist', 'dusk', 'lavender'],
  mush:    ['fur', 'cream', 'straw', 'caramel', 'clay'],
};
const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dith = (x, y) => BY[(y & 3) * 4 + (x & 3)] / 16 - 0.5;
// 3단 명암: 왼쪽 위가 밝고 오른쪽 아래가 그늘, 경계는 디더 도트로 부드럽게
const shade3 = (x, y, cx, cy, col) => {
  const t = -(x - cx) * 0.05 - (y - cy) * 0.09 + dith(x, y) * 0.35;
  return t > 0.3 ? col[0] : t > -0.75 ? col[1] : col[2];
};

// 악세서리 그리기: type + color(팔레트 키)
function drawAcc(g, acc, ht, ey) {
  const a = new Grid(RW, RH);
  const c = PAL[acc.color] || PAL.rose, c2 = PAL[acc.color2] || PAL.fur;
  let outline = true;
  switch (acc.type) {
    case 'chef':
      a.rect(9, ht - 3, 8, 4, PAL.fur); a.rect(8, ht - 4, 10, 2, PAL.fur);
      a.set(9, ht - 3, PAL.cream); a.set(15, ht - 2, PAL.cream); a.rect(9, ht + 1, 8, 1, c); break;
    case 'beret': a.rect(8, ht - 1, 10, 2, c); a.rect(10, ht - 2, 6, 1, c); a.set(11, ht - 2, PAL.fur); a.set(13, ht - 3, PAL.bark); break;
    case 'crown':
      a.rect(9, ht - 1, 8, 2, PAL.glow);
      for (const x of [9, 11, 14, 16]) a.set(x, ht - 2, PAL.glow);
      a.set(10, ht - 1, PAL.fur);
      a.set(12, ht - 1, c === PAL.glow ? PAL.rose : c); a.set(13, ht - 1, c === PAL.glow ? PAL.rose : c); break;
    case 'beanie':
      a.rect(8, ht - 2, 10, 3, c); a.rect(8, ht + 1, 10, 1, PAL.cream); a.rect(12, ht - 3, 2, 1, PAL.fur);
      for (let x = 9; x < 18; x += 2) a.set(x, ht - 1, soft(c, 'top')); break;
    case 'bandana':
      a.rect(8, ht, 10, 2, c); a.set(18, ht + 1, c); a.set(19, ht + 2, c); a.set(18, ht + 2, c);
      a.set(10, ht, PAL.fur); a.set(14, ht + 1, PAL.fur); break;
    case 'ribbon': for (const [x, y] of [[17, ht], [18, ht + 1], [19, ht], [17, ht + 2], [19, ht + 2]]) a.set(x, y, c); a.set(18, ht + 1, c2 === PAL.fur ? PAL.berry : c2); break;
    case 'flower': for (const [x, y] of [[17, ht + 1], [16, ht + 2], [18, ht + 2], [17, ht + 3]]) a.set(x, y, c); a.set(17, ht + 2, PAL.glow); break;
    case 'headband':
      a.rect(8, ht + 1, 10, 1, c);
      a.set(8, ht, c); a.set(7, ht - 1, c2); a.set(17, ht, c); a.set(18, ht - 1, c2); break;
    case 'glasses':
      outline = false;
      for (const cx of [9, 16]) for (const [x, y] of [[cx - 1, ey - 1], [cx, ey - 1], [cx + 1, ey - 1], [cx - 2, ey], [cx + 2, ey], [cx - 2, ey + 1], [cx + 2, ey + 1], [cx - 1, ey + 2], [cx, ey + 2], [cx + 1, ey + 2]]) g.set(x, y, c === PAL.fur ? PAL.bark : c);
      g.set(12, ey, PAL.bark); g.set(13, ey, PAL.bark); break;
    case 'moon':
      a.rect(9, ht, 8, 1, PAL.cream); a.rect(10, ht - 1, 7, 1, c); a.rect(12, ht - 2, 6, 1, c);
      a.set(18, ht - 2, PAL.glow); a.set(18, ht - 1, PAL.glow); a.set(11, ht - 1, PAL.glow); a.set(14, ht - 2, PAL.fur); break;
    case 'leafcrown':
      a.rect(9, ht, 8, 1, PAL.moss);
      for (const x of [8, 10, 12, 14, 16]) { a.set(x, ht - 1, PAL.sprout); a.set(x + 1, ht - 1, PAL.olive); }
      a.set(11, ht, c); a.set(15, ht, c); break;
    case 'strawberry':
      a.ellipse(13, ht - 0.5, 3, 2.4, PAL.berry);
      for (const [x, y] of [[12, ht - 1], [14, ht], [13, ht + 1]]) a.set(x, y, PAL.fur);
      for (const [x, y] of [[11, ht - 3], [12, ht - 3], [14, ht - 3], [15, ht - 3], [13, ht - 4]]) a.set(x, y, PAL.sprout); break;
    case 'camphat':
      a.rect(9, ht - 2, 8, 3, c); a.rect(7, ht + 1, 12, 1, c); a.rect(9, ht, 8, 1, PAL.straw);
      a.set(10, ht - 2, soft(c, 'top') === c ? PAL.fur : PAL.cream); break;
    case 'starpin': outline = false; for (const [x, y] of [[17, ht + 1], [16, ht + 2], [17, ht + 2], [18, ht + 2], [17, ht + 3]]) g.set(x, y, c === PAL.fur ? PAL.glow : c); break;
    case 'bee':
      outline = false;
      g.set(10, ht - 1, PAL.bark); g.set(9, ht - 2, PAL.bark); g.set(8, ht - 3, PAL.glow);
      g.set(15, ht - 1, PAL.bark); g.set(16, ht - 2, PAL.bark); g.set(17, ht - 3, PAL.glow); break;
  }
  if (outline) { a.selout(soft); g.blit(a); }
}

// 손에 든 시그니처 소품
function drawHeld(g, type) {
  const a = new Grid(RW, RH);
  switch (type) {
    case 'present':
      a.rect(1, 15, 7, 6, PAL.moss); a.rect(4, 15, 1, 6, PAL.glow); a.rect(1, 17, 7, 1, PAL.glow); a.set(3, 14, PAL.glow); a.set(5, 14, PAL.glow); break;
    case 'croissant':
      for (const [x, y] of [[2, 16], [3, 15], [4, 15], [5, 15], [6, 16], [3, 16], [4, 16], [5, 16], [2, 17], [6, 17]]) a.set(x, y, PAL.caramel);
      a.set(4, 15, PAL.straw); a.set(3, 15, PAL.straw); a.set(4, 16, PAL.tan); break;
    case 'honeypot':
      a.ellipse(4.5, 17.5, 2.6, 2.4, PAL.caramel); a.rect(3, 14, 4, 1, PAL.glow); a.set(3, 16, PAL.straw); a.set(5, 15, PAL.glow); break;
    case 'lantern':
      a.rect(22, 15, 3, 4, PAL.glow); a.set(23, 16, PAL.fur); a.rect(22, 14, 3, 1, PAL.bark); a.rect(22, 19, 3, 1, PAL.bark); a.set(23, 13, PAL.bark); break;
  }
  a.selout(soft);
  g.blit(a);
}

export function raccoonGrid(o) {
  const sp = ITEMS[o.sid] || NPCS[o.sid] || {};
  const v = o.variant || {};
  const col = (COATS[sp.coat] || COATS.cream).map(k => PAL[k]);
  // 머리와 몸이 하나로 이어진 물방울 몸통 + 복슬복슬한 털끝
  const hy = 9.6, hry = 6.6, by = 16.2;

  // 꼬리: 굵은 줄무늬 (털 색에 맞춘 부드러운 줄무늬)
  const tail = new Grid(RW, RH);
  tail.ellipse(23.4, by - 0.8, 3.6, 3.4, col[1]);
  tail.each((x, y) => tail.set(x, y, shade3(x, y, 22, 13, col)));
  const stripeCols = [25, 23, 21, 19].slice(0, v.stripes || 3);
  tail.each((x, y) => {
    if (stripeCols.includes(x)) tail.set(x, y, PAL[(COATS[sp.coat] || COATS.cream)[4]]);
    if ((sp.tailGlow || v.tipDark) && x >= 26) tail.set(x, y, sp.tailGlow ? PAL.glow : PAL[(COATS[sp.coat] || COATS.cream)[4]]);
  });
  tail.selout(soft);

  // 망토 (몸 뒤)
  let cape = null;
  if (sp.cape) {
    cape = new Grid(RW, RH);
    cape.ellipse(RCX, 17.6, 11.2, 5.4, PAL[sp.cape]);
    cape.each((x, y) => { if ((x * 5 + y * 3) % 11 === 0) cape.set(x, y, PAL[sp.capeDot] || PAL.glow); });
    cape.selout(soft);
  }

  const blob = new Grid(RW, RH);
  blob.ellipse(RCX, 9.6, 8.4, 6.6, 1);   // 위쪽 (머리)
  blob.ellipse(RCX, 16.2, 9.4, 6.2, 1);  // 아래쪽 (몸) — 목 없이 이어짐
  blob.ellipse(4.2, 15.4, 1.6, 1.4, 1);  // 작은 팔
  blob.ellipse(21.8, 15.4, 1.6, 1.4, 1);
  const tufts = [];
  blob.each((x, y) => {
    for (const [dx, dy] of [[1, 0], [-1, 0]]) {
      if (y < 21 && blob.get(x + dx, y + dy) === null && (x * 7 + y * 13) % 9 === 0) tufts.push([x + dx, y + dy]);
    }
  });
  for (const [x, y] of tufts) blob.set(x, y, 1);
  blob.each((x, y) => blob.set(x, y, y >= 21 ? col[2] : shade3(x, y, 11, 10, col)));
  const ed = Math.round(hy - hry - 2.4);
  const ear = [[6, 1], [5, 2], [6, 2], [7, 2], [5, 3], [6, 3], [7, 3], [8, 3], [5, 4], [6, 4], [7, 4], [8, 4], [9, 4]];
  for (const [x, y] of ear) { blob.set(x, y + ed, col[0]); blob.set(mir(x), y + ed, col[1]); }
  const earC = PAL[sp.ear] || PAL.stone;
  for (const [x, y] of [[6, 2], [6, 3], [7, 3]]) { blob.set(x, y + ed, earC); blob.set(mir(x), y + ed, earC); }
  blob.selout(soft);

  const g = new Grid(RW, RH);
  g.blit(tail);
  if (cape) g.blit(cape);
  g.blit(blob);

  // 앞치마
  if (sp.apron) {
    const ap = new Grid(RW, RH);
    const coatCols = new Set(col);
    blob.each((x, y, c) => {
      const corner = (y === 15 || y === 20) && (x === 9 || x === 16);
      if (y >= 15 && y <= 20 && x >= 9 && x <= 16 && !corner && coatCols.has(c)) ap.set(x, y, PAL[sp.apron]);
    });
    ap.set(10, 14, PAL[sp.apron]); ap.set(15, 14, PAL[sp.apron]); // 어깨끈
    ap.set(12, 18, soft(PAL[sp.apron], 'top')); ap.set(13, 18, soft(PAL[sp.apron], 'top'));
    ap.selout(soft);
    ap.each((x, y, c) => { if (blob.get(x, y) !== null) g.set(x, y, c); });
  }

  const paw = (cx, cy) => { const p = new Grid(RW, RH); p.ellipse(cx, cy, 1.6, 1.3, col[0]); p.selout(soft); g.blit(p); };
  if (o.pose === 'shy') { paw(7.5, hy + 3); paw(18.5, hy + 3); }
  else if (o.pose === 'hold') { paw(10.5, by + 0.5); paw(15.5, by + 0.5); }

  // 얼굴: 둥근 마스크 → 주둥이 → 까만 점 눈
  const ey = Math.floor(hy);
  const ht = Math.floor(hy - hry);
  const coatSet = new Set(col);
  const mk = new Grid(RW, RH); mk.ellipse(RCX, hy + 1, 5.8, 2.6, 1);
  const maskC = PAL[(COATS[sp.coat] || COATS.cream)[3]];
  mk.each((x, y) => { if (coatSet.has(g.get(x, y))) g.set(x, y, maskC); });
  const sn = new Grid(RW, RH); sn.ellipse(RCX, hy + 2.6, 2.4, 1.4, 1);
  sn.each((x, y) => { if (g.get(x, y) === maskC || coatSet.has(g.get(x, y))) g.set(x, y, col[0]); });
  const ny = Math.round(hy + 1.8);
  g.set(12, ny, PAL.bark); g.set(13, ny, PAL.bark);
  if (o.eyes === 'grumpy') { g.set(11, ny + 1, PAL.bark); g.set(14, ny + 1, PAL.bark); }

  const shape = EYES[o.eyes] || EYES.open;
  const dx = o.look || 0;
  for (const [x, y] of shape) { g.set(x + dx, ey + y, PAL.ink); g.set(mir(x) + dx, ey + y, PAL.ink); }
  if (o.eyes === 'dazed') { g.set(9 + dx, ey, PAL.cream); g.set(16 + dx, ey, PAL.cream); }

  // 볼터치 (2톤)
  if (o.blush || sp.mark === 'blush') {
    const byy = o.pose === 'shy' ? ey + 2 : ey + 3;
    for (const x of [5, 8, 17, 20]) if (g.get(x, byy) !== null) g.set(x, byy, PAL.blush);
    for (const x of [6, 7, 18, 19]) g.set(x, byy, PAL.rose);
  }
  if (o.sweat) { g.set(22, ey - 3, PAL.dusk); g.set(22, ey - 2, PAL.dusk); g.set(21, ey - 2, PAL.cream); }

  // 종 고유 표식
  const put = (pts, c) => pts.forEach(([x, y]) => g.set(x, y, c));
  switch (sp.mark) {
    case 'soot': put([[18, ey + 3], [19, ey + 2]], PAL.wood); break;
    case 'ribbon': put([[12, ht + 1], [13, ht + 2], [14, ht + 1]], PAL.straw); break;
    case 'leaf': put([[13, ht + 1]], PAL.moss); put([[12, ht], [14, ht], [11, ht - 1]], PAL.sprout); break;
  }
  if (v.freckle) g.set(7, ey + 3, maskC);
  if (v.tuft) { g.set(13, ht - 2, soft(col[0], 'top')); g.set(12, ht - 3, soft(col[0], 'top')); }

  // 상점의 너구리 영감: 하얀 눈썹·수염, 베레모
  if (sp.elder) {
    for (const x of [7, 8, 9, 10]) { g.set(x, ey - 2, PAL.fur); g.set(mir(x), ey - 2, PAL.fur); }
    g.set(7, ey - 1, PAL.fur); g.set(mir(7), ey - 1, PAL.fur);
    const beard = new Grid(RW, RH);
    beard.ellipse(RCX, ey + 6, 4.4, 3.6, PAL.fur); beard.rect(9, ey + 3, 8, 2, PAL.fur); beard.set(12, ey + 3, PAL.furShade); beard.set(13, ey + 3, PAL.furShade);
    beard.selout(soft); g.blit(beard);
    drawAcc(g, { type: 'beret', color: 'olive' }, ht, ey);
  }

  // 손에 든 소품 → 악세서리 (장착한 것 우선, 없으면 전설 너구리 고유 모자)
  if (sp.held && o.pose !== 'shy' && !o.noHeld) drawHeld(g, sp.held);
  const acc = o.acc || (sp.hat ? { type: sp.hat, color: sp.hatColor } : null);
  if (acc && !acc.art) drawAcc(g, acc, ht, ey);
  return g;
}

// 화면에 쓰는 너구리: 같은 도트를 2배로 키운 뒤(생김새 그대로) 세밀한 악세서리를 겹침.
// 그릴 때는 항상 RW×RH 크기로 그려요.
export function raccoonHD(o) {
  const base = raccoonGrid(o), g = new Grid(RW * 2, RH * 2);
  base.each((x, y, c) => g.rect(x * 2, y * 2, 2, 2, c));
  const sp = ITEMS[o.sid] || NPCS[o.sid] || {};
  if (sp.deco) {
    const coat = (COATS[sp.coat] || COATS.cream).slice(0, 3).map(k => PAL[k]);
    paintDeco(g, base, sp.deco, coat, { apron: sp.apron, neck: o.neck, hat: o.acc || sp.hat || sp.hdHat });
  }
  if (o.neck) { // 목 장식 먼저, 그 위에 머리 장식 (둘 다 착용). 손에 든 소품은 목 장식보다 앞에
    const layer = accLayer(o.neck, soft), empty = sp.held ? raccoonGrid({ ...o, noHeld: true }) : null;
    layer.each((x, y, c) => { if (!empty || empty.get(x >> 1, y >> 1) === base.get(x >> 1, y >> 1)) g.set(x, y, c); });
  }
  const key = o.acc ? o.acc.art : sp.hdHat;
  if (key) g.blit(accLayer(key, soft));
  return g;
}
export const accLook = it => (it.art ? { art: it.art } : { type: it.type, color: it.color, color2: it.color2 });
export function raccoonCanvas(o) {
  return cached('r' + JSON.stringify(o), () => raccoonHD(o).toCanvas());
}
export function raccoonSilhouette(o, color = PAL.bark) {
  return cached('s' + color + JSON.stringify(o), () => raccoonGrid(o).map(() => color).toCanvas());
}
export function raccoonURL(o, scale = 4, silhouette = false) {
  return cached(`ru${scale}${silhouette}` + JSON.stringify(o), () => {
    const g = raccoonHD(o);
    return (silhouette ? g.map(() => PAL.stone) : g).toCanvas(Math.max(1, Math.round(scale / 2))).toDataURL();
  });
}

// 버튼용 얼굴: 우리 너구리 도트에서 머리(귀·눈가 무늬·코·볼터치)만 그대로 써요. 팔·몸은 빼고 턱선을 둥글게 닫아요
export function faceURL(sid, scale = 3) {
  return cached(`face${sid}${scale}`, () => {
    const src = raccoonGrid({ sid, stage: 1, variant: { stripes: 3 }, pose: 'idle', eyes: 'open', blush: true });
    const head = new Grid(RW, RH);
    const inHead = (x, y) => (y < 10 ? Math.abs(x + 0.5 - RCX) <= 9.5 : ((x + 0.5 - RCX) / 9.4) ** 2 + ((y + 0.5 - 10) / 6.4) ** 2 <= 1);
    src.each((x, y, c) => { if (inHead(x, y)) head.set(x, y, c); });
    const edge = [];
    head.each((x, y, c) => { if (y >= 10 && [[0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => head.get(x + dx, y + dy) === null)) edge.push([x, y, soft(c, 'bottom')]); });
    for (const [x, y, c] of edge) head.set(x, y, c);
    let x0 = RW, y0 = RH, x1 = 0, y1 = 0;
    head.each((x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    const g = new Grid(x1 - x0 + 1, y1 - y0 + 1);
    g.blit(head, -x0, -y0);
    return g.toCanvas(scale).toDataURL();
  });
}
// 마당 옆 버튼 그림: 빈 둘레를 잘라 그림 높이를 똑같이 맞춰요 (버튼 간격이 고르게 보이게).
// 꾸미기 얼굴은 반드시 게임 속 우리 흰 너구리 도트(faceURL)를 써요. 따로 그린 얼굴로 바꾸지 않아요.
export function sideURL(key) {
  if (key === 'face') return faceURL('mongsil', 4);
  return cached(`side${key}`, () => {
    const src = iconGrid('ui', key, 0);
    let x0 = src.w, y0 = src.h, x1 = 0, y1 = 0;
    src.each((x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    const g = new Grid(x1 - x0 + 1, y1 - y0 + 1);
    g.blit(src, -x0, -y0);
    return g.toCanvas(4).toDataURL();
  });
}

/* ───────────────────────── 아이콘 지도 ───────────────────────── */
const BOWL = [
  '.kkkkkkkkkkkk.',
  'kttttttttttttk',
  'kwwwwwwwwwwwwk',
  '.kwwbwwwwbwwk.',
  '..kwwwwwwwwk..',
  '...kkkkkkkk...',
];
const FOOD_TOP = {
  sweetpotato: ['......c.......', '.....c...c....', '...kkkk.c.....', '..krrrrkkkkk..', '.krrssskrrrrk.', '.krsssskrrrrrk'],
  berry:       ['......p.......', '.....vpv......', '...kkkvkkk....', '..krrkrrkrrk..', '.kreekrrkeerk.', '.krrkrrkrrkrk.'],
  apple:       ['..............', '..............', '..kkkk..kkkk..', '.kcccrkkcccrk.', '.kcccrrkcccrrk', '.kkcccrkkcccrk'],
  biscuit:     ['..............', '..............', '..kkkkk.kkkk..', '.ksstsskssssk.', '.kssssstkstsk.', '.ksstssskssssk'],
  muffin:      ['..............', '.....kkkk.....', '...kkttdtkk...', '..ktdttttdtk..', '..ktttdtttdk..', '..kwbwbwbwbk..'],
  walnut:      ['..............', '..............', '..kkkk..kkkk..', '.ktwtwkktwtwk.', '.kwtwtwktwtwtk', '.ktwtwkkwtwtk.'],
  tea:         ['......l.......', '.....lvl..c...', '......v..c....', '..kkkkvkkkk...', '.ksssssssssk..', '.kssssssssssk.'],
};

const PROP_MAPS = {
  campfire: [[
    '................', '................', '.......e........', '......ee........',
    '......ese..e....', '.....esse.ee....', '....eessseese...', '....esscsssse...',
    '....esccccsse...', '.....esccsse....', '..kkkkkkkkkkkk..', '.kwwbwtwwbwtwwk.',
    '.kbwwwbwwwbwwbk.', '..kkkkkkkkkkkk..', '.kmmk.kmmk.kmmk.', '..kk...kk...kk..',
  ], [
    '................', '........e.......', '........ee......', '...e...ese......',
    '...ee..esse.....', '....eessssee....', '....esssssse....', '....esscssse....',
    '....essccsse....', '.....esccse.....', '..kkkkkkkkkkkk..', '.kwwbwtwwbwtwwk.',
    '.kbwwwbwwwbwwbk.', '..kkkkkkkkkkkk..', '.kmmk.kmmk.kmmk.', '..kk...kk...kk..',
  ]],
  blanket: [[
    '................', '................', '................', '................',
    '................', '....kkkkkkkk....', '..kkllllllllkk..', '.kllcllllcllllk.',
    '.kllcllllcllllk.', '.kcccccccccccck.', '.kllcllllcllllk.', '.kllcllllcllllk.',
    '.kddcddddcddddk.', '..kkkkkkkkkkkk..', '................', '................',
  ]],
  tub: [[
    '................', '................', '................', '................',
    '.....d....d.....', '....d..c...d....', '..kkkkkkkkkkkk..', '.kddddcddddcddk.',
    '.kkkkkkkkkkkkkk.', '.kwtwwwbwwwbwwk.', '.kwtwwwbwwwbwwk.', '..kwwwbwwwbwwk..',
    '..kbbbbbbbbbbk..', '...kkkkkkkkkk...', '................', '................',
  ]],
  picturebook: [[
    '................', '................', '................', '................',
    '................', '................', '..kkkkk..kkkkk..', '.kccccckkccccck.',
    '.kcllcckkcmmcck.', '.kclddckkcccck..', '.kccccckkcmmcck.', '.kccccckkccccck.',
    '.kkkkkkrrkkkkkk.', '..bbbbbrrbbbbb..', '..kkkkkkkkkkkk..', '................',
  ]],
  easel: [[
    '................', '......kkkk......', '..kkkkkkkkkkkk..', '..kccccccccccck.',
    '..kcllccrrccck..', '..kcllcrrrcdck..', '..kccccccdddck..', '..kcpppccccdck..',
    '..kccccccccccck.', '..kkkkkkkkkkkk..', '...kwk...kwk....', '...kwk...kwk....',
    '..kwk..kwk.kwk..', '..kwk..kwk.kwk..', '.kwk...kwk..kwk.', '.kk....kk....kk.',
  ]],
  clock: [[
    '......kkkk......', '.....kbwwbk.....', '....kwccccwk....', '....kcckcccwk...',
    '....kcckkkcwk...', '....kccccccwk...', '....kwccccwk....', '.....kbwwbk.....',
    '.....kwssck.....', '.....kwskwk.....', '.....kwsswk.....', '.....kwskwk.....',
    '.....kwwwwk.....', '....kbbbbbbk....', '....kkkkkkkk....', '................',
  ]],
  pinwheel: [[
    '................', '.....kk..kk.....', '....klk..kdk....', '....klk.kddk....',
    '.....kkkkkk.....', '..kkkk.wkkrrk...', '.kppkkkwkkrrk...', '..kkk..wk.kk....',
    '.......wk.......', '.......wk.......', '.......wk.......', '.......wk.......',
    '.......wk.......', '......kwwk......', '.....kmmmmk.....', '.....kkkkkk.....',
  ], [
    '................', '....kkk..kkk....', '...kppk..kllk...', '....kkk.kkk.....',
    '.....kkkkkk.....', '...kk..wk.kk....', '..krrk.wk.kddk..', '..kkk..wk..kkk..',
    '.......wk.......', '.......wk.......', '.......wk.......', '.......wk.......',
    '.......wk.......', '......kwwk......', '.....kmmmmk.....', '.....kkkkkk.....',
  ]],
};

const DECO_MAPS = {
  flour: ['....kkkkkk....', '...kffffffk...', '....kkkkkk....', '...kccccccck..', '..kccccccccck.', '..kcccsscccck.', '..kccsccsccck.', '..kcccsscccck.', '..kccccccccck.', '..khcccccccck.', '...khhhhhhhk..', '....kkkkkkk...'],
  shelf: ['kkkkkkkkkkkkkkkk', 'kwwwwwwwwwwwwwwk', 'kwkkkkkkkkkkkkwk', 'kwktsk.ktsk.kkwk', 'kwkssk.kssk.ttwk', 'kwkkkkkkkkkkkkwk', 'kwktttk.kttttkwk', 'kwkstsk.kstsskwk', 'kwkkkkkkkkkkkkwk', 'kwwwwwwwwwwwwwwk', 'kbk..........kbk', 'kkk..........kkk'],
  baguette: ['......kt...kt..', '.....kst..kst..', '....kst..kst...', '...kst..kst....', '..kkkkkkkkkk...', '.ktwtwtwtwtwk..', '.kwtwtwtwtwtk..', '..ktwtwtwtwk...', '...kkkkkkkk....'],
  oven: ['.....kkkkk......', '...kkmhhhmkk....', '..kmhhhhhhhmk...', '.kmhhmhhhmhhmk..', '.kmhhkkkkkhhmk..', 'kmhhkeeeeekhhmk.', 'kmhhkeggeekhhmk.', 'kmmhkeeeeekhmmk.', 'kkkkkkkkkkkkkkk.', 'kwwwwwwwwwwwwwk.', 'kkkkkkkkkkkkkkk.'],
  table: ['kkkkkkkkkkkkkk', 'krfrfrfrfrfrfk', 'kfrfrfrfrfrfrk', 'krfrfrfrfrfrfk', 'kkkkkkkkkkkkkk', '.kwk......kwk.', '.kwk......kwk.', '.kwk......kwk.', '.kkk......kkk.'],
  cake: ['......kgk.....', '.....kkkkk....', '....kffrffk...', '....kfffffk...', '...kkkkkkkkk..', '...kfrffrffk..', '...kfffffffk..', '..kkkkkkkkkkk.', '..kffrfffrffk.', '..kfffffffffk.', '.kkkkkkkkkkkkk', '.khhhhhhhhhhhk', '.kkkkkkkkkkkkk'],
  stump: ['...kkkkkk...', '..ktsttstk..', '..kstsstsk..', '..ktsttstk..', '..kkkkkkkk..', '..kwbwwbwk..', '..kwbwwbwk..', '..kwbwwbwk..', '...kkkkkk...'],
  lantern: ['....kk....', '...k..k...', '..kkkkkk..', '..kbggbk..', '..kgffgk..', '..kgggek..', '..kbggbk..', '..kkkkkk..', '...kbbk...'],
  woodpile: ['....kkk.kkk...', '...ktstktstk..', '...ktstktstk..', '..kkkkkkkkkkk.', '..ktstktstktsk', '..ktstktstktsk', '..kkkkkkkkkkkk'],
  tent: ['.......k.......', '......kdk......', '.....kdddk.....', '....kdddddk....', '...kdddkdddk...', '..kdddkbkdddk..', '.kdddkbbbkdddk.', 'kdddkbbbbbkdddk', 'kkkkkkkkkkkkkkk'],
  scope: ['...........kkk', '.........kkddk', '.......kkdddkk', '.....kkdddkk..', '...kkdddkk....', '..kgkdkk......', '...kkkk.......', '....kwk.......', '...kwkwk......', '..kwk.kwk.....', '.kwk...kwk....', '.kk.....kk....'],
  hammock: ['kk............kk', 'kwk..........kwk', 'kwlk........klwk', 'kwklkk....kklkwk', 'kwk.llkkkkll.kwk', 'kwk..lglglgl.kwk', 'kwk...llll...kwk', 'kwk..........kwk', 'kwk..........kwk', 'kkk..........kkk'],
};
// 진짜 캡슐처럼 동그란 공: 위 반은 색, 가운데 이음새, 아래 반은 하양 (둘레 한 칸은 외곽선 자리)
const CAPSULE = [
  '...............',
  '.....XXXXX.....',
  '...XXXXXXXXX...',
  '..XXffXXXXXXX..',
  '.XXffXXXXXXXXX.',
  '.XXfXXXXXXXXXX.',
  '.XXXXXXXXXXXXX.',
  '.wwwwwwwwwwwww.',
  '.fffffffffffff.',
  '.ffffffffffffh.',
  '.fffffffffffhh.',
  '..fffffffffhh..',
  '...fffffffhh...',
  '.....hhhhh.....',
  '...............',
];

const MAT_MAPS = {
  twig:    ['..........', '.......k..', '......kwk.', '..k..kwk..', '.kwkkwk...', '..kwwwkk..', '..kwk.kwk.', '.kwk...k..', '.kk.......', '..........'],
  yarn:    ['..........', '...kkkk...', '..klllck..', '.kllcllk..', '.klcllllk.', '.kcllllk..', '..klllkk..', '...kkkkdk.', '.......dk.', '..........'],
  gear:    ['..........', '...k.k....', '..kmkmk.k.', '.kmmmmmkmk', '..kmkkmmk.', '.kmmkkmk..', 'kmkmmmmmk.', '.k.kmkmk..', '....k.k...', '..........'],
  glass:   ['..........', '....kk....', '...kcdk...', '..kcddk...', '..kddddk..', '.kcdddck..', '.kdddddk..', '..kkkkkk..', '..........', '..........'],
  pigment: ['..........', '....kk....', '...kssk...', '..kkkkkk..', '.klllllck.', '.klldllck.', '.kllllllk.', '..klllck..', '...kkkk...', '..........'],
};

const UI_MAPS = {
  acorn: ['....k....', '..kkbkk..', '.kbwbwbk.', 'kbbbbbbbk', 'kkkkkkkkk', '.kttttsk.', '.kttttsk.', '..ktttk..', '...kkk...'],
  heart: ['.kk.kk.', 'krrkrrk', 'krrrrrk', '.krrrk.', '..krk..', '...k...'],
  heartEmpty: ['.kk.kk.', 'khhkhhk', 'khhhhhk', '.khhhk.', '..khk..', '...k...'],
  house: ['.....kk.....', '....kbbk....', '...kbbbbk...', '..kbbwbbbk..', '.kbbbbbbwbk.', 'kkkkkkkkkkkk', '.kcccccccck.', '.kckkcckkck.', '.kckkcckkck.', '.kcccwwccck.', '.kmmmwwmmmk.', '.kkkkkkkkkk.'],
  pack: ['....kkkk....', '...k....k...', '..kkkkkkkk..', '.kwwwwwwwwk.', '.kwttttttwk.', '.kwtkkkktwk.', '.kwtkssktwk.', '.kwtkkkktwk.', '.kwttttttwk.', '.kwwwwwwwwk.', '..kkkkkkkk..', '............'],
  book: ['............', '.kkkkkkkkkk.', '.kbbbbbbbbk.', '.kbsssssbbk.', '.kbsrrrsbbk.', '.kbsssssbbk.', '.kbbbbbbbbk.', '.kbbbbbbbbk.', '.kccccccccck', '.kkkkkkkkkk.', '............', '............'],
  zzz: ['kkkkk', 'kccck', 'kkck.', '.kckk', 'kccck', 'kkkkk'],
  question: ['.kkkk.', 'kcccck', 'kkkkck', '.kkcck', '.kckk.', '.kkk..', '.kck..', '.kkk..'],
  bang: ['kkk', 'kck', 'kck', 'kck', 'kkk', 'kck', 'kkk'],
  sparkle: ['..s..', '..s..', 'ss.ss', '..s..', '..s..'],
  note: ['..kkk', '..kbk', '..k..', 'kkk..', 'kkk..'],
  arrow: ['kkkkk', 'kssskk', '.ksk.', '..k..'],
  plus: ['..c..', '..c..', 'ccccc', '..c..', '..c..'],
  dust: ['.t.', 'ttt', '.t.'],
  minibook: ['kkkkkkk', 'kckkckk', 'kclkcdk', 'kkkkkkk'],
  calendar: ['.kk......kk.', 'kaakkkkkkaak', 'kaaaaaaaaaak', 'kffffffffffk', 'kfhfhfhfhffk', 'kffffffffffk', 'kfhfhfrrfhfk', 'kfffffrrfffk', 'kfhfhfhfhffk', 'kffffffffffk', 'kkkkkkkkkkkk'],
  bag: ['...kkkkkk...', '..k......k..', '.kkkkkkkkkk.', 'kttttttttttk', 'kttssttttttk', 'kwwwwkkwwwwk', 'ktttkggktttk', 'ktttkkkktttk', 'kttttttttttk', 'kwtttttttttk', '.kwwwwwwwwk.', '..kkkkkkkk..'],
  pinecone: ['...kkk...', '..ktwtk..', '.ktwtwtk.', '.kwtwtwk.', '.ktwtwtk.', '.kwtwtwk.', '..ktwtk..', '...kwk...', '....k....'],
  sparkleAcorn: ['g...k...g', '..kksskk.', '.ksgsgsk.', 'kssssssssk', 'kkkkkkkkk', '.kggggfk.', '.kggggfk.', '..kgggk..', 'g..kkk..g'],
  apple: ['...kv...', '.kkkkkk.', 'kaafaaak', 'kafaaaak', 'kaaaaaak', 'kaaaaaak', '.kaaaak.', '..kkkk..'],
  goldApple: ['...kv...', '.kkkkkk.', 'kggfgggk', 'kgfggggk', 'kggggsgk', 'kgggsggk', '.kggggk.', '..kkkk..'],
  worm: ['......kk..', '.kk.kkppk.', 'kppkppkpkk', 'kppkppkppk', '.kk.kk.kk.'],
  rock: ['..kkkk..', '.kmhhmk.', 'kmhmmmmk', 'kmmmmmmk', '.kkkkkk.'],
  basket: ['kkkkkkkkkkkkkkkkkk', 'ktwtwtwtwtwtwtwtwk', 'kwtwtwtwtwtwtwtwtk', '.ktwtwtwtwtwtwtwk.', '..kkkkkkkkkkkkkk..'],
  puff: ['.hh.', 'hffh', 'hffh', '.hh.'],
  puffL: ['..hhh..', '.hfffh.', 'hffffhh', 'hfffffh', '.hhhhh.'],
  gear: ['....kkk....', '.kk.kmk.kk.', '.kmkkmkkmk.', '..kmmmmmk..', 'kkmmkkkmmkk', 'kmmmk.kmmmk', 'kkmmkkkmmkk', '..kmmmmmk..', '.kmkkmkkmk.', '.kk.kmk.kk.', '....kkk....'],
  menu: ['kkkkkkkkkkkk', 'kttttttttttk', 'kkkkkkkkkkkk', '............', 'kkkkkkkkkkkk', 'kttttttttttk', 'kkkkkkkkkkkk', '............', 'kkkkkkkkkkkk', 'kttttttttttk', 'kkkkkkkkkkkk'],
  face: ['.kk......kk.', 'kffk....kffk', 'kfrfkkkkfrfk', 'kffffffffffk', 'kffffffffffk', 'kfmmmffmmmfk', 'kmmkmffmkmmk', 'kfmmmkkmmmfk', 'krffffffffrk', '.kffffffffk.', '..kkkkkkkk..'],
  quest: ['...kkkkkk...', '.kkkttttkkk.', '.kccccccccck', '.kcvckkkkcck', '.kccccccccck', '.kcvckkkkcck', '.kccccccccck', '.kcmckkkkcck', '.kccccccccck', '.kkkkkkkkkk.'],
  walk: ['.......kk...', '......keek..', '.....keeek..', '..kk.keeek..', '.keekkeek...', 'keeek.kk....', 'keeek..kk...', 'keek..keek..', '.kk...keek..', '.......kk...'],
  fishicon: ['....kkk.....', '..kkdddkk.k.', '.kdfdddddkdk', 'kdkddddddddk', '.kqqqqqqdkdk', '..kkqqqkk.k.', '....kkk.....'],
  door: ['...kkkkkk...', '..ktttttk...', '.kttttttttk.', '.ktwwwwwwtk.', '.ktwwwwwwtk.', '.ktwwwwwwtk.', '.ktwwwwggtk.', '.ktwwwwwwtk.', '.ktwwwwwwtk.', '.ktwwwwwwtk.', 'kkkkkkkkkkkk'],
  shop: ['.kkkkkkkkkk.', 'kaaffaaffaak', 'kaaffaaffaak', 'kkkkkkkkkkkk', '.kcccccccck.', '.kckkkcttck.', '.kckdkcttck.', '.kckkkcttck.', '.kccccctsck.', '.kcccccttck.', 'kkkkkkkkkkkk'],
  close: ['kk...kk', 'kkk.kkk', '.kkkkk.', '..kkk..', '.kkkkk.', 'kkk.kkk', 'kk...kk'],
  check: ['......k', '.....kk', 'k...kk.', 'kk.kk..', '.kkk...', '..k....'],
  sprout: ['.p...p.', 'ppp.ppp', '.pvpvp.', '...v...', '..ttt..', '.ttttt.', '..ttt..'],
  lock: ['..kkk..', '.k...k.', '.k...k.', 'kkkkkkk', 'kstttsk', 'kttkttk', 'kstttsk', 'kkkkkkk'],
};

export function iconGrid(kind, id, frame = 0) {
  if (kind === 'food') {
    const g = new Grid(14, 12);
    if (id && FOOD_TOP[id]) g.blit(fromMap(FOOD_TOP[id]), 0, 0);
    g.blit(fromMap(BOWL), 0, 6);
    return g;
  }
  if (kind === 'prop' || kind === 'broken') {
    const frames = PROP_MAPS[id];
    const g = fromMap(frames[frame % frames.length]);
    if (kind === 'broken') return g.map(c => (c === PAL.ink ? PAL.ink : (c === PAL.cream || c === PAL.fur ? PAL.furShade : PAL.stone)));
    return g;
  }
  if (kind === 'mat') return fromMap(MAT_MAPS[id]);
  if (kind === 'deco') {
    if (id === 'campfire') return fromMap(PROP_MAPS.campfire[frame % 2]);
    if (id === 'goldoven') return fromMap(DECO_MAPS.oven.map(r => r.replace(/m/g, 's').replace(/h/g, 'g')));
    return fromMap(DECO_MAPS[id]);
  }
  if (kind === 'capsule') { const g = fromMap(CAPSULE.map(r => r.replace(/X/g, RARITY[id].letter))); g.selout(soft); return g; }
  if (id === 'acorn') return goodGrid('acorn', soft); // 황금 도토리와 같은 모양
  return uiArtGrid(id, soft) || fromMap(UI_MAPS[id]);
}
export function iconCanvas(kind, id, frame = 0) {
  return cached(`i${kind}:${id}:${frame}`, () => iconGrid(kind, id, frame).toCanvas());
}
export function iconURL(kind, id, scale = 3) {
  return cached(`iu${kind}:${id}:${scale}`, () => iconGrid(kind, id, 0).toCanvas(scale).toDataURL());
}
/* ── 이펙트 입자 (X = 아이템 색) ── */
const LETTER = { ink: 'k', bark: 'b', wood: 'w', tan: 't', straw: 's', cream: 'c', fur: 'f', furShade: 'h', stone: 'm', moss: 'v', olive: 'o', sprout: 'p', lavender: 'l', dusk: 'd', rose: 'r', ember: 'e', glow: 'g', berry: 'a', glass: 'q', clay: 'z', clayDark: 'Z' };
const FX_MAPS = {
  sparkle: ['..X..', '..X..', 'XXfXX', '..X..', '..X..'],
  petal: ['XX.', 'XfX', '.XX'],
  note: ['...XX', '...X.', '...X.', 'XXX..', 'XXX..'],
  heart: ['.kk.kk.', 'kXXkXXk', 'kXXXXXk', '.kXXXk.', '..kXk..', '...k...'],
  star: ['..X..', '.XXX.', 'XXfXX', '.XXX.', '.X.X.'],
  bubble: ['.XXX.', 'X..fX', 'X...X', 'X...X', '.XXX.'],
  leaf: ['...X', '.XXX', 'XXX.', 'X...'],
  crumb: ['X..', '..X', '.X.'],
  firefly: ['.X.', 'XgX', '.X.'],
  orbit: ['.X.', 'XfX', '.X.'],
};
export function fxCanvas(type, color) {
  return cached(`fx${type}${color}`, () => fromMap(FX_MAPS[type].map(r => r.replace(/X/g, LETTER[color] || 'g'))).toCanvas());
}

/* ── 너구리 발밑 배경 ── */
export function bgGrid(type, color, color2 = 'fur', frame = 0) {
  const g = new Grid(28, 13), c = PAL[color] || PAL.sprout, c2 = PAL[color2] || PAL.fur;
  const R = mulberry32(type.length * 31 + frame);
  const inE = (x, y, rx, ry) => ((x + 0.5 - 14) / rx) ** 2 + ((y + 0.5 - 6.5) / ry) ** 2 <= 1;
  switch (type) {
    case 'mat':
      g.ellipse(14, 6.5, 12, 5.4, c);
      g.each((x, y) => { if (inE(x, y, 8.5, 3.4) && !inE(x, y, 7, 2.4)) g.set(x, y, c2); });
      g.outline(PAL.bark); break;
    case 'checker':
      g.ellipse(14, 6.5, 12, 5.4, c);
      g.each((x, y) => { if ((Math.floor(x / 2) + Math.floor(y / 2)) % 2) g.set(x, y, PAL.fur); });
      g.outline(PAL.bark); break;
    case 'flowers':
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2, x = Math.round(14 + Math.cos(a) * 11), y = Math.round(6.5 + Math.sin(a) * 4.8);
        g.set(x, y, k % 2 ? c : c2); g.set(x + 1, y, PAL.moss);
      }
      break;
    case 'cloud':
      g.ellipse(9, 7, 7, 4, PAL.fur); g.ellipse(18, 7, 7.5, 4.2, PAL.fur); g.ellipse(14, 5, 6, 3.6, PAL.fur);
      g.each((x, y) => { if (y >= 9) g.set(x, y, PAL.furShade); });
      g.outline(PAL.stone); break;
    case 'starfield':
      g.ellipse(14, 6.5, 12, 5.4, PAL.dusk);
      g.each((x, y) => { if (R() < 0.12) g.set(x, y, R() < 0.5 ? PAL.glow : PAL.fur); });
      g.outline(PAL.ink); break;
    case 'petals':
      g.ellipse(14, 6.5, 12, 5.4, PAL.glass);
      g.each((x, y) => { if (R() < 0.14) g.set(x, y, R() < 0.6 ? c : PAL.fur); });
      g.outline(PAL.dusk); break;
  }
  return g;
}
export function bgCanvas(type, color, color2, frame = 0) {
  return cached(`bg${type}${color}${color2}${frame}`, () => bgGrid(type, color, color2, frame).toCanvas());
}

// 악세서리만 따로 그리기: 너구리 없이 그린 뒤, 그림이 있는 부분을 가운데로 옮김
function accGrid(acc) {
  const raw = new Grid(RW, RH);
  drawAcc(raw, acc, 6, 9);
  let x0 = RW, y0 = RH, x1 = 0, y1 = 0;
  raw.each((x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
  const g = new Grid(16, 14);
  g.blit(raw, Math.floor((g.w - (x1 - x0 + 1)) / 2) - x0, Math.floor((g.h - (y1 - y0 + 1)) / 2) - y0);
  return g;
}

// 아이템 아이콘: 너구리는 모습 그대로, 악세서리·이펙트·배경은 아이템만
export function itemGrid(it, silhouette = false) {
    let g;
    if (it.art) {
      g = it.kind === 'acc' ? accIcon(it.art, soft) : it.kind === 'fx' ? fxIcon(it.art, soft)
        : it.kind === 'bg' ? bgHD(it.art, soft) : it.kind === 'wall' ? wallSwatch(it.art) : floorSwatch(it.art);
    }
    else if (it.kind === 'raccoon' && isHD(it)) g = raccoonHD({ sid: it.id, stage: 1, variant: { stripes: 3 }, pose: 'idle', eyes: 'open', blush: !silhouette });
    else if (it.kind === 'raccoon') g = raccoonGrid({ sid: it.id, stage: 1, variant: { stripes: 3 }, pose: 'idle', eyes: 'open', blush: !silhouette });
    else if (it.kind === 'acc') g = accGrid({ type: it.type, color: it.color, color2: it.color2 });
    else if (it.kind === 'bg') g = bgGrid(it.type, it.color, it.color2);
    else if (it.kind === 'furni') g = furniGrid(it.type, soft);
    else if (it.kind === 'floor' || it.kind === 'wall') g = swatchGrid(it.kind, it.style, it.color, soft);
    else {
      g = new Grid(20, 16);
      const p = fromMap(FX_MAPS[it.type].map(r => r.replace(/X/g, LETTER[it.color] || 'g')));
      g.blit(p, 2, 8); g.blit(p, 12, 2); g.blit(p, 9, 10);
    }
    return silhouette ? g.map(() => PAL.stone) : g;
}
export const isHD = it => !!(it.art || it.hdHat || it.deco || FURNI[it.type]?.hd && it.kind === 'furni');
// 그림이 있는 부분이 정확히 가운데 오게 옮겨요. 남는 칸이 홀수면 한 칸 넓혀서 반 칸 쏠림이 없게
function centered(src, w0 = src.w, h0 = src.h) {
  let x0 = src.w, y0 = src.h, x1 = 0, y1 = 0;
  src.each((x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const g = new Grid(Math.max(w0, w) + ((Math.max(w0, w) - w) & 1), Math.max(h0, h) + ((Math.max(h0, h) - h) & 1));
  g.blit(src, (g.w - w) / 2 - x0, (g.h - h) / 2 - y0);
  return g;
}
export function itemURL(it, scale = 3, silhouette = false) {
  const s = isHD(it) ? Math.max(1, Math.round(scale / 2)) : scale;
  return cached(`it${it.id}${s}${silhouette}`, () => centered(itemGrid(it, silhouette)).toCanvas(s).toDataURL());
}
// 목록 칸용: 빈 여백을 잘라내고 정사각형 가운데에 놓아요 (아이템마다 비율이 달라도 가지런하게)
export function itemTileURL(it, silhouette = false) {
  return cached(`tile${it.id}${silhouette}`, () => {
    const src = itemGrid(it, silhouette);
    let x0 = src.w, y0 = src.h, x1 = 0, y1 = 0;
    src.each((x, y) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    const side = Math.round(Math.max(x1 - x0 + 1, y1 - y0 + 1) * 1.08);
    const g = centered(src, 0, 0), sq = centered(g, side, side);
    return sq.toCanvas(Math.max(1, Math.floor(160 / Math.max(sq.w, sq.h)))).toDataURL();
  });
}
function wallSwatch(key) {
  const g = new Grid(58, 52);
  g.blit(wallHD(key, 56, 50, soft), 1, 1);
  g.selout(soft);
  return g;
}
function floorSwatch(key) {
  const g = new Grid(34, 30), p = floorHD(key, 32, 28);
  for (let y = 0; y < 28; y++) for (let x = 0; x < 32; x++) if (y >= 5 && Math.abs(x - 15.5) <= 9 + (y - 5) * 0.32) g.set(x + 1, y, p.get(x, y));
  g.selout(soft);
  return g;
}
// 장착한 발판을 그릴 때: { cv, w, h } (w×h = 너구리 도트 기준 크기)
export function bgSprite(it, frame = 0) {
  if (it.art) { const cv = cached(`hb${it.art}`, () => bgHD(it.art, soft).toCanvas()); return { cv, w: cv.width / 2, h: cv.height / 2 }; }
  const cv = bgCanvas(it.type, it.color, it.color2, frame);
  return { cv, w: cv.width, h: cv.height };
}
export function fxPartCanvas(art, part) { return cached(`fp${art}${part}`, () => fxGrid(art, part, soft).toCanvas()); }
export function goodCanvas(key) { return cached(`gc${key}`, () => goodGrid(key, soft).toCanvas()); }
export function fishCanvas(id, frame = 0) {
  const f = ((Math.floor(frame) % 4) + 4) % 4; // 항상 0~3
  return cached(`fi${id}${f}`, () => fishGrid(id, soft, f).toCanvas());
}
// 물고기는 두 배 세밀한 그림(fishart.js?v=28451249e5)이라 절반 배율로 구워요
export function goodURL(key, scale = 3) {
  return cached(`gu${key}${scale}`, () => (FISH[key] ? fishGrid(key, soft, 1).toCanvas(Math.ceil(scale / 2)) : goodGrid(key, soft).toCanvas(scale)).toDataURL());
}

export function arrowURL() { return cached('arrow', () => arrowGrid().toCanvas(3).toDataURL()); }
export function soilURL(stage, crop) { return cached(`so${stage}${crop}`, () => soilGrid(stage, crop, soft).toCanvas(4).toDataURL()); }
export function pouchURL(crop) { return cached(`po${crop}`, () => pouchGrid(crop, soft).toCanvas(4).toDataURL()); }
export function yardArtCanvas(key) { return cached(`ya${key}`, () => yardArtGrid(key, soft).toCanvas()); }

// 뽑기 기계 (시즌 색)
export function gachaMachineURL(theme, scale = 4) {
  return cached(`gm${theme.join()}${scale}`, () => {
    const g = new Grid(32, 42), R = mulberry32(7);
    g.ellipse(16, 13, 12, 11, PAL.glass);
    const caps = [PAL.sprout, PAL.dusk, PAL.lavender, PAL.glow, PAL.rose];
    for (let i = 0; i < 14; i++) {
      const x = 8 + R() * 16, y = 12 + R() * 9;
      if (((x - 16) / 11) ** 2 + ((y - 13) / 10) ** 2 > 0.8) continue;
      const c = caps[i % caps.length];
      const cg = new Grid(32, 42); cg.ellipse(x, y, 2.6, 2.4, c); cg.each((px, py) => { if (py > y) cg.set(px, py, PAL.fur); }); cg.outline(); g.blit(cg);
    }
    g.set(9, 7, PAL.fur); g.set(10, 6, PAL.fur); g.set(8, 9, PAL.fur);
    const body = PAL[theme[1]], dark = PAL[theme[0]];
    g.rect(4, 23, 24, 16, body); g.rect(4, 23, 24, 2, dark); g.rect(4, 37, 24, 2, dark);
    g.rect(8, 28, 5, 1, PAL.ink); g.rect(8, 29, 5, 1, PAL.bark);
    g.ellipse(21, 29.5, 3.4, 3.4, PAL.cream); g.rect(20, 29, 3, 1, PAL.ink);
    g.rect(10, 33, 9, 3, PAL.ink); g.rect(11, 34, 7, 1, PAL.bark);
    g.rect(2, 39, 28, 2, PAL.bark);
    g.outline();
    return g.toCanvas(scale).toDataURL();
  });
}

export function propFrames(id) { return PROP_MAPS[id] ? PROP_MAPS[id].length : 1; }

// 페어리링 버섯 (모양·자리는 fairyring.js)
const mushCache = [];
export function mushroomCanvas(v) {
  if (!mushCache[v]) { const m = fromMap(MUSHROOMS[v]), g = new Grid(m.w + 2, m.h + 2); g.blit(m, 1, 1); g.selout(soft); mushCache[v] = g.toCanvas(); }
  return mushCache[v];
}
