// 마당 지형: 정면 2층 정원. 배경 그림(assets/yard_bg.png 전체, yard_fg.png 앞 울타리)은 tools/make_yard.mjs 로 그려요.
// 아래 좌표는 모두 원본 그림(가로 684) 기준이고, yardLayout 이 화면 크기에 맞춰 줄여요.
import { YARD_AREA } from './data.js?v=8660a1c135';
import { PAL } from './palette.js?v=8660a1c135';

const ART_W = 684, ART_H = 900;
const { upper: UPPER, lower: LOWER } = YARD_AREA; // 너구리가 걷는 곳
const STAIR_X = 342, STAIR_TOP = 494, STAIR_BOT = 650, CLIFF_MID = 570;
const CHIMNEY = { x: 402, y: 141 };
const SEEN_TOP = 120, SEEN_BOTTOM = 870; // 그림에서 실제로 보이는 윗끝(지붕)과 아랫끝(흙)

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const load = src => { const im = new Image(); im.src = src; return im; };
const BG = load('assets/yard_bg.png?v=8660a1c135'), FG = load('assets/yard_fg.png?v=8660a1c135');

// VW×VH = 화면 크기(도트). 그림은 가로를 꽉 채우고 세로는 가운데에 놓아요.
export function yardLayout(VW, VH, mid0 = VH / 2) { // mid0 = 위 도토리 창과 아래 독 사이의 가운데
  const k = VW / ART_W, art = Math.ceil(ART_H * k);
  const W = VW, H = Math.max(VH, art);
  const oy = Math.round(clamp(mid0 - ((SEEN_TOP + SEEN_BOTTOM) / 2) * k, 0, H - art));
  const X = x => Math.round(x * k), Y = y => Math.round(y * k) + oy;
  const rect = r => ({ x0: X(r.x0), x1: X(r.x1), y0: Y(r.y0), y1: Y(r.y1) });
  const upper = rect(UPPER), lower = rect(LOWER);
  const cx = X(STAIR_X), mid = Y(CLIFF_MID);
  const stairTop = Y(STAIR_TOP), stairBot = Y(STAIR_BOT);

  const into = (r, x, y) => ({ x: Math.round(clamp(x, r.x0, r.x1)), y: Math.round(clamp(y, r.y0, r.y1)) });
  const walk = (x, y) => into(y < mid ? upper : lower, x, y);
  const level = y => (y <= stairTop + 1 ? 'up' : y >= stairBot - 1 ? 'low' : 'stair');
  // from → to 로 가는 길: 층이 다르면 가운데 돌계단을 거쳐요
  const route = (from, to) => {
    const a = level(from.y), up = to.y < mid, b = up ? 'up' : 'low';
    if (a === b) return [to];
    const x = cx + Math.round((Math.random() - 0.5) * 14);
    const top = { x, y: stairTop }, bot = { x, y: stairBot };
    if (a === 'stair') return [up ? top : bot, to];
    return up ? [bot, top, to] : [top, bot, to];
  };
  const randomPoint = () => {
    const area = r => (r.x1 - r.x0) * (r.y1 - r.y0);
    const r = Math.random() * (area(upper) + area(lower)) < area(upper) ? upper : lower;
    return into(r, r.x0 + Math.random() * (r.x1 - r.x0), r.y0 + Math.random() * (r.y1 - r.y0));
  };
  // 화면 크기가 바뀔 때 같은 자리를 유지하기 위한 비율 좌표
  const iso = (u, v) => ({ x: Math.round(u * W), y: Math.round(v * H) });
  const uv = (x, y) => ({ u: x / W, v: y / H });

  return {
    W, H, oy, art: { w: W, h: ART_H * k }, upper, lower, walk, route, randomPoint, iso, uv,
    at: (x, y) => ({ x: X(x), y: Y(y) }), // 배경 그림 좌표 → 마당 좌표
    garden: rect(YARD_AREA.garden), well: rect(YARD_AREA.well),
    chimneys: [{ x: X(CHIMNEY.x), base: Y(CHIMNEY.y), h: 0 }],
    entry: { x: cx, y: lower.y1 },
  };
}

/* 낮밤: 실제 시각에 따라 마당 배경에 한 가지 색을 곱해요 (그라데이션 없음, 너구리 색은 그대로) */
export const TIMES = {
  morning: { name: '아침', from: 6, tint: '#ffeedc' },
  day: { name: '낮', from: 9, tint: null },
  evening: { name: '저녁', from: 17, tint: '#ffdfc6' },
  night: { name: '밤', from: 20, tint: '#d5d9f4' },
};
export function timeOfDay(hour) {
  return Object.keys(TIMES).filter(k => hour >= TIMES[k].from).pop() || 'night';
}
// 창문 유리 자리 (배경 그림 좌표, tools/make_yard.mjs 의 windowAt 과 같은 곳)
export const WINDOW_PANES = [132, 197].flatMap(x => [[x + 3, 159], [x + 10, 159], [x + 3, 169], [x + 10, 169]]
  .map(([px, py]) => ({ x: px * 2, y: py * 2, w: 10, h: py === 159 ? 16 : 14 })));

