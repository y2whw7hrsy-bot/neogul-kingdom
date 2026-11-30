// 마당 지형: 정면 2층 정원. 배경 그림(assets/yard_bg.png 전체, yard_fg.png 앞 울타리)은 tools/make_yard.mjs 로 그려요.
// 아래 좌표는 모두 원본 그림(가로 684) 기준이고, yardLayout 이 화면 크기에 맞춰 줄여요.
import { YARD_AREA } from './data.js?v=1ed1ea8825';

const ART_W = 684, ART_H = 900;
const { upper: UPPER, lower: LOWER } = YARD_AREA; // 너구리가 걷는 곳
const STAIR_X = 342, STAIR_TOP = 494, STAIR_BOT = 650, CLIFF_MID = 570;
const CHIMNEY = { x: 402, y: 141 };
const SEEN_TOP = 120, SEEN_BOTTOM = 870; // 그림에서 실제로 보이는 윗끝(지붕)과 아랫끝(흙)

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const load = src => { const im = new Image(); im.src = src; return im; };
const BG = load('assets/yard_bg.png?v=1ed1ea8825'), FG = load('assets/yard_fg.png?v=1ed1ea8825');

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

// 배경은 화면 해상도 캔버스에 도트 그대로 확대해요. 그림이 늦게 오면 도착할 때 그려요.
function layer(L, img, S, fill) {
  const cv = document.createElement('canvas');
  cv.width = L.W * S; cv.height = L.H * S;
  const paint = () => {
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    if (fill) { c.fillStyle = fill; c.fillRect(0, 0, cv.width, cv.height); }
    c.drawImage(img, 0, L.oy * S, L.art.w * S, Math.round(L.art.h * S));
  };
  if (img.complete && img.naturalWidth) paint();
  else { if (fill) { const c = cv.getContext('2d'); c.fillStyle = fill; c.fillRect(0, 0, cv.width, cv.height); } img.addEventListener('load', paint, { once: true }); }
  return cv;
}

export function makeYardBg(L, S = 2) { // S = 화면 도트 배율
  return { bg: layer(L, BG, S, '#a7b095'), fg: layer(L, FG, S) };
}
