// 너구리 방: 벽·바닥 그리기, 가구와 너구리를 앞뒤 순서대로 올리기, 손가락 위치로 가구 고르기.
import { PAL } from './palette.js?v=ea43cb644b';
import { Grid } from './pixel.js?v=ea43cb644b';
import { ITEMS, FURNI } from './data.js?v=ea43cb644b';
import { furniGrid, surfaceGrid } from './furniture.js?v=ea43cb644b';
import { floorHD } from './art.js?v=ea43cb644b';
import { wallHD } from './art_croissant.js?v=ea43cb644b';
import { drawFx } from './fxmotion.js?v=ea43cb644b';
import { roomSet, drawSetFx } from './roomset.js?v=ea43cb644b';
import { raccoonCanvas, bgSprite, soft, RW, RH } from './sprites.js?v=ea43cb644b';

export const ROOM_W = 96, ROOM_H = 80, WALL_H = 44;
const RAC_X = 34, RAC_Y = 49, RAC_FOOT = RAC_Y + 22;

const backs = new Map();
function backCanvas(floorId, wallId) {
  const key = `${floorId}|${wallId}`;
  if (backs.has(key)) return backs.get(key);
  const g = new Grid(ROOM_W, ROOM_H), floor = ITEMS[floorId], wall = ITEMS[wallId];
  if (wall && !wall.art) g.blit(surfaceGrid('wall', wall.style, wall.color, ROOM_W, WALL_H - 5));
  else {
    g.rect(0, 0, ROOM_W, WALL_H, PAL.cream);
    for (let x = 6; x < ROOM_W; x += 12) g.rect(x, 0, 2, WALL_H - 5, PAL.furShade);
  }
  g.rect(0, WALL_H - 5, ROOM_W, 4, PAL.straw); g.rect(0, WALL_H - 1, ROOM_W, 1, PAL.wood);
  if (floor && !floor.art) g.blit(surfaceGrid('floor', floor.style, floor.color, ROOM_W, ROOM_H - WALL_H), 0, WALL_H);
  else {
    g.rect(0, WALL_H, ROOM_W, ROOM_H - WALL_H, PAL.tan);
    for (let y = WALL_H + 8; y < ROOM_H; y += 9) g.rect(0, y, ROOM_W, 1, PAL.wood);
    for (let y = WALL_H, r = 0; y < ROOM_H; y += 9, r++) for (let x = (r % 2) * 16 + 10; x < ROOM_W; x += 32) g.rect(x, y, 1, 8, PAL.wood);
  }
  const cv = g.toCanvas(2);
  if (wall?.art) cv.getContext('2d').drawImage(wallHD(wall.art, ROOM_W * 2, (WALL_H - 5) * 2, soft).toCanvas(), 0, 0);
  if (floor?.art) cv.getContext('2d').drawImage(floorHD(floor.art, ROOM_W * 2, (ROOM_H - WALL_H) * 2).toCanvas(), 0, WALL_H * 2);
  backs.set(key, cv);
  return cv;
}

const cache = new Map();
function furniCanvas(it) {
  if (!cache.has(it.id)) cache.set(it.id, furniGrid(it.type, soft).toCanvas());
  return cache.get(it.id);
}

// 가구가 방 밖으로 나가거나, 벽 물건이 바닥으로 내려오지 않게
export function clampPos(type, x, y) {
  const f = FURNI[type], c = (v, a, b) => Math.round(Math.max(a, Math.min(b, v)));
  const [lo, hi] = f.wall ? [0, WALL_H - f.h - 4] : [WALL_H + 4 - f.h, ROOM_H - f.h];
  return { x: c(x, 0, ROOM_W - f.w), y: c(y, lo, hi) };
}

