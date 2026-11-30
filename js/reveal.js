// 전설이 나올 때만: 캡슐이 터지기 전에 금빛으로 변하고, 별가루가 모여들고, 크게 흔들린 뒤 번쩍! UI 에 합쳐서 써요.
import { PAL } from './palette.js?v=3c6e3f75f5';
import { $ } from './uikit.js?v=3c6e3f75f5';
import { iconURL, goodURL, goodCanvas } from './sprites.js?v=3c6e3f75f5';
import { GOLD_NAME } from './data.js?v=3c6e3f75f5';
import { img } from './uikit.js?v=3c6e3f75f5';

const GOLD_AT = 900, FLASH_AT = 2700, POP_AT = 2880; // 밀리초
const N = 96, S = 3; // 빛줄기 캔버스와 같은 크기

export const revealUI = {
  // 황금 도토리로 티켓을 샀을 때: 황금 도토리가 빙글 모여들고 → 번쩍 → 금빛 티켓이 나타나요
  showTicket(boxName, legendName, spent) {
    this.closeTicket();
    const el = document.createElement('div');
    el.id = 'ticket';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', '복각 전설 확정 티켓을 받았어요');
    el.innerHTML = `<canvas></canvas><div class="ticket-card"><div class="ticket">
        ${img(goodURL('goldacorn', 5), 'ticket-acorn')}
        <small>${boxName}</small><b>복각 전설 확정 티켓</b><span>${legendName}</span></div>
      <p>귀한 티켓을 얻었어요! ${GOLD_NAME} -${spent}</p>
      <button class="btn legend" data-act="ticket-ok">소중히 받기</button></div>`;
    $('#app').appendChild(el);
    const cv = el.querySelector('canvas'), c = cv.getContext('2d'), S = 3;
    const box = el.getBoundingClientRect(), W = Math.ceil(box.width / S), H = Math.ceil(box.height / S);
    cv.width = W * S; cv.height = H * S;
    const acorn = goodCanvas('goldacorn'), start = performance.now(), mx = W / 2, my = H * 0.4;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, SHOW = calm ? 0 : 1300;
    const star = (x, y, r, col) => { c.fillStyle = col; c.fillRect(Math.round(x - r) * S, Math.round(y) * S, (r * 2 + 1) * S, S); c.fillRect(Math.round(x) * S, Math.round(y - r) * S, S, (r * 2 + 1) * S); };
    let shown = false;
    const frame = now => {
      if (!el.isConnected) return;
      const t = now - start;
      c.clearRect(0, 0, cv.width, cv.height);
      c.imageSmoothingEnabled = false;
      if (t < SHOW) { // 황금 도토리 12개가 소용돌이치며 모여요
        const p = t / SHOW;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + p * 5, d = (1 - p * p) * Math.min(W, H) * 0.46 + 3;
          const x = mx + Math.cos(a) * d, y = my + Math.sin(a) * d * 0.9;
          c.drawImage(acorn, Math.round(x - 7) * S, Math.round(y - 7) * S, acorn.width * S, acorn.height * S);
          star(x + Math.cos(a - 0.5) * 8, y + Math.sin(a - 0.5) * 8, 1 + (i % 2), PAL.glow);
        }
        star(mx, my, 2 + Math.round(p * 14), PAL.fur);
      } else {
        if (!shown) { shown = true; el.classList.add('open'); }
        const q = (t - SHOW) / 1000;
        for (let i = 0; i < 16; i++) { // 뒤에서 천천히 도는 빛살
          const a = (i / 16) * Math.PI * 2 + q * 0.35;
          c.fillStyle = i % 2 ? PAL.straw : PAL.glow;
          for (let d = 34; d < 60 + (i % 2) * 14; d += 3) c.fillRect(Math.round(mx + Math.cos(a) * d) * S, Math.round(my + Math.sin(a) * d) * S, S * 2, S * 2);
        }
        for (let i = 0; i < 22; i++) { // 반짝이 가루가 내려와요
          const x = (i * 47) % W, y = (((q * (18 + (i % 5) * 6) + i * 29) % (H * 0.8)));
          if ((q * 3 + i) % 2 < 1.4) star(x, y, 1 + (i % 3 === 0 ? 1 : 0), [PAL.glow, PAL.fur, PAL.ember][i % 3]);
        }
      }
      if (!calm || !shown) this.ticketRaf = requestAnimationFrame(frame);
    };
    frame(start);
  },
  closeTicket() { cancelAnimationFrame(this.ticketRaf); document.getElementById('ticket')?.remove(); },
  // 연출을 시작하고, 캡슐이 터질 때까지 걸리는 시간을 돌려줘요
  legendIntro(el, cap, cv) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    cap.src = iconURL('capsule', 'rare', 6); // 처음엔 평범한 캡슐인 척
    cv.width = N * S; cv.height = N * S;
    const c = cv.getContext('2d'), start = performance.now();
    const dot = (x, y, r, col) => { // 네 갈래 도트 별
      c.fillStyle = col;
      c.fillRect(Math.round(x - r) * S, Math.round(y) * S, (r * 2 + 1) * S, S);
      c.fillRect(Math.round(x) * S, Math.round(y - r) * S, S, (r * 2 + 1) * S);
    };
    const frame = now => {
      const t = now - start, mid = N / 2;
      c.clearRect(0, 0, cv.width, cv.height);
      if (t > GOLD_AT) {
        if (!el.classList.contains('legend-gold')) { el.classList.add('legend-gold'); cap.src = iconURL('capsule', 'legend', 6); }
        const p = Math.min(1, (t - GOLD_AT) / (FLASH_AT - GOLD_AT));
        for (let k = 0; k < 3; k++) { // 퍼져 나가는 금빛 고리
          const r = 16 + (((t - GOLD_AT) / 600 + k / 3) % 1) * 30;
          c.fillStyle = k % 2 ? PAL.straw : PAL.glow;
          for (let a = 0; a < 64; a++) if ((a + k) % 2 === 0) c.fillRect(Math.round(mid + Math.cos((a / 64) * Math.PI * 2) * r) * S, Math.round(mid + Math.sin((a / 64) * Math.PI * 2) * r) * S, S, S);
        }
        const count = 8 + Math.floor(p * 22);
        for (let i = 0; i < count; i++) { // 캡슐로 모여드는 별가루
          const q = ((t / (900 - p * 400)) + i * 0.137) % 1, a = i * 2.4 + q * 1.8, r = 46 * (1 - q) + 6;
          dot(mid + Math.cos(a) * r, mid + Math.sin(a) * r, q > 0.6 ? 1 : 2, [PAL.glow, PAL.fur, PAL.ember][i % 3]);
        }
      }
      this.introRaf = requestAnimationFrame(frame);
    };
    if (!calm) this.introRaf = requestAnimationFrame(frame);
    else this.introTimers.push(setTimeout(() => { el.classList.add('legend-gold'); cap.src = iconURL('capsule', 'legend', 6); }, GOLD_AT));
    el.classList.add('legend-intro');
    if (!calm) this.introTimers.push(setTimeout(() => el.classList.add('legend-flash'), FLASH_AT));
    return calm ? 1600 : POP_AT;
  },
  stopIntro() {
    cancelAnimationFrame(this.introRaf);
    (this.introTimers || []).forEach(clearTimeout);
    this.introTimers = [];
    $('#gacha').classList.remove('legend-intro', 'legend-gold', 'legend-flash');
  },
};