// 배경은 화면 해상도 캔버스에 도트 그대로 확대해요. 그림이 늦게 오면 도착할 때 그려요.
function layer(L, img, S, fill, tint) {
  const cv = document.createElement('canvas');
  cv.width = L.W * S; cv.height = L.H * S;
  const paint = () => {
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    if (fill) { c.fillStyle = fill; c.fillRect(0, 0, cv.width, cv.height); }
    const draw = () => c.drawImage(img, 0, L.oy * S, L.art.w * S, Math.round(L.art.h * S));
    draw();
    if (!tint) return;
    c.globalCompositeOperation = 'multiply';
    c.fillStyle = tint; c.fillRect(0, 0, cv.width, cv.height);
    if (!fill) { c.globalCompositeOperation = 'destination-in'; draw(); } // 앞 울타리는 그림이 있는 곳만 남겨요
    c.globalCompositeOperation = 'source-over';
  };
  if (img.complete && img.naturalWidth) paint();
  else { if (fill) { const c = cv.getContext('2d'); c.fillStyle = tint || fill; c.fillRect(0, 0, cv.width, cv.height); } img.addEventListener('load', paint, { once: true }); }
  return cv;
}

export function makeYardBg(L, S = 2, time = 'day') { // S = 화면 도트 배율
  const tint = TIMES[time].tint;
  return { bg: layer(L, BG, S, '#a7b095', tint), fg: layer(L, FG, S, null, tint) };
}

// 저녁·밤에는 오두막 창문에 불이 켜져요
export function drawWindowLight(c, L, time) {
  if (time !== 'night' && time !== 'evening') return;
  for (const p of WINDOW_PANES) {
    const a = L.at(p.x, p.y), b = L.at(p.x + p.w, p.y + p.h);
    c.fillStyle = PAL.glow; c.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
    c.fillStyle = PAL.cream; c.fillRect(a.x, a.y, Math.max(1, Math.floor((b.x - a.x) / 2)), Math.max(1, Math.floor((b.y - a.y) / 2)));
  }
}

// 해가 지면 지붕 위 하늘에 초승달과 별이 떠요 (저녁에는 별이 조금만). skyTop = 하늘이 시작하는 높이(도트)
export function drawNightSky(c, L, skyTop, t, time, moonX = 215, moonY = 0.36) {
  if (time !== 'night' && time !== 'evening') return;
  const top = skyTop + 4, bottom = Math.max(top + 24, L.at(0, 130).y);
  const dot = (x, y, color, w = 1, h = 1) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  const mx = L.at(moonX, 0).x, my = Math.round(top + (bottom - top) * moonY), r = 9;
  const moon = (x, y) => x * x + y * y <= r * r && (x - 5) ** 2 + (y + 3) ** 2 > (r - 1) ** 2;
  for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
    if (moon(x, y)) dot(mx + x, my + y, x + y < -5 ? PAL.fur : PAL.glow);
    else if (moon(x - 1, y) || moon(x + 1, y) || moon(x, y - 1) || moon(x, y + 1)) dot(mx + x, my + y, PAL.ember);
  }
  // [가로(배경 그림 좌표), 하늘 안의 세로 비율, 크기]
  const stars = [[300, .12, 2], [150, .62, 1], [345, .5, 1], [505, .18, 2], [560, .66, 1], [255, .8, 0], [470, .55, 0], [120, .2, 0], [390, .06, 0], [530, .9, 0], [180, .95, 0], [290, .36, 0]];
  stars.slice(0, time === 'night' ? stars.length : 5).forEach(([ax, v, size], i) => {
    const x = L.at(ax, 0).x, y = Math.round(top + (bottom - top) * v), n = Math.sin(t * 1.4 + i * 2.3) > -0.3 ? size : Math.max(0, size - 1);
    if (!n) { dot(x - 1, y, PAL.glow, 3, 1); dot(x, y - 1, PAL.glow, 1, 3); dot(x, y, PAL.fur); return; }
    dot(x - n - 1, y, PAL.glow, n * 2 + 3, 1); dot(x, y - n - 1, PAL.glow, 1, n * 2 + 3);
    dot(x - 1, y - 1, PAL.glow, 3, 3); dot(x - n, y, PAL.fur, n * 2 + 1, 1); dot(x, y - n, PAL.fur, 1, n * 2 + 1);
  });
}
