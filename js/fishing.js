// 우물 낚시: 위는 물고기가 헤엄치는 우물, 아래는 낚시 막대.
// 누르고 있으면 초록 막대가 오른쪽으로 가고 떼면 왼쪽으로 돌아와요.
// 날뛰는 물고기를 막대 안에 두면 게이지가 차고, 가득 차면 낚아요. 바닥나면 놓쳐요.
import { PAL } from './palette.js?v=3c6e3f75f5';
import { FISH } from './data.js?v=3c6e3f75f5';
import { fishCanvas } from './sprites.js?v=3c6e3f75f5';
import { FISH_W, FISH_H } from './fishart.js?v=3c6e3f75f5';

const PW = 150, PH = 110;   // 우물 그림
const LW = 150, LH = 40;    // 낚시 막대 그림
const TRACK = { x: 8, y: 2, w: 134, h: 26 };
const POND = { cx: 75, cy: 58, rx: 61, ry: 39 };
const WAIT = [1.1, 2.2];    // 찌를 던지고 입질이 올 때까지(초)
const SWIMMERS = ['minnow', 'carp', 'minnow', 'trout', 'minnow', 'carp', 'goldfish']; // 황금 잉어는 맨 위에 그려요

// 모서리가 둥근 도트 칸 (그라데이션 없이 한 줄씩)
function round(c, x, y, w, h, r, col) {
  c.fillStyle = col;
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  r = Math.min(r, Math.floor(w / 2), Math.floor(h / 2));
  for (let j = 0; j < h; j++) {
    const d = Math.min(j, h - 1 - j);
    const inset = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) ** 2)) : 0;
    c.fillRect(x + inset, y + j, w - inset * 2, 1);
  }
}
const oval = (c, cx, cy, rx, ry, col) => {
  c.fillStyle = col;
  for (let j = -Math.round(ry); j < Math.round(ry); j++) {
    const k = 1 - ((j + 0.5) / ry) ** 2;
    if (k <= 0) continue;
    const half = Math.round(rx * Math.sqrt(k));
    c.fillRect(Math.round(cx) - half, Math.round(cy) + j, half * 2, 1);
  }
};
const dot = (c, x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };

