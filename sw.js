// 서비스 워커: 네트워크 우선 + 캐시 대체 (오프라인에서도 실행, 개발 중엔 항상 최신 파일)
const CACHE = 'raccoon-yard-v91';
const SHELL = [
  './',
  './assets/ui/circle-cream.png?v=d8438bb0bf',
  './assets/ui/circle-glow.png?v=d8438bb0bf',
  './assets/ui/circle-paper-b.png?v=d8438bb0bf',
  './assets/ui/circle-paper.png?v=d8438bb0bf',
  './assets/ui/circle-rose.png?v=d8438bb0bf',
  './assets/ui/circle-sage.png?v=d8438bb0bf',
  './assets/ui/circle-straw.png?v=d8438bb0bf',
  './assets/ui/frame-a.png?v=d8438bb0bf',
  './assets/ui/frame-b.png?v=d8438bb0bf',
  './assets/ui/paper.png?v=d8438bb0bf',
  './assets/ui/scribble-sage.png?v=d8438bb0bf',
  './assets/ui/slot-epic.png?v=d8438bb0bf',
  './assets/ui/slot-legend.png?v=d8438bb0bf',
  './assets/ui/slot-normal.png?v=d8438bb0bf',
  './assets/ui/slot-rare.png?v=d8438bb0bf',
  './assets/yard_bg.png?v=d8438bb0bf',
  './assets/yard_fg.png?v=d8438bb0bf',
  './css/crayon.css?v=d8438bb0bf',
  './css/fonts.css?v=d8438bb0bf',
  './css/style.css?v=d8438bb0bf',
  './icons/icon-180.png?v=d8438bb0bf',
  './icons/icon-192.png?v=d8438bb0bf',
  './icons/icon-512.png?v=d8438bb0bf',
  './index.html',
  './js/art.js?v=d8438bb0bf',
  './js/art_croissant.js?v=d8438bb0bf',
  './js/backnav.js?v=d8438bb0bf',
  './js/coach.js?v=d8438bb0bf',
  './js/config.js?v=d8438bb0bf',
  './js/data.js?v=d8438bb0bf',
  './js/fairyring.js?v=d8438bb0bf',
  './js/fishart.js?v=d8438bb0bf',
  './js/fishing.js?v=d8438bb0bf',
  './js/furniture.js?v=d8438bb0bf',
  './js/fxart.js?v=d8438bb0bf',
  './js/fxmotion.js?v=d8438bb0bf',
  './js/game.js?v=d8438bb0bf',
  './js/goldshop.js?v=d8438bb0bf',
  './js/legal.js?v=d8438bb0bf',
  './js/life.js?v=d8438bb0bf',
  './js/lifeui.js?v=d8438bb0bf',
  './js/main.js?v=d8438bb0bf',
  './js/nickname.js?v=d8438bb0bf',
  './js/odds.js?v=d8438bb0bf',
  './js/palette.js?v=d8438bb0bf',
  './js/pixel.js?v=d8438bb0bf',
  './js/pondart.js?v=d8438bb0bf',
  './js/racdeco.js?v=d8438bb0bf',
  './js/reveal.js?v=d8438bb0bf',
  './js/room.js?v=d8438bb0bf',
  './js/sprites.js?v=d8438bb0bf',
  './js/state.js?v=d8438bb0bf',
  './js/storage.js?v=d8438bb0bf',
  './js/terrain.js?v=d8438bb0bf',
  './js/ui.js?v=d8438bb0bf',
  './js/uikit.js?v=d8438bb0bf',
  './js/yard.js?v=d8438bb0bf',
  './manifest.webmanifest?v=d8438bb0bf',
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
