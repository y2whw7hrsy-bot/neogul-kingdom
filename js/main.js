import { createStorage } from './storage.js?v=8660a1c135';
import { Game } from './game.js?v=8660a1c135';
import { YardScene } from './yard.js?v=8660a1c135';
import { UI } from './ui.js?v=8660a1c135';
import { itemURL, itemTileURL } from './sprites.js?v=8660a1c135';
import { initBackNav } from './backnav.js?v=8660a1c135';
import { showTitle } from './title.js?v=8660a1c135';

const game = new Game(createStorage());
await game.load();

const scene = new YardScene(document.getElementById('yard'), game);
const ui = new UI(game, scene);
game.attach(scene, ui);
scene.resize();
scene.syncResidents(game.residents());
ui.titleDone = showTitle(); // 튜토리얼은 타이틀 화면을 닫은 뒤에
ui.init();
initBackNav(ui);
prewarm(game.season().def.boxes.flatMap(b => b.items));

// 아이템 그림은 한가할 때 조금씩 미리 만들어 둬요 (뽑기·상점·가방을 처음 열 때 멈칫하지 않게)
function prewarm(items) {
  const jobs = items.flatMap(it => [() => itemTileURL(it), () => itemTileURL(it, true), () => itemURL(it, 2)]);
  const step = () => { const job = jobs.shift(); if (!job) return; job(); setTimeout(step, 24); };
  setTimeout(step, 600);
}

// 아이폰에서 누르는 순간 버튼이 바로 눌려 보이게
document.addEventListener('touchstart', () => {}, { passive: true });
// 화면 장식 그림은 처음에 한 번에 받아 둬요 (누를 때 늦게 나타나지 않게)
for (const n of ['frame-a', 'frame-b', 'paper', 'slot-normal', 'slot-rare', 'slot-epic', 'slot-legend', 'scribble-sage', ...['paper', 'paper-b', 'cream', 'sage', 'straw', 'rose', 'glow'].map(c => `circle-${c}`)]) new Image().src = `assets/ui/${n}.png?v=8660a1c135`;

let drawnAt = 0, drawnW = 0;
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!game.state) return; // 초기화(reset) 직후 새로고침 대기 중
  scene.update(dt);
  // 휴대폰이 버벅이지 않게: 마당은 초당 30번만 그리고, 창에 가려진 동안에는 쉬어요
  const resized = scene.canvas.width !== drawnW;
  if (ui.tab === 'yard' && (resized || (now - drawnAt > 30 && !document.querySelector('.modal.show, .overlay.show')))) {
    scene.render();
    drawnAt = now;
    drawnW = scene.canvas.width;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// 자동 저장
setInterval(() => game.save(), 5000);
document.addEventListener('visibilitychange', () => { if (document.hidden) game.save(); });
window.addEventListener('pagehide', () => game.save());

// 서비스 워커 (https 또는 localhost에서만 동작)
if (!window.Capacitor && 'serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
  navigator.serviceWorker.register('./sw.js?v=8660a1c135').catch(() => {});
}