export class FishingGame {
  constructor(root, { onBite, onEnd }) {
    this.root = root; this.onBite = onBite; this.onEnd = onEnd;
    this.pond = root.querySelector('canvas.well-cv');
    this.track = root.querySelector('canvas.reel-cv');
    this.phase = 'idle'; this.hold = false; this.looping = false;
    const body = root.querySelector('.mg-body');
    body.addEventListener('pointerdown', e => { if (this.phase === 'reel') { e.preventDefault(); this.hold = true; body.setPointerCapture?.(e.pointerId); } });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) body.addEventListener(t, () => { this.hold = false; });
  }
  get running() { return this.phase === 'wait' || this.phase === 'reel'; }
  // 화면 점에 딱 맞는 정수 배율로 (도트가 고르게 보이게)
  fit(canvas, w, h) {
    const box = canvas.parentElement.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (!box.width || !box.height) return 0;
    const s = Math.max(1, Math.floor(Math.min((box.width * dpr) / w, (box.height * dpr) / h)));
    if (canvas.width !== w * s || canvas.height !== h * s) { canvas.width = w * s; canvas.height = h * s; }
    canvas.style.width = (w * s) / dpr + 'px';
    canvas.style.height = (h * s) / dpr + 'px';
    return s;
  }
  open() { // 창을 열면 우물 속 물고기가 헤엄치기 시작해요
    this.stop();
    this.swim = SWIMMERS.map((id, i) => ({ id, a: i * 0.93 + Math.random(), v: (0.22 + Math.random() * 0.2) * (i % 2 ? 1 : -1), d: 0.25 + ((i * 3) % 7) / 11 }));
    this.looping = true; this.last = performance.now(); this.time = 0;
    this.loop = requestAnimationFrame(t => this.frame(t));
  }
  close() { this.stop(); this.looping = false; cancelAnimationFrame(this.loop); }
  stop() { this.phase = 'idle'; this.hold = false; }
  start(fish) {
    this.fish = fish; this.hold = false;
    this.phase = 'wait'; this.left = WAIT[0] + Math.random() * (WAIT[1] - WAIT[0]);
  }
  reset() { // 입질: 낚시 막대를 처음 자리로
    const size = FISH[this.fish].bar;
    Object.assign(this, { size, bar: 0, vel: 0, fx: TRACK.w * 0.3, goal: TRACK.w * 0.5, think: 0.6, gauge: 0.35, inside: false });
  }
  step(dt) {
    const sp = FISH[this.fish].speed, max = TRACK.w - this.size;
    // 막대: 누르면 오른쪽으로 가속, 떼면 왼쪽으로. 왼쪽 끝에서 살짝 튕김
    this.vel += (this.hold ? 230 : -190) * dt;
    this.vel *= Math.pow(0.35, dt);
    this.bar += this.vel * dt;
    if (this.bar > max) { this.bar = max; this.vel = 0; }
    if (this.bar < 0) { this.bar = 0; this.vel *= -0.35; }
    // 물고기: 가끔 새 목표를 정해 날뜀 (등급이 높을수록 빠르고 자주)
    this.think -= dt;
    if (this.think <= 0) { this.think = (0.45 + Math.random() * 0.9) / sp; this.goal = 6 + Math.random() * (TRACK.w - 12); }
    const d = this.goal - this.fx;
    this.fx += Math.sign(d) * Math.min(Math.abs(d), (28 + Math.abs(d)) * sp * dt);
    this.inside = this.fx >= this.bar - 2 && this.fx <= this.bar + this.size + 2;
    this.gauge = Math.max(0, Math.min(1, this.gauge + (this.inside ? 0.24 : -0.14 * sp) * dt));
  }
  frame(now) {
    if (!this.looping) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now; this.time += dt;
    if (this.phase === 'wait' && (this.left -= dt) <= 0) { this.reset(); this.phase = 'reel'; this.onBite(this.fish); }
    else if (this.phase === 'reel') {
      this.step(dt);
      if (this.gauge >= 1 || this.gauge <= 0) {
        const won = this.gauge >= 1;
        this.phase = won ? 'caught' : 'missed'; this.since = this.time; this.hold = false;
        this.onEnd(won, this.fish);
      }
    }
    for (const f of this.swim) f.a += f.v * dt * (this.phase === 'reel' ? 1.8 : 1);
    this.drawPond();
    if (this.phase === 'reel') this.drawTrack();
    this.loop = requestAnimationFrame(t => this.frame(t));
  }

  drawFish(c, id, x, y, flip, frame) {
    const cv = fishCanvas(id, frame);
    c.save();
    c.translate(Math.round(x), Math.round(y));
    if (flip) c.scale(-1, 1);
    c.drawImage(cv, -Math.round(FISH_W / 2), -Math.round(FISH_H / 2));
    c.restore();
  }
  drawPond() {
    const s = this.fit(this.pond, PW, PH);
    if (!s) return;
    const c = this.pond.getContext('2d'), t = this.time, { cx, cy, rx, ry } = POND;
    c.imageSmoothingEnabled = false;
    c.setTransform(s, 0, 0, s, 0, 0);
    round(c, 0, 0, PW, PH, 14, PAL.sprout);
    // 풀결과 작은 꽃
    for (let i = 0; i < 34; i++) { const x = (i * 41) % (PW - 8) + 3, y = (i * 29) % (PH - 8) + 3; dot(c, x, y, PAL.olive); dot(c, x + 2, y, PAL.olive); dot(c, x + 1, y + 1, PAL.olive); }
    for (const [x, y, col] of [[9, 12, PAL.fur], [17, 99, PAL.rose], [139, 96, PAL.fur], [132, 11, PAL.glow], [8, 84, PAL.glow]]) { dot(c, x - 2, y, col, 5, 1); dot(c, x, y - 2, col, 1, 5); dot(c, x - 1, y - 1, col, 3, 3); dot(c, x, y, PAL.ember); }
    // 우물 돌 테두리: 그림자 → 돌 바탕 → 둥근 돌 → 안쪽 벽 → 물
    oval(c, cx, cy + 5, rx + 11, ry + 10, PAL.moss);
    oval(c, cx, cy, rx + 11, ry + 10, PAL.bark);
    oval(c, cx, cy, rx + 10, ry + 9, PAL.stone);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2, x = cx + Math.cos(a) * (rx + 5), y = cy + Math.sin(a) * (ry + 4.5);
      oval(c, x, y, 7, 5, PAL.furShade);
      oval(c, x - 1, y - 1, 4, 2.5, i % 3 ? PAL.cream : PAL.fur);
    }
    oval(c, cx, cy, rx + 1, ry + 1, PAL.bark);
    oval(c, cx, cy, rx, ry, PAL.stone);
    oval(c, cx, cy + 3, rx - 2, ry - 3, PAL.dusk);
    // 물속: 물결 · 연잎 · 물고기
    c.save();
    c.beginPath(); c.ellipse(cx, cy + 3, rx - 2, ry - 3, 0, 0, Math.PI * 2); c.clip();
    oval(c, cx - 8, cy - 4, rx * 0.6, ry * 0.45, PAL.mist);
    oval(c, cx - 6, cy - 1, rx * 0.6, ry * 0.45, PAL.dusk);
    for (let k = 0; k < 9; k++) { const x = cx - rx + ((k * 31 + t * 5) % (rx * 2)), y = cy - ry + 12 + ((k * 23) % (ry * 2 - 18)); dot(c, x, y, PAL.mist, 7, 1); dot(c, x + 2, y + 1, PAL.mist, 3, 1); }
    const hooked = this.running || this.phase === 'caught';
    let gone = hooked;
    for (const f of this.swim) {
      if (gone && f.id === this.fish) { gone = false; continue; } // 낚싯줄에 걸린 물고기 자리는 비워요
      const x = cx + Math.cos(f.a) * (rx - 15) * f.d + Math.cos(f.a * 2.3) * 6, y = cy + 4 + Math.sin(f.a) * (ry - 14) * f.d;
      const toRight = -Math.sin(f.a) * f.v > 0;
      this.drawFish(c, f.id, x, y + Math.round(Math.sin(t * 2 + f.d * 9)), toRight, Math.floor(t * 4 + f.d * 7));
    }
    for (const [x, y] of [[cx + 41, cy + 22], [cx - 44, cy - 10]]) { oval(c, x, y, 9, 5, PAL.moss); oval(c, x - 1, y - 1, 7, 3.5, PAL.olive); dot(c, x + 2, y - 1, PAL.dusk, 7, 2); }
    for (let k = 0; k < 5; k++) { const y = cy + ry - 6 - ((t * (7 + k * 2) + k * 21) % (ry * 1.5)); dot(c, cx - 34 + k * 17, y, PAL.glass, 2, 2); }
    if (this.running) this.drawBobber(c, t);
    c.restore();
    // 낚싯줄: 오른쪽 위에서 찌까지
    if (this.running) {
      const b = this.bobber(t);
      c.fillStyle = PAL.fur;
      for (let i = 0; i <= 60; i++) { const k = i / 60; dot(c, PW - 6 + (b.x - PW + 6) * k, 3 + (b.y - 8 - 3) * k + Math.sin(k * Math.PI) * 7, PAL.fur); }
      for (let i = 0; i < 26; i++) dot(c, PW - 6 + i * 0.25, 3 - i * 0.12 + 2, PAL.bark, 2, 2);
    }
    if (this.phase === 'caught') { // 낚은 물고기가 물 위로 폴짝
      const k = Math.min(1, (t - this.since) / 0.7), y = cy + 8 - Math.sin(k * Math.PI * 0.65) * 40;
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, d = 8 + k * 22; if (k < 1) dot(c, cx + Math.cos(a) * d, cy + 12 + Math.sin(a) * d * 0.4, PAL.fur, 2, 2); }
      this.drawFish(c, this.fish, cx, y + (k === 1 ? Math.round(Math.sin(t * 3)) : 0), false, Math.floor(t * 5));
    }
  }
  bobber(t) {
    const pull = this.phase === 'reel' ? (this.fx / TRACK.w - 0.5) * 50 : 0;
    return { x: POND.cx + pull, y: POND.cy + (this.phase === 'reel' ? Math.round(Math.sin(t * 16) * 2) : Math.round(Math.sin(t * 3))) };
  }
  drawBobber(c, t) {
    const { x, y } = this.bobber(t), reel = this.phase === 'reel';
    for (let k = 0; k < 2; k++) { // 퍼지는 물결
      const q = (t * (reel ? 1.8 : 0.7) + k / 2) % 1, rx = 6 + q * 16;
      for (let a = 0; a < 40; a += reel ? 1 : 2) dot(c, x + Math.cos((a / 40) * Math.PI * 2) * rx, y + 3 + Math.sin((a / 40) * Math.PI * 2) * rx * 0.45, PAL.glass);
    }
    if (reel) this.drawFish(c, this.fish, x, y + 11, this.goal > this.fx, Math.floor(t * 10));
    round(c, x - 4, y - 8, 8, 11, 4, PAL.bark);
    round(c, x - 3, y - 7, 6, 5, 3, PAL.berry);
    round(c, x - 3, y - 2, 6, 4, 2, PAL.fur);
    dot(c, x - 2, y - 6, PAL.blush, 2, 1);
    if (reel) { round(c, x - 3, y - 26, 6, 15, 3, PAL.bark); dot(c, x - 1, y - 24, PAL.glow, 2, 7); dot(c, x - 1, y - 15, PAL.glow, 2, 2); } // 입질 느낌표
  }
  drawTrack() {
    const s = this.fit(this.track, LW, LH);
    if (!s) return;
    const c = this.track.getContext('2d'), T = TRACK, t = this.time;
    c.imageSmoothingEnabled = false;
    c.setTransform(s, 0, 0, s, 0, 0);
    c.clearRect(0, 0, LW, LH);
    round(c, T.x - 6, T.y - 2, T.w + 12, T.h + 4, 15, PAL.stone);
    round(c, T.x - 4, T.y, T.w + 8, T.h, 13, PAL.glass);
    for (let k = 0; k < 6; k++) { const x = T.x + 4 + ((t * (9 + k * 2) + k * 29) % (T.w - 8)); dot(c, x, T.y + 4 + ((k * 7) % (T.h - 8)), PAL.fur, 2, 2); }
    round(c, T.x + this.bar, T.y + 2, this.size, T.h - 4, 10, PAL.moss);
    round(c, T.x + this.bar + 1, T.y + 3, this.size - 2, T.h - 6, 9, this.inside ? PAL.sprout : PAL.olive);
    round(c, T.x + this.bar + 5, T.y + 5, this.size - 14, 2, 1, PAL.fur);
    const x = Math.max(T.x + 9, Math.min(T.x + T.w - 9, T.x + this.fx));
    this.drawFish(c, this.fish, x, T.y + T.h / 2 + 1, this.goal > this.fx, Math.floor(t * 10));
    // 게이지
    round(c, T.x - 6, 31, T.w + 12, 9, 4, PAL.stone);
    round(c, T.x - 4, 33, T.w + 8, 5, 2, PAL.fur);
    const g = (T.w + 8) * this.gauge;
    if (g > 2) round(c, T.x - 4, 33, g, 5, 2, this.gauge < 0.2 ? PAL.berry : PAL.ember);
  }
}
