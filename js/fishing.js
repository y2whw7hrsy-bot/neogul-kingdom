// 우물 낚시: 누르고 있으면 초록 막대가 올라가고 떼면 내려가요.
// 날뛰는 물고기를 막대 안에 두면 게이지가 차고, 가득 차면 낚아요. 바닥나면 놓쳐요.
import { PAL } from './palette.js?v=1ed1ea8825';
import { FISH } from './data.js?v=1ed1ea8825';
import { goodCanvas } from './sprites.js?v=1ed1ea8825';

const LW = 90, LH = 150, HD = 2; // 그림은 2배 해상도로 그려 둥근 모서리를 곱게
const TRACK = { x: 26, y: 8, w: 26, h: 134 }, BAR_H = 38;

export class FishingGame {
  constructor(root, { onEnd }) {
    this.root = root; this.onEnd = onEnd;
    this.canvas = root.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.running = false; this.hold = false;
    const stage = root.querySelector('.mg-stage');
    stage.addEventListener('pointerdown', e => { if (this.running) { e.preventDefault(); this.hold = true; stage.setPointerCapture?.(e.pointerId); } });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(t, () => { this.hold = false; });
  }
  fit() {
    const box = this.canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const s = Math.max(1, Math.floor(Math.min((box.width * dpr) / (LW * HD), (box.height * dpr) / (LH * HD))));
    this.scale = s;
    this.canvas.width = LW * HD * s; this.canvas.height = LH * HD * s;
    this.canvas.style.width = (LW * HD * s) / dpr + 'px';
    this.canvas.style.height = (LH * HD * s) / dpr + 'px';
  }
  reset(fish) {
    Object.assign(this, { fish, hold: false, bar: TRACK.h - BAR_H, vel: 0, fy: TRACK.h * 0.7, goal: TRACK.h * 0.5, think: 0.6, gauge: 0.35, inside: false });
  }
  start(fish) {
    this.stop();
    this.fit(); this.reset(fish);
    this.running = true; this.last = performance.now();
    this.loop = requestAnimationFrame(t => this.frame(t));
  }
  stop() { this.running = false; cancelAnimationFrame(this.loop); }
  idle() { this.fit(); this.reset('minnow'); this.draw(); }

  step(dt) {
    const sp = FISH[this.fish].speed;
    // 막대: 누르면 위로 가속, 떼면 중력. 바닥에서 살짝 튕김
    this.vel += (this.hold ? -230 : 190) * dt;
    this.vel *= Math.pow(0.35, dt);
    this.bar += this.vel * dt;
    if (this.bar < 0) { this.bar = 0; this.vel = 0; }
    if (this.bar > TRACK.h - BAR_H) { this.bar = TRACK.h - BAR_H; this.vel *= -0.35; }
    // 물고기: 가끔 새 목표를 정해 날뜀
    this.think -= dt;
    if (this.think <= 0) { this.think = (0.45 + Math.random() * 0.9) / sp; this.goal = 6 + Math.random() * (TRACK.h - 12); }
    const d = this.goal - this.fy;
    this.fy += Math.sign(d) * Math.min(Math.abs(d), (28 + Math.abs(d)) * sp * dt);
    this.inside = this.fy >= this.bar - 2 && this.fy <= this.bar + BAR_H + 2;
    this.gauge = Math.max(0, Math.min(1, this.gauge + (this.inside ? 0.24 : -0.14 * sp) * dt));
  }
  frame(now) {
    if (!this.running) return;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.step(dt);
    this.draw();
    if (this.gauge >= 1 || this.gauge <= 0) { this.stop(); this.onEnd(this.gauge >= 1, this.fish); return; }
    this.loop = requestAnimationFrame(t => this.frame(t));
  }
  draw() {
    const c = this.ctx, s = this.scale;
    c.imageSmoothingEnabled = false;
    c.setTransform(s, 0, 0, s, 0, 0);
    // 모서리가 둥근 도트 칸 (좌표는 2배 해상도, 그라데이션 없이 한 줄씩)
    const round = (x, y, w, h, r, col) => {
      c.fillStyle = col;
      x = Math.round(x); y = Math.round(y); h = Math.round(h);
      r = Math.min(r, Math.floor(w / 2), Math.floor(h / 2));
      for (let j = 0; j < h; j++) {
        const d = Math.min(j, h - 1 - j);
        const inset = d < r ? Math.round(r - Math.sqrt(r * r - (r - d - 0.5) ** 2)) : 0;
        c.fillRect(x + inset, y + j, w - inset * 2, 1);
      }
    };
    const dot = (cx, cy, r, col) => round(cx - r, cy - r, r * 2, r * 2, r, col);
    const T = { x: TRACK.x * HD, y: TRACK.y * HD, w: TRACK.w * HD, h: TRACK.h * HD };
    const t = performance.now() / 1000;
    round(0, 0, LW * HD, LH * HD, 0, PAL.cream);
    // 풀밭 장식: 둥근 덤불과 꽃
    for (const [x, y] of [[18, 40], [20, 150], [14, 250], [170, 270]]) { dot(x, y, 9, PAL.sprout); dot(x + 9, y + 4, 7, PAL.olive); dot(x - 2, y - 3, 3, PAL.fur); dot(x - 2, y - 3, 1, PAL.glow); }
    // 둥근 우물 물줄기
    round(T.x - 8, T.y - 8, T.w + 16, T.h + 16, 28, PAL.stone);
    round(T.x - 5, T.y - 5, T.w + 10, T.h + 10, 25, PAL.furShade);
    round(T.x, T.y, T.w, T.h, 22, PAL.glass);
    for (let k = 0; k < 7; k++) { // 보글보글 올라오는 방울
      const y = T.y + T.h - 14 - ((t * (10 + k * 2) + k * 43) % (T.h - 28)), x = T.x + 10 + ((k * 17) % (T.w - 20));
      const r = 2 + (k % 3);
      dot(x, y, r, PAL.fur); if (r > 2) dot(x, y, r - 1, PAL.glass);
    }
    const by = T.y + this.bar * HD, bh = BAR_H * HD;
    round(T.x + 3, by, T.w - 6, bh, 18, PAL.moss);
    round(T.x + 5, by + 2, T.w - 10, bh - 4, 16, this.inside ? PAL.sprout : PAL.olive);
    round(T.x + 11, by + 8, 5, bh - 28, 3, PAL.fur);
    const cv = goodCanvas(this.fish), jig = this.running ? Math.round(Math.sin(performance.now() / 70) * 2) : 0;
    c.drawImage(cv, T.x + T.w / 2 - 22 + jig, T.y + this.fy * HD - 17, 45, 36);
    // 게이지: 알약 모양
    round(120, T.y - 8, 34, T.h + 16, 17, PAL.stone);
    round(123, T.y - 5, 28, T.h + 10, 14, PAL.fur);
    round(127, T.y, 20, T.h, 10, PAL.furShade);
    const g = T.h * this.gauge;
    if (g > 3) { round(127, T.y + T.h - g, 20, g, 10, this.gauge < 0.2 ? PAL.berry : PAL.glow); if (g > 20) round(131, T.y + T.h - g + 6, 3, g - 12, 1, PAL.fur); }
  }
}
