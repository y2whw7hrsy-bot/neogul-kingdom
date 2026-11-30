// 서비스 워커: 네트워크 우선 + 캐시 대체 (오프라인에서도 실행, 개발 중엔 항상 최신 파일)
const CACHE = 'raccoon-yard-v96';
const SHELL = [
  './',
  './assets/title.jpg',
  './assets/ui/circle-cream.png?v=8660a1c135',
  './assets/ui/circle-glow.png?v=8660a1c135',
  './assets/ui/circle-paper-b.png?v=8660a1c135',
  './assets/ui/circle-paper.png?v=8660a1c135',
  './assets/ui/circle-rose.png?v=8660a1c135',
  './assets/ui/circle-sage.png?v=8660a1c135',
  './assets/ui/circle-straw.png?v=8660a1c135',
  './assets/ui/frame-a.png?v=8660a1c135',
  './assets/ui/frame-b.png?v=8660a1c135',
  './assets/ui/paper.png?v=8660a1c135',
  './assets/ui/scribble-sage.png?v=8660a1c135',
  './assets/ui/slot-epic.png?v=8660a1c135',
  './assets/ui/slot-legend.png?v=8660a1c135',
  './assets/ui/slot-normal.png?v=8660a1c135',
  './assets/ui/slot-rare.png?v=8660a1c135',
  './assets/yard_bg.png?v=8660a1c135',
  './assets/yard_fg.png?v=8660a1c135',
  './css/crayon.css?v=8660a1c135',
  './css/fonts.css?v=8660a1c135',
  './css/style.css?v=8660a1c135',
  './icons/icon-180.png?v=8660a1c135',
  './icons/icon-192.png?v=8660a1c135',
  './icons/icon-512.png?v=8660a1c135',
  './index.html',
  './js/art.js?v=8660a1c135',
  './js/art_croissant.js?v=8660a1c135',
  './js/backnav.js?v=8660a1c135',
  './js/coach.js?v=8660a1c135',
  './js/config.js?v=8660a1c135',
  './js/data.js?v=8660a1c135',
  './js/fairyring.js?v=8660a1c135',
  './js/fishart.js?v=8660a1c135',
  './js/fishing.js?v=8660a1c135',
  './js/furniture.js?v=8660a1c135',
  './js/fxart.js?v=8660a1c135',
  './js/fxmotion.js?v=8660a1c135',
  './js/game.js?v=8660a1c135',
  './js/goldshop.js?v=8660a1c135',
  './js/legal.js?v=8660a1c135',
  './js/life.js?v=8660a1c135',
  './js/lifeui.js?v=8660a1c135',
  './js/main.js?v=8660a1c135',
  './js/nickname.js?v=8660a1c135',
  './js/odds.js?v=8660a1c135',
  './js/palette.js?v=8660a1c135',
  './js/pixel.js?v=8660a1c135',
  './js/pondart.js?v=8660a1c135',
  './js/racdeco.js?v=8660a1c135',
  './js/reveal.js?v=8660a1c135',
  './js/room.js?v=8660a1c135',
  './js/roomset.js?v=8660a1c135',
  './js/sprites.js?v=8660a1c135',
  './js/state.js?v=8660a1c135',
  './js/storage.js?v=8660a1c135',
  './js/terrain.js?v=8660a1c135',
  './js/title.js?v=8660a1c135',
  './js/ui.js?v=8660a1c135',
  './js/uikit.js?v=8660a1c135',
  './js/yard.js?v=8660a1c135',
  './manifest.webmanifest?v=8660a1c135',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // 브라우저에 남은 예전 파일을 쓰지 않도록 서버에 새 파일이 있는지 확인
  const req = e.request.mode === 'navigate' ? e.request : new Request(e.request, { cache: 'no-cache' });
  e.respondWith(
    fetch(req)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