// 겹침 확인: 러그는 바닥에 깔리는 것이라 러그끼리만, 나머지 가구는 서로 겹칠 수 없어요
export function collides(furni, id, x, y) {
  const a = FURNI[ITEMS[id].type];
  return furni.some(p => {
    if (p.id === id) return false;
    const b = FURNI[ITEMS[p.id].type];
    if (!!a.flat !== !!b.flat) return false;
    return x < p.x + b.w && p.x < x + a.w && y < p.y + b.h && p.y < y + a.h;
  });
}
// 처음 놓을 자리: 정해 둔 자리가 차 있으면 가장 가까운 빈 자리
export function findSpot(furni, id) {
  const type = ITEMS[id].type, [ax, ay] = FURNI[type].at;
  let best = null, bd = Infinity;
  for (let y = 0; y < ROOM_H; y += 2) for (let x = 0; x < ROOM_W; x += 2) {
    const p = clampPos(type, x, y), d = Math.hypot(p.x - ax, p.y - ay);
    if (d < bd && !collides(furni, id, p.x, p.y)) { best = p; bd = d; }
  }
  const home = clampPos(type, ax, ay);
  return collides(furni, id, home.x, home.y) ? best : home;
}

// 뒤 → 앞 순서: 러그, 벽 물건, 그다음은 아랫변이 낮은 것부터
const depth = p => { const f = FURNI[ITEMS[p.id].type]; return f.flat ? -2 : f.wall ? -1 : p.y + f.h; };
const sorted = list => [...list].sort((a, b) => depth(a) - depth(b));

export function drawRoom(ctx, room, look, equip, selected, bob, blocked) {
  const furni = room.furni;
  ctx.imageSmoothingEnabled = false;
  ctx.setTransform(ctx.canvas.width / ROOM_W, 0, 0, ctx.canvas.height / ROOM_H, 0, 0);
  ctx.drawImage(backCanvas(room.floor, room.wall), 0, 0, ROOM_W, ROOM_H);
  const layers = sorted(furni).map(p => ({ z: blocked && p.id === selected ? 999 : depth(p), draw: () => { const f = FURNI[ITEMS[p.id].type]; ctx.drawImage(furniCanvas(ITEMS[p.id]), p.x, p.y, f.w, f.h); } }));
  if (look) layers.push({ z: RAC_FOOT, draw: () => {
    const bg = equip.bg && ITEMS[equip.bg], fx = equip.fx && ITEMS[equip.fx];
    if (bg) { const s = bgSprite(bg); ctx.drawImage(s.cv, RAC_X + 13 - s.w / 2, RAC_Y + 15, s.w, s.h); }
    ctx.drawImage(raccoonCanvas(look), RAC_X, RAC_Y - bob, RW, RH);
    if (fx) drawFx(ctx, fx, RAC_X + 13, RAC_FOOT - bob, performance.now() / 1000);
  } });
  layers.sort((a, b) => a.z - b.z).forEach(l => l.draw());
  const set = roomSet(room); // 세트를 다 놓은 방은 특별 효과
  if (set?.done) drawSetFx(ctx, set.box, ROOM_W, ROOM_H, performance.now() / 1000);
  const s = furni.find(p => p.id === selected);
  if (s) { // 고른 가구는 점선 테두리, 놓을 수 없는 자리면 붉은 테두리
    const f = FURNI[ITEMS[s.id].type];
    if (blocked) {
      ctx.fillStyle = PAL.rose; ctx.globalAlpha = 0.35; ctx.fillRect(s.x, s.y, f.w, f.h); ctx.globalAlpha = 1;
      ctx.fillStyle = PAL.berry;
      ctx.fillRect(s.x - 1, s.y - 1, f.w + 2, 1); ctx.fillRect(s.x - 1, s.y + f.h, f.w + 2, 1);
      ctx.fillRect(s.x - 1, s.y, 1, f.h); ctx.fillRect(s.x + f.w, s.y, 1, f.h);
      return;
    }
    ctx.fillStyle = PAL.bark;
    for (let i = 0; i < f.w; i += 3) { ctx.fillRect(s.x + i, s.y - 1, 2, 1); ctx.fillRect(s.x + i, s.y + f.h, 2, 1); }
    for (let i = 0; i < f.h; i += 3) { ctx.fillRect(s.x - 1, s.y + i, 1, 2); ctx.fillRect(s.x + f.w, s.y + i, 1, 2); }
  }
}

// 누른 자리의 가장 앞쪽 가구
export function hitFurni(furni, x, y) {
  return sorted(furni).reverse().find(p => { const f = FURNI[ITEMS[p.id].type]; return x >= p.x && x < p.x + f.w && y >= p.y && y < p.y + f.h; });
}
