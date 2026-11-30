// 마당 장면: 캔버스 정수배 렌더링, 너구리 행동/표정, 파티클, 터치 입력.
import { PAL } from './palette.js?v=28451249e5';
import { raccoonCanvas, iconCanvas, bgSprite, goodCanvas, yardArtCanvas, mushroomCanvas, accLook, RW, RH, RCX, RFOOT } from './sprites.js?v=28451249e5';
import { makeYardBg, yardLayout, timeOfDay, WINDOW_PANES } from './terrain.js?v=28451249e5';
import { drawFx } from './fxmotion.js?v=28451249e5';
import { ITEMS, YARD_AREA } from './data.js?v=28451249e5';
import { FAIRY } from './fairyring.js?v=28451249e5';

const RK = 1.125; // 마당 너구리 크기 (생김새는 그대로, 조금 크게)

const IDLE_BEHAVIORS = [
  // [상태, 지속(초), 가중치(손님), 가중치(주민)]
  ['idle', 3, 3, 3],
  ['look', 2.4, 2.5, 2],     // 두리번
  ['float', 3.5, 1.2, 1.3],  // 멍하니 둥둥
  ['happy', 1.6, 0.6, 1],    // 마당을 기뻐하며 하트
];

export class YardScene {
  constructor(canvas, game) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.game = game;
    this.buf = document.createElement('canvas');
    this.bctx = this.buf.getContext('2d');
    this.ents = [];
    this.parts = [];
    this.peeker = null;
    this.selected = null;
    this.t = 0;
    this.W = 0; this.H = 0; this.scale = 1; this.L = null;
    this.camX = 0; this.camY = 0; this.drag = null;
    // 탭 = 상호작용, 끌기 = 화면 밀기 (마당이 화면보다 클 때)
    canvas.addEventListener('pointerdown', e => {
      this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: this.camX, cy: this.camY, moved: false };
      canvas.setPointerCapture?.(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      const d = this.drag;
      if (!d || d.id !== e.pointerId) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      const k = this.W / this.canvas.getBoundingClientRect().width;
      this.setCam(d.cx - dx * k, d.cy - dy * k);
    });
    canvas.addEventListener('pointerup', e => { const d = this.drag; this.drag = null; if (d && !d.moved) this.onPointer(e); });
    canvas.addEventListener('pointercancel', () => { this.drag = null; });
    new ResizeObserver(() => this.resize()).observe(canvas.parentElement);
  }

  /* ── 크기: 정수배 스케일로 픽셀 유지 ── */
  setCam(x, y) {
    this.camX = Math.round(Math.max(0, Math.min(this.L.W - this.W, x)));
    this.camY = Math.round(Math.max(0, Math.min(this.L.H - this.H, y)));
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return false;
    const dpr = window.devicePixelRatio || 1;
    const scale = Math.max(1, Math.round((rect.width * dpr) / 290)); // 너구리가 마당에 비해 작게 보이는 미니어처 배율
    const W = Math.floor((rect.width * dpr) / scale), H = Math.floor((rect.height * dpr) / scale);
    if (W === this.W && H === this.H && scale === this.scale) return true;
    const old = this.L;
    this.W = W; this.H = H; this.scale = scale;
    this.canvas.width = W * scale; this.canvas.height = H * scale;
    this.canvas.style.width = (W * scale) / dpr + 'px';
    this.canvas.style.height = (H * scale) / dpr + 'px';
    // 보이는 그림이 위 도토리 창과 아래 독 사이의 한가운데에 오게
    const badge = document.querySelector('#hud .badge')?.getBoundingClientRect();
    const top = badge ? badge.bottom - rect.top : 42;
    this.L = yardLayout(W, H, (((top + rect.height) / 2) * dpr) / scale);
    this.skyTop = (top * dpr) / scale; // 도토리 창 아래부터가 하늘
    this.buf.width = this.L.W * scale; this.buf.height = this.L.H * scale; // 화면 해상도로 그려 세밀한 도트를 살림
    this.setCam((this.L.W - W) / 2, 0); // 처음엔 오두막이 보이는 위쪽부터
    this.paintBg();
    if (old) for (const e of this.ents) {
      // 비슷한 자리를 유지한 채 새 마당으로 옮기고 잠깐 쉼
      const a = old.uv(e.x, e.y), p = this.L.iso(a.u, a.v), q = this.L.walk(p.x, p.y);
      e.x = e.tx = q.x; e.y = e.ty = q.y; e.path = []; e.onArrive = null;
      if (e.state === 'walk') { e.state = 'idle'; e.timer = 1; }
    }
    return true;
  }

  /* ── 낮밤 ── */
  timeNow() { return this.game.forcedTime || timeOfDay(new Date().getHours()); }
  paintBg() {
    this.time = this.timeNow();
    const art = makeYardBg(this.L, this.scale, this.time);
    this.bg = art.bg; this.fg = art.fg;
    const app = document.querySelector('#app');
    if (app) app.dataset.time = this.time; // 마당 아래 빈 곳도 같은 색으로
  }
  // 저녁·밤에는 오두막 창문에 불이 켜져요
  windowLight() {
    if (this.time !== 'night' && this.time !== 'evening') return;
    const c = this.bctx;
    for (const p of WINDOW_PANES) {
      const a = this.L.at(p.x, p.y), b = this.L.at(p.x + p.w, p.y + p.h);
      c.fillStyle = PAL.glow; c.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
      c.fillStyle = PAL.cream; c.fillRect(a.x, a.y, Math.max(1, Math.floor((b.x - a.x) / 2)), Math.max(1, Math.floor((b.y - a.y) / 2)));
    }
  }
  // 해가 지면 지붕 위 하늘에 초승달과 별이 떠요 (저녁에는 별이 조금만)
  nightSky() {
    if (this.time !== 'night' && this.time !== 'evening') return;
    const c = this.bctx, L = this.L, top = this.skyTop + 4, bottom = Math.max(top + 24, L.at(0, 130).y);
    const dot = (x, y, color, w = 1, h = 1) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
    const mx = L.at(215, 0).x, my = Math.round(top + (bottom - top) * 0.36), r = 9;
    const moon = (x, y) => x * x + y * y <= r * r && (x - 5) ** 2 + (y + 3) ** 2 > (r - 1) ** 2;
    for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
      if (moon(x, y)) dot(mx + x, my + y, x + y < -5 ? PAL.fur : PAL.glow);
      else if (moon(x - 1, y) || moon(x + 1, y) || moon(x, y - 1) || moon(x, y + 1)) dot(mx + x, my + y, PAL.ember);
    }
    // [가로(배경 그림 좌표), 하늘 안의 세로 비율, 크기]
    const stars = [[300, .12, 2], [150, .62, 1], [345, .5, 1], [505, .18, 2], [560, .66, 1], [255, .8, 0], [470, .55, 0], [120, .2, 0], [390, .06, 0], [530, .9, 0], [180, .95, 0], [290, .36, 0]];
    stars.slice(0, this.time === 'night' ? stars.length : 5).forEach(([ax, v, size], i) => {
      const x = L.at(ax, 0).x, y = Math.round(top + (bottom - top) * v), n = Math.sin(this.t * 1.4 + i * 2.3) > -0.3 ? size : Math.max(0, size - 1);
      if (!n) { dot(x - 1, y, PAL.glow, 3, 1); dot(x, y - 1, PAL.glow, 1, 3); dot(x, y, PAL.fur); return; }
      dot(x - n - 1, y, PAL.glow, n * 2 + 3, 1); dot(x, y - n - 1, PAL.glow, 1, n * 2 + 3);
      dot(x - 1, y - 1, PAL.glow, 3, 3); dot(x - n, y, PAL.fur, n * 2 + 1, 1); dot(x, y - n, PAL.fur, 1, n * 2 + 1);
    });
  }
  // 밤에는 반딧불이가 천천히 날아요
  fireflies() {
    if (this.time !== 'night') return;
    const c = this.bctx, L = this.L;
    [[60, 330], [190, 250], [480, 300], [610, 420], [110, 640], [560, 700], [300, 760], [420, 600], [640, 200]].forEach(([x, y], i) => {
      const q = L.at(x + Math.sin(this.t * 0.5 + i * 2.1) * 26, y + Math.cos(this.t * 0.37 + i) * 18);
      const on = Math.sin(this.t * 1.6 + i * 1.7);
      if (on < -0.4) return;
      if (on > 0.35) { c.fillStyle = PAL.glow; c.fillRect(q.x - 1, q.y, 3, 1); c.fillRect(q.x, q.y - 1, 1, 3); }
      c.fillStyle = PAL.fur; c.fillRect(q.x, q.y, 1, 1);
    });
  }

  /* ── 엔티티 ── */
  makeEnt(kind, ref) {
    return {
      kind, ref, sid: ref.sid, x: 0, y: 0, tx: 0, ty: 0, facing: Math.random() < 0.5 ? -1 : 1,
      state: 'idle', timer: 1, blinkT: 1 + Math.random() * 3, blink: 0, ph: Math.random() * 6,
      onArrive: null, stay: 0, hearts: 0, petCD: 0, fxT: 0, leaving: false,
    };
  }
  entOf(rid) { return this.ents.find(e => e.kind === 'resident' && e.ref.id === rid); }

  randomPoint() { return this.L.randomPoint(); }

  addResident(r, fromGate = false) {
    const ex = this.entOf(r.id);
    if (ex) { ex.ref = r; return ex; }
    const e = this.makeEnt('resident', r);
    if (fromGate && this.L) {
      e.x = this.L.entry.x; e.y = this.L.entry.y;
      this.burst(e.x, e.y - 10, 'sparkle', 6);
      const p = this.randomPoint();
      this.walkTo(e, p.x, p.y);
    } else if (this.L) {
      const p = this.randomPoint(); e.x = e.tx = p.x; e.y = e.ty = p.y;
    }
    this.ents.push(e);
    return e;
  }
  removeResident(rid) {
    const e = this.entOf(rid);
    if (!e) return;
    this.burst(e.x, e.y - 6, 'dust', 6);
    this.ents = this.ents.filter(x => x !== e);
  }
  syncResidents(list) {
    const ids = new Set(list.filter(r => !r.away).map(r => r.id));
    this.ents = this.ents.filter(e => e.kind !== 'resident' || ids.has(e.ref.id));
    for (const r of list) if (!r.away) this.addResident(r);
  }
  setState(e, st, dur) { e.state = st; e.timer = dur; e.onArrive = null; e.path = []; e.fxT = 0; }
  react(e, st, dur) { if (e.leaving) return; e.tx = e.x; e.ty = e.y; this.setState(e, st, dur); }
  walkTo(e, x, y, cb = null) {
    // 층이 다르면 돌계단을 거쳐 가요
    const path = e.leaving ? [{ x, y }] : this.L.route(e, this.L.walk(x, y));
    e.state = 'walk'; e.onArrive = cb; e.path = path;
    this.nextStep(e);
  }
  nextStep(e) {
    const p = e.path.shift();
    e.tx = p.x; e.ty = p.y;
    e.timer = Math.hypot(p.x - e.x, p.y - e.y) / 9 + 4;
  }
  /* ── 파티클 ── */
  particle(type, x, y, o = {}) {
    this.parts.push({ type, cv: o.cv, w: o.w, h: o.h, x, y, vx: o.vx || 0, vy: o.vy ?? -8, g: o.g || 0, life: o.life || 1, max: o.life || 1 });
  }
  burst(x, y, type, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = 8 + Math.random() * 14;
      this.particle(type, x + (Math.random() - 0.5) * 6, y, {
        vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, g: type === 'dust' ? 30 : 6, life: 0.7 + Math.random() * 0.6,
      });
    }
  }

  /* ── 업데이트 ── */
  update(dt) {
    if (!this.L) return;
    this.t += dt;
    for (const e of [...this.ents]) this.updateEnt(e, dt);
    for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt; }
    this.parts = this.parts.filter(p => p.life > 0);
    this.smokeT = (this.smokeT || 0) - dt;
    if (this.smokeT <= 0) {
      this.smokeT = 0.9;
      for (const ch of this.L.chimneys) {
        this.particle(Math.random() < 0.5 ? 'puffL' : 'puff', ch.x + (Math.random() - 0.5) * 2, ch.base - ch.h - 3, { vx: 2.5 + Math.random() * 2, vy: -5 - Math.random() * 2, life: 3.4 });
      }
    }
  }

  updateEnt(e, dt) {
    e.blinkT -= dt;
    if (e.blinkT <= 0) { e.blink = 0.14; e.blinkT = 2 + Math.random() * 3.5; }
    if (e.blink > 0) e.blink -= dt;
    if (e.petCD > 0) e.petCD -= dt;

    if (e.state === 'walk') {
      const dx = e.tx - e.x, dy = e.ty - e.y, d = Math.hypot(dx, dy);
      const sp = e.leaving ? 18 : 9; // 느긋하게 걷기
      if (Math.abs(dx) > 0.5) e.facing = dx < 0 ? -1 : 1;
      e.timer -= dt;
      if (d < 1 || e.timer <= 0) {
        e.x = e.tx; e.y = e.ty;
        if (e.path?.length) { this.nextStep(e); return; }
        const cb = e.onArrive;
        e.onArrive = null; e.state = 'idle'; e.timer = 0.6 + Math.random();
        if (cb) cb(e);
      } else {
        const step = Math.min(d, sp * dt);
        e.x += (dx / d) * step; e.y += (dy / d) * step;
      }
      return;
    }

    e.fxT -= dt;
    if (e.fxT <= 0) {
      if (e.state === 'dig') { this.burst(e.x + 6 * e.facing, e.y - 1, 'dust', 2); e.fxT = 0.35; }
      else if (e.state === 'eat') { if (Math.random() < 0.5) this.particle('note', e.x + 8 * e.facing, e.y - 22, { vy: -7, life: 1 }); e.fxT = 0.7; }
      else if (e.state === 'happy' || e.state === 'shy') { // 기쁨: 볼터치 + 주변을 맴도는 하트
        const a = Math.random() * Math.PI * 2;
        this.particle('heart', e.x + Math.cos(a) * 11, e.y - 14 + Math.sin(a) * 6, { vx: Math.cos(a) * 6, vy: -11, life: 1.1 });
        e.fxT = 0.28;
      }
      else if (e.state === 'read') { if (Math.random() < 0.4) this.particle('sparkle', e.x, e.y - 24, { vy: -6, life: 0.8 }); e.fxT = 0.8; }
      else if (e.state === 'grumpy') { this.particle('bang', e.x + 9 * e.facing, e.y - 24, { vy: -3, life: 0.8 }); e.fxT = 1.2; }
      else e.fxT = 1;
    }
    e.timer -= dt;
    if (e.timer <= 0) this.nextBehavior(e);
  }

  nextBehavior(e) {
    if (e.leaving) return;
    // 뽑은 가구 구경 가기: 가구 옆으로 걸어가 하트
    const placed = this.game.state.decos.filter(d => d.placed);
    if (placed.length && Math.random() < 0.3) {
      const d = placed[Math.floor(Math.random() * placed.length)], p = this.L.iso(d.u, d.v);
      return this.walkTo(e, p.x + (Math.random() < 0.5 ? -12 : 12), p.y + 3, () => this.setState(e, 'happy', 1.8));
    }
    if (Math.random() < 0.4) {
      const p = this.randomPoint();
      return this.walkTo(e, p.x, p.y);
    }
    const col = 3;
    const total = IDLE_BEHAVIORS.reduce((s, b) => s + b[col], 0);
    let r = Math.random() * total;
    for (const b of IDLE_BEHAVIORS) {
      r -= b[col];
      if (r <= 0) { this.setState(e, b[0], b[1] * (0.7 + Math.random() * 0.6)); return; }
    }
    this.setState(e, 'idle', 2);
  }

  /* ── 입력 ── */
  onPointer(ev) {
    if (!this.L) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * this.W + this.camX;
    const y = ((ev.clientY - rect.top) / rect.height) * this.H + this.camY;
    const L = this.L;
    // 가구 놓기 모드: 누른 땅에 배치
    if (this.placing) {
      const p = L.walk(x, y), q = L.uv(p.x, p.y);
      this.game.placeDeco(this.placing, q.u, q.v);
      this.burst(p.x, p.y - 6, 'sparkle', 6);
      this.placing = null;
      this.game.ui?.endPlacing();
      return;
    }
    const g = this.game, d = g.daily(), near = (p, r) => Math.hypot(x - p.x, y - p.y) < r;
    const inside = r => x >= r.x0 && x <= r.x1 && y >= r.y0 && y <= r.y1;
    // 꾸러미 → 떠돌이 너구리 → 표지판 → 숨은 솔방울 → 낙엽·잔가지 → 너구리 → 텃밭 → 우물
    const m = L.at(YARD_AREA.merchant.x, YARD_AREA.merchant.y);
    const box = (p, w, h) => Math.abs(x - p.x) <= w && y <= p.y + 5 && y >= p.y - h;
    if (!g.state.starter && box(L.at(YARD_AREA.bundle.x, YARD_AREA.bundle.y), 13, 28)) { g.ui?.openBundle(); return; }
    if (g.merchantHere() && box(m, 13, 28)) { g.ui?.merchantTalk(); return; }
    if (box(L.at(YARD_AREA.sign.x, YARD_AREA.sign.y), 9, 18)) { g.ui?.showSign(); return; }
    const t = L.at(d.treasure.x, d.treasure.y);
    if (g.ui?.coachI == null && !d.treasure.found && near({ x: t.x, y: t.y - 3 }, 11)) { this.burst(t.x, t.y - 4, 'sparkle', 8); g.findTreasure(); return; }
    for (const p of g.ui?.coachI == null ? d.debris : []) {
      const q = L.at(p.x, p.y);
      if (near({ x: q.x, y: q.y - 3 }, 11)) { this.burst(q.x, q.y - 3, 'dust', 6); g.sweep(p.id); return; }
    }
    const guided = g.ui?.coachI != null; // 안내 중에는 너구리·낙엽이 텃밭·표지판을 가로채지 않게
    const hits = (guided ? [] : this.ents)
      .filter(e => Math.abs(x - e.x) <= 12 && y <= e.y + 3 && y >= e.y - 23)
      .sort((a, b) => b.y - a.y);
    if (hits.length) { g.tapRaccoon(hits[0]); return; }
    if (inside(L.garden)) { g.ui?.openGarden(); return; }
    if (inside(L.well)) { g.ui?.openFishing(); return; }
    this.burst(x, y, 'sparkle', 3);
    for (const e of this.ents) {
      if (e.state === 'walk') continue;
      if (Math.hypot(e.x - x, e.y - y) < 40) { e.facing = x < e.x ? -1 : 1; this.setState(e, 'look', 1.4); }
    }
  }

  /* ── 렌더 ── */
  spriteOpts(e) {
    const r = e.ref;
    const o = { sid: e.sid, stage: r.stage || 0, branch: r.branch || null, variant: r.variant, pose: 'idle', eyes: 'open' };
    const acc = r.equip?.acc && ITEMS[r.equip.acc];
    if (acc) o.acc = accLook(acc);
    const neck = r.equip?.neck && ITEMS[r.equip.neck];
    if (neck) o.neck = neck.art;
    switch (e.state) {
      case 'look': o.look = Math.floor(this.t * 1.6 + e.ph) % 2 ? 1 : -1; break;
      case 'eat': o.pose = 'hold'; o.blush = true; break;
      case 'happy': o.blush = true; break;
      case 'shy': o.pose = 'shy'; o.blush = true; break;
      case 'grumpy': o.eyes = 'grumpy'; break;
      case 'read': o.pose = 'hold'; break;
      case 'dig': o.pose = 'hold'; o.eyes = 'grumpy'; break;
    }
    if (e.blink > 0 && o.eyes === 'open') o.eyes = 'blink';
    return o;
  }

  bobOf(e) {
    const t = this.t;
    switch (e.state) {
      case 'walk': return Math.sin(t * 4 + e.ph) > 0.2 ? -1 : 0; // 느리고 부드러운 1px 통통
      case 'eat': return Math.sin(t * 4) > 0.3 ? -1 : 0;
      case 'float': return Math.round(Math.sin(t * 2.4 + e.ph) * 1.5) - 1;
      case 'happy': return Math.sin(t * 5 + e.ph) > 0 ? -1 : 0;
      case 'dig': return Math.sin(t * 5) > 0 ? -1 : 0;
      default: return 0;
    }
  }

  drawRaccoon(e) {
    const c = this.bctx;
    const cv = raccoonCanvas(this.spriteOpts(e));
    const ex = Math.round(e.x), ey = Math.round(e.y), oy = this.bobOf(e);
    const eq = e.ref.equip || {};
    c.save();
    // 너구리 도트 한 칸이 화면에서 정수 크기가 되는 배율 (RK 에 가장 가깝게): 픽셀이 들쭉날쭉하지 않게
    const rk = (Math.max(2, Math.round((RK * this.scale) / 2)) * 2) / this.scale;
    c.translate(ex, ey); c.scale(rk, rk); c.translate(-ex, -ey);
    const bg = eq.bg && ITEMS[eq.bg];
    if (bg) {
      const anim = bg.type === 'starfield' || bg.type === 'petals';
      const sp = bgSprite(bg, anim ? Math.floor(this.t * 1.5) % 2 : 0);
      c.drawImage(sp.cv, ex - sp.w / 2, ey - 6, sp.w, sp.h);
    } else {
      c.fillStyle = 'rgba(42,29,23,0.28)';
      c.fillRect(ex - 7, ey, 14, 1); c.fillRect(ex - 5, ey + 1, 10, 1);
    }
    const y0 = ey - RFOOT + oy;
    if (e.facing < 0) { c.save(); c.translate(ex, 0); c.scale(-1, 1); c.drawImage(cv, -RCX, y0, RW, RH); c.restore(); }
    else c.drawImage(cv, ex - RCX, y0, RW, RH);
    if (e.state === 'read') c.drawImage(iconCanvas('ui', 'minibook'), ex - 3, ey - 8 + oy);
    const fx = eq.fx && ITEMS[eq.fx];
    if (fx) drawFx(c, fx, ex, ey + oy, this.t + e.ph);
    c.restore();
  }

  // 퀘스트 물건·상인·수확 알림
  drawProp(key, x, y, w = 11) {
    const cv = goodCanvas(key), h = (w * cv.height) / cv.width;
    this.bctx.drawImage(cv, x - w / 2, y - h + 1, w, h);
  }
  bubble(x, y, draw) { // 둥근 크림색 말풍선 (살짝 통통)
    const c = this.bctx, bob = Math.sin(this.t * 3 + x) > 0 ? 1 : 0, by = y + bob;
    const box = (dx, dy, w, h, col) => { c.fillStyle = col; c.fillRect(x + dx, by + dy, w, h); };
    box(-6, -1, 12, 1, PAL.wood); box(-7, 0, 14, 1, PAL.wood); box(-8, 1, 16, 11, PAL.wood); box(-7, 12, 14, 1, PAL.wood); box(-6, 13, 12, 1, PAL.wood);
    box(-6, 0, 12, 13, PAL.fur); box(-7, 1, 14, 11, PAL.fur); box(-6, 12, 12, 1, PAL.cream);
    box(-2, 14, 5, 1, PAL.wood); box(-1, 14, 3, 1, PAL.cream); box(-1, 15, 3, 1, PAL.wood); box(0, 16, 1, 1, PAL.wood);
    draw(x, by);
  }
  // 누를 수 있는 곳 표시: 둘레의 작은 버섯. 앞·옆 버섯만 그려요 (뒤 버섯은 배경에 그려져 물건에 가려요)
  mushrooms() {
    const L = this.L, k = L.at(200, 0).x / 100; // 배경 그림 1칸 = k 도트
    return Object.values(FAIRY).flatMap(ring => ring.front).map(([x, y, v]) => {
      const q = L.at(x * 2, y * 2), cv = mushroomCanvas(v), w = cv.width * k, h = cv.height * k;
      return { y: q.y, draw: () => this.bctx.drawImage(cv, q.x - w / 2, q.y - h + k, w, h) };
    });
  }
  spots() { // 우물 · 텃밭 · 표지판 말풍선 자리. 좌표는 배경 그림(342×450, tools/make_yard.mjs) 기준
    const L = this.L, at = (x, y) => L.at(x * 2, y * 2), q = L.at(YARD_AREA.sign.x, YARD_AREA.sign.y);
    const g0 = at(36.5, 201.5), g1 = at(103.5, 233.5);
    return {
      well: { x: at(292.5, 222).x, top: at(292.5, 170).y - 15 },
      garden: { x: Math.round((g0.x + g1.x) / 2), top: g0.y - 17 },
      sign: { x: q.x, top: q.y - 33 },
    };
  }
  drawLeaves(x, y, n) { // 색이 다른 낙엽 2~3장이 모인 뭉치
    const parts = [['leafred', -5, -1], ['leafgold', 5, 0], ['leaf', 0, 3]].slice(3 - n);
    for (const [key, dx, dy] of parts) this.drawProp(key, x + dx, y + dy, 12);
  }
  glitter(x, y) { // 밝은 십자 별 3개가 번갈아 커졌다 작아지며 살짝 떠다녀요
    const c = this.bctx;
    for (const [dx, dy, ph] of [[7, -7, 0], [-8, -3, 0.37], [2, -12, 0.7]]) {
      const p = (this.t / 1.4 + ph) % 1, r = [1, 2, 3, 3, 2, 1][Math.floor(p * 6)];
      const px = x + dx + Math.round(Math.sin(this.t * 1.8 + ph * 7)), py = y + dy + Math.round(Math.sin(this.t * 2.3 + ph * 9) * 1.5);
      c.fillStyle = PAL.ember; c.fillRect(px - 1, py - 1, 3, 3);
      c.fillStyle = PAL.glow; c.fillRect(px - r, py, r * 2 + 1, 1); c.fillRect(px, py - r, 1, r * 2 + 1);
      c.fillStyle = '#ffffff'; c.fillRect(px - (r > 2 ? 1 : 0), py, r > 2 ? 3 : 1, 1); c.fillRect(px, py - (r > 2 ? 1 : 0), 1, r > 2 ? 3 : 1);
    }
  }
  bang(x, y) { const cv = iconCanvas('ui', 'bang'); this.bctx.drawImage(cv, x - Math.floor(cv.width / 2), y + Math.round((13 - cv.height) / 2)); }
  extras() {
    const g = this.game, L = this.L, d = g.daily(), list = [];
    for (const p of d.debris) { const q = L.at(p.x, p.y); list.push({ y: q.y - 8, draw: () => this.drawLeaves(q.x, q.y, p.n) }); }
    if (!d.treasure.found) {
      const q = L.at(d.treasure.x, d.treasure.y);
      list.push({ y: q.y + 20, draw: () => {
        this.drawProp('cone', q.x, q.y, 9);
        this.glitter(q.x, q.y - 5);
      } });
    }
    const prop = (key, spot, extra) => {
      const q = L.at(spot.x, spot.y), cv = yardArtCanvas(key);
      list.push({ y: q.y, draw: () => { this.bctx.drawImage(cv, q.x - Math.floor(cv.width / 2), q.y - cv.height + 2); extra?.(q); } });
    };
    prop('cart', YARD_AREA.cart);
    prop('sign', YARD_AREA.sign);
    if (!g.state.starter) prop('bundle', YARD_AREA.bundle, q => this.bubble(q.x, q.y - 31, (bx, by) => this.bang(bx, by)));
    if (g.merchantHere()) { // 떠돌이 너구리: 그 자리에서 움직이지 않아요
      const m = L.at(YARD_AREA.merchant.x, YARD_AREA.merchant.y);
      list.push({ y: m.y + 0.5, draw: () => {
        this.drawRaccoon({ sid: 'merchant', x: m.x, y: m.y, facing: -1, state: 'idle', blink: 0, ph: 0, ref: { stage: 1, variant: { stripes: 3 } } });
        if (!g.merchant().done) this.bubble(m.x, m.y - 42, (bx, by) => this.drawProp(g.merchant().crop, bx, by + 10, 10));
      } });
    }
    return list;
  }

  drawDeco(d) {
    const c = this.bctx, p = this.L.iso(d.u, d.v);
    const cv = iconCanvas('deco', d.id, d.id === 'campfire' ? Math.floor(this.t * 4) % 2 : 0);
    c.fillStyle = 'rgba(42,29,23,0.25)';
    c.fillRect(p.x - Math.floor(cv.width / 2) + 1, p.y, cv.width - 2, 1);
    c.drawImage(cv, p.x - Math.floor(cv.width / 2), p.y - cv.height + 1);
  }

  render() {
    if (!this.L) return;
    if (this.timeNow() !== this.time) this.paintBg();
    const c = this.bctx;
    c.imageSmoothingEnabled = false;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.bg, 0, 0, this.buf.width, this.buf.height);
    const k = this.scale;
    c.setTransform(k, 0, 0, k, 0, 0);
    this.windowLight();
    this.nightSky();
    const spots = this.spots();
    const list = [
      ...this.game.state.decos.filter(d => d.placed).map(d => ({ y: this.L.iso(d.u, d.v).y, draw: () => this.drawDeco(d) })),
      ...this.ents.map(e => ({ y: e.y, draw: () => this.drawRaccoon(e) })),
      ...this.extras(),
      ...this.mushrooms(),
    ];
    list.sort((a, b) => a.y - b.y).forEach(d => d.draw());
    c.drawImage(this.fg, 0, 0, this.L.W, this.L.H);
    for (const p of this.parts) {
      const cv = p.cv || iconCanvas('ui', p.type);
      const a = p.life / p.max;
      c.globalAlpha = a > 0.5 ? 1 : a > 0.25 ? 0.66 : 0.33; // 단계 투명도 (블러 없음)
      const pw = p.w || cv.width, ph = p.h || cv.height;
      c.drawImage(cv, Math.round(p.x - pw / 2), Math.round(p.y - ph / 2), pw, ph);
    }
    c.globalAlpha = 1;
    this.fireflies();
    // 말풍선: 텃밭(다 자라면 그 작물, 밭이 모두 비면 느낌표, 자라는 동안은 없음) · 우물(오늘 낚시가 남았을 때) · 표지판(떠돌이 너구리가 없을 때)
    const garden = this.game.state.garden, ripe = garden.find((p, i) => p && !this.game.plotLeft(i)), empty = garden.every(p => !p);
    if (ripe || empty) this.bubble(spots.garden.x, spots.garden.top, (bx, by) => (ripe ? this.drawProp(ripe.crop, bx, by + 11, 11) : this.bang(bx, by)));
    if (this.game.canFish()) this.bubble(spots.well.x, spots.well.top, (bx, by) => this.drawProp('minnow', bx, by + 11, 12));
    if (!this.game.merchantHere()) this.bubble(spots.sign.x, spots.sign.top, (bx, by) => { const cv = iconCanvas('ui', 'question'); this.bctx.drawImage(cv, bx - Math.floor(cv.width / 2), by + 3); });
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(this.buf, this.camX * k, this.camY * k, this.W * k, this.H * k, 0, 0, this.W * k, this.H * k);
  }
}
