// 서비스 워커: 네트워크 우선 + 캐시 대체 (오프라인에서도 실행, 개발 중엔 항상 최신 파일)
const CACHE = 'raccoon-yard-v94';
const SHELL = [
  './',
  './assets/ui/circle-cream.png?v=28451249e5',
  './assets/ui/circle-glow.png?v=28451249e5',
  './assets/ui/circle-paper-b.png?v=28451249e5',
  './assets/ui/circle-paper.png?v=28451249e5',
  './assets/ui/circle-rose.png?v=28451249e5',
  './assets/ui/circle-sage.png?v=28451249e5',
  './assets/ui/circle-straw.png?v=28451249e5',
  './assets/ui/frame-a.png?v=28451249e5',
  './assets/ui/frame-b.png?v=28451249e5',
  './assets/ui/paper.png?v=28451249e5',
  './assets/ui/scribble-sage.png?v=28451249e5',
  './assets/ui/slot-epic.png?v=28451249e5',
  './assets/ui/slot-legend.png?v=28451249e5',
  './assets/ui/slot-normal.png?v=28451249e5',
  './assets/ui/slot-rare.png?v=28451249e5',
  './assets/yard_bg.png?v=28451249e5',
  './assets/yard_fg.png?v=28451249e5',
  './css/crayon.css?v=28451249e5',
  './css/fonts.css?v=28451249e5',
  './css/style.css?v=28451249e5',
  './icons/icon-180.png?v=28451249e5',
  './icons/icon-192.png?v=28451249e5',
  './icons/icon-512.png?v=28451249e5',
  './index.html',
  './js/art.js?v=28451249e5',
  './js/art_croissant.js?v=28451249e5',
  './js/backnav.js?v=28451249e5',
  './js/coach.js?v=28451249e5',
  './js/config.js?v=28451249e5',
  './js/data.js?v=28451249e5',
  './js/fairyring.js?v=28451249e5',
  './js/fishart.js?v=28451249e5',
  './js/fishing.js?v=28451249e5',
  './js/furniture.js?v=28451249e5',
  './js/fxart.js?v=28451249e5',
  './js/fxmotion.js?v=28451249e5',
  './js/game.js?v=28451249e5',
  './js/goldshop.js?v=28451249e5',
  './js/legal.js?v=28451249e5',
  './js/life.js?v=28451249e5',
  './js/lifeui.js?v=28451249e5',
  './js/main.js?v=28451249e5',
  './js/nickname.js?v=28451249e5',
  './js/odds.js?v=28451249e5',
  './js/palette.js?v=28451249e5',
  './js/pixel.js?v=28451249e5',
  './js/pondart.js?v=28451249e5',
  './js/racdeco.js?v=28451249e5',
  './js/reveal.js?v=28451249e5',
  './js/room.js?v=28451249e5',
  './js/roomset.js?v=28451249e5',
  './js/sprites.js?v=28451249e5',
  './js/state.js?v=28451249e5',
  './js/storage.js?v=28451249e5',
  './js/terrain.js?v=28451249e5',
  './js/ui.js?v=28451249e5',
  './js/uikit.js?v=28451249e5',
  './js/yard.js?v=28451249e5',
  './manifest.webmanifest?v=28451249e5',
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
