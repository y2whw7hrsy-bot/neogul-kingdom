// 서비스 워커: 네트워크 우선 + 캐시 대체 (오프라인에서도 실행, 개발 중엔 항상 최신 파일)
const CACHE = 'raccoon-yard-v98';
const SHELL = [
  './',
  './assets/title.jpg',
  './assets/ui/circle-cream.png?v=ea43cb644b',
  './assets/ui/circle-glow.png?v=ea43cb644b',
  './assets/ui/circle-paper-b.png?v=ea43cb644b',
  './assets/ui/circle-paper.png?v=ea43cb644b',
  './assets/ui/circle-rose.png?v=ea43cb644b',
  './assets/ui/circle-sage.png?v=ea43cb644b',
  './assets/ui/circle-straw.png?v=ea43cb644b',
  './assets/ui/frame-a.png?v=ea43cb644b',
  './assets/ui/frame-b.png?v=ea43cb644b',
  './assets/ui/paper.png?v=ea43cb644b',
  './assets/ui/scribble-sage.png?v=ea43cb644b',
  './assets/ui/slot-epic.png?v=ea43cb644b',
  './assets/ui/slot-legend.png?v=ea43cb644b',
  './assets/ui/slot-normal.png?v=ea43cb644b',
  './assets/ui/slot-rare.png?v=ea43cb644b',
  './assets/yard_bg.png?v=ea43cb644b',
  './assets/yard_fg.png?v=ea43cb644b',
  './css/crayon.css?v=ea43cb644b',
  './css/fonts.css?v=ea43cb644b',
  './css/style.css?v=ea43cb644b',
  './icons/icon-180.png?v=ea43cb644b',
  './icons/icon-192.png?v=ea43cb644b',
  './icons/icon-512.png?v=ea43cb644b',
  './index.html',
  './js/art.js?v=ea43cb644b',
  './js/art_croissant.js?v=ea43cb644b',
  './js/backnav.js?v=ea43cb644b',
  './js/coach.js?v=ea43cb644b',
  './js/config.js?v=ea43cb644b',
  './js/data.js?v=ea43cb644b',
  './js/fairyring.js?v=ea43cb644b',
  './js/fishart.js?v=ea43cb644b',
  './js/fishing.js?v=ea43cb644b',
  './js/furniture.js?v=ea43cb644b',
  './js/fxart.js?v=ea43cb644b',
  './js/fxmotion.js?v=ea43cb644b',
  './js/game.js?v=ea43cb644b',
  './js/goldshop.js?v=ea43cb644b',
  './js/legal.js?v=ea43cb644b',
  './js/life.js?v=ea43cb644b',
  './js/lifeui.js?v=ea43cb644b',
  './js/main.js?v=ea43cb644b',
  './js/nickname.js?v=ea43cb644b',
  './js/odds.js?v=ea43cb644b',
  './js/palette.js?v=ea43cb644b',
  './js/pixel.js?v=ea43cb644b',
  './js/pondart.js?v=ea43cb644b',
  './js/racdeco.js?v=ea43cb644b',
  './js/reveal.js?v=ea43cb644b',
  './js/room.js?v=ea43cb644b',
  './js/roomset.js?v=ea43cb644b',
  './js/sprites.js?v=ea43cb644b',
  './js/state.js?v=ea43cb644b',
  './js/storage.js?v=ea43cb644b',
  './js/terrain.js?v=ea43cb644b',
  './js/title.js?v=ea43cb644b',
  './js/ui.js?v=ea43cb644b',
  './js/uikit.js?v=ea43cb644b',
  './js/yard.js?v=ea43cb644b',
  './manifest.webmanifest?v=ea43cb644b',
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
