// 앱을 켜면 처음 보이는 타이틀 화면: 달밤의 마당 + 게임 이름 + 우리 너구리들. 누르면 마당으로 들어가요.
import { PAL } from './palette.js?v=ea43cb644b';
import { Grid } from './pixel.js?v=ea43cb644b';
import { raccoonCanvas, RW, RH } from './sprites.js?v=ea43cb644b';
import { makeYardBg, yardLayout, drawNightSky, drawWindowLight } from './terrain.js?v=ea43cb644b';

const TITLE_TIME = 'night';

// 한가운데 첫 너구리, 양옆에 친구들. x·y = 화면 비율(y 는 발 위치), k = 크기
const FRIENDS = [
  { sid: 'sugar', x: 0.14, y: 0.715, k: 1.5 },
  { sid: 'seolgi', x: 0.86, y: 0.715, k: 1.5 },
  { sid: 'bori', x: 0.25, y: 0.795, k: 1.9 },
  { sid: 'basak', x: 0.75, y: 0.795, k: 1.9 },
  { sid: 'mongsil', x: 0.5, y: 0.825, k: 2.8 },
];

// 게임 이름 위의 작은 왕관: w 테두리 · g 금 · f 빛 · e 띠 · a 보석
function crownURL() {
  const rows = ['......www......', '......wfw......', '.www..wgw..www.', '.wfw.wgggw.wgw.', '.wgwwgfggwwggw.', '.wggggfgggggew.', '.wgggggaggggew.', '.weeeeeeeeeeew.', '.wgaggfaggagew.', '.wwwwwwwwwwwww.'];
  const color = { w: PAL.wood, g: PAL.glow, f: PAL.fur, e: PAL.ember, a: PAL.berry }, g = new Grid(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (color[ch]) g.set(x, y, color[ch]); }));
  return g.toCanvas(4).toDataURL();
}

// 타이틀을 닫으면 done 이 풀려요 (튜토리얼은 그 뒤에 시작)
export function showTitle() {
  const root = document.getElementById('title');
  if (!root) return Promise.resolve();
  if (new URLSearchParams(location.search).has('audit')) { root.remove(); window.webkit?.messageHandlers?.titleReady?.postMessage(1); return Promise.resolve(); }
  const crown = root.querySelector('.title-crown');
  crown.src = crownURL();
  const cv = root.querySelector('canvas'), c = cv.getContext('2d');
  // 켜지는 순간의 그림(assets/title.jpg · 아이폰 Opening)과 이어지게 타이틀은 늘 달밤 모습이에요
  const time = TITLE_TIME;
  // 마당 그림·글씨체·왕관이 모두 준비되기 전에는 켜지는 그림을 그대로 보여 줘요
  let loaded = false;
  const picture = src => Object.assign(new Image(), { src }).decode();
  Promise.allSettled([picture('assets/yard_bg.png?v=ea43cb644b'), picture('assets/yard_fg.png?v=ea43cb644b'), document.fonts?.load('700 60px "Cafe24 Ssurround"', '너굴 왕국'), crown.decode()])
    .then(() => { loaded = true; });
  let L = null, art = null, scale = 1, W = 0, H = 0, open = true;
  const resize = () => {
    const rect = root.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    if (rect.width < 10) return;
    scale = Math.max(1, Math.round((rect.width * dpr) / 290));
    const w = Math.ceil((rect.width * dpr) / scale), h = Math.ceil((rect.height * dpr) / scale);
    if (w === W && h === H) return;
    W = w; H = h;
    cv.width = W * scale; cv.height = H * scale;
    L = yardLayout(W, H, H * 0.55);
    art = makeYardBg(L, scale, time);
  };
  const draw = now => {
    if (!open) return;
    requestAnimationFrame(draw);
    if (!loaded) return;
    resize();
    if (!L) return;
    if (!root.classList.contains('ready')) requestAnimationFrame(() => { // 그린 화면이 보인 다음에 알려요
      root.classList.add('ready');
      requestAnimationFrame(() => window.webkit?.messageHandlers?.titleReady?.postMessage(1));
    });
    const t = now / 1000;
    c.imageSmoothingEnabled = false;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(art.bg, 0, 0);
    c.setTransform(scale, 0, 0, scale, 0, 0);
    drawWindowLight(c, L, time);
    drawNightSky(c, L, H * 0.02, t, time, 560, 0.2);
    c.drawImage(art.fg, 0, 0, L.W, L.H);
    c.setTransform(1, 0, 0, 1, 0, 0);
    FRIENDS.forEach((f, i) => {
      const s = raccoonCanvas({ sid: f.sid, stage: 1, variant: { stripes: 3 }, pose: 'idle', eyes: 'open', blush: true });
      const n = Math.max(1, Math.round((f.k * scale * RW) / s.width)), w = s.width * n, h = s.height * n; // 도트가 고르게 정수배로
      const x = Math.round(f.x * cv.width - w / 2), foot = Math.round(f.y * cv.height);
      const bob = Math.sin(t * 2 + i * 1.7) > 0.4 ? n : 0;
      c.fillStyle = 'rgba(42,29,23,0.22)';
      c.fillRect(x + Math.round(w * 0.18), foot - n * 2, Math.round(w * 0.64), n * 2);
      c.drawImage(s, x, foot - Math.round(h * (RH - 2) / RH) - bob, w, h);
    });
  };
  requestAnimationFrame(draw);
  return new Promise(resolve => {
    root.addEventListener('click', () => {
      if (root.classList.contains('out')) return;
      root.classList.add('out');
      setTimeout(() => { open = false; root.remove(); resolve(); }, 360);
    });
  });
}
