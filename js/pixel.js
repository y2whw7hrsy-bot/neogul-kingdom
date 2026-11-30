// 픽셀 그리드 유틸: 도형을 픽셀 단위로 찍고, 자동 외곽선을 두른 뒤 캔버스로 굽습니다.
import { PAL } from './palette.js?v=ea43cb644b';

const rgbCache = {};
function rgb(hex) {
  if (!rgbCache[hex]) {
    const n = parseInt(hex.slice(1), 16);
    rgbCache[hex] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  return rgbCache[hex];
}

export class Grid {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (this.in(x, y)) this.d[y * this.w + x] = c; }
  get(x, y) { return this.in(x, y) ? this.d[y * this.w + x] : null; }
  ellipse(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry) - 1; y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx) - 1; x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(x, y, c);
      }
    }
    return this;
  }
  // 다각형 채우기 (픽셀 중심 기준 짝홀 판정)
  fillPoly(pts, c) {
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        const px = x + 0.5, py = y + 0.5;
        let inside = false;
        for (let i = 0, k = pts.length - 1; i < pts.length; k = i++) {
          const a = pts[i], b = pts[k];
          if ((a.y > py) !== (b.y > py) && px < ((b.x - a.x) * (py - a.y)) / (b.y - a.y) + a.x) inside = !inside;
        }
        if (inside) this.set(x, y, c);
      }
    }
    return this;
  }
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    if (![x0, y0, x1, y1].every(Number.isFinite)) return this; // 숫자가 아니면 끝없이 돌 수 있어요
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); return this; }
  each(fn) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.d[y * this.w + x];
      if (c !== null) fn(x, y, c);
    }
  }
  // 선택적 외곽선: 바깥 픽셀 색을 맞닿은 안쪽 색에 맞춰 고름 (아랫변은 진하게, 윗변은 연하게)
  selout(pick) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.get(x, y) !== null) continue;
      const up = this.get(x, y - 1), dn = this.get(x, y + 1), l = this.get(x - 1, y), r = this.get(x + 1, y);
      if (up) add.push(x, y, pick(up, 'bottom'));
      else if (l || r) add.push(x, y, pick(l || r, 'side'));
      else if (dn) add.push(x, y, pick(dn, 'top'));
    }
    for (let i = 0; i < add.length; i += 3) this.set(add[i], add[i + 1], add[i + 2]);
    return this;
  }
  outline(c = PAL.bark) {
    const add = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (this.get(x, y) === null && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) add.push(x, y);
    }
    for (let i = 0; i < add.length; i += 2) this.set(add[i], add[i + 1], c);
    return this;
  }
  blit(src, ox = 0, oy = 0) { src.each((x, y, c) => this.set(x + ox, y + oy, c)); return this; }
  map(fn) { const g = new Grid(this.w, this.h); this.each((x, y, c) => { g.d[y * g.w + x] = fn(c, x, y); }); return g; }
  toCanvas(scale = 1) {
    const cv = document.createElement('canvas');
    cv.width = this.w; cv.height = this.h;
    const ctx = cv.getContext('2d');
    const img = ctx.createImageData(this.w, this.h);
    for (let i = 0; i < this.d.length; i++) {
      const c = this.d[i];
      if (c === null) continue;
      const [r, g, b] = rgb(c);
      img.data[i * 4] = r; img.data[i * 4 + 1] = g; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    if (scale === 1) return cv;
    const big = document.createElement('canvas');
    big.width = this.w * scale; big.height = this.h * scale;
    const bctx = big.getContext('2d');
    bctx.imageSmoothingEnabled = false;
    bctx.drawImage(cv, 0, 0, big.width, big.height);
    return big;
  }
}

// 문자 지도 → 팔레트 색
export const CH = {
  k: PAL.ink, b: PAL.bark, w: PAL.wood, t: PAL.tan, s: PAL.straw, c: PAL.cream,
  f: PAL.fur, h: PAL.furShade, m: PAL.stone, v: PAL.moss, o: PAL.olive, p: PAL.sprout,
  l: PAL.lavender, d: PAL.dusk, r: PAL.rose, e: PAL.ember,
  g: PAL.glow, a: PAL.berry, q: PAL.glass, z: PAL.clay, Z: PAL.clayDark,
  u: PAL.caramel, i: PAL.mist, j: PAL.lilac, y: PAL.blush, n: PAL.mint,
};

export function fromMap(rows) {
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const g = new Grid(w, h);
  rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const c = CH[r[x]]; if (c) g.d[y * w + x] = c; } });
  return g;
}

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
