// 서비스 워커: 네트워크 우선 + 캐시 대체 (오프라인에서도 실행, 개발 중엔 항상 최신 파일)
const CACHE = 'raccoon-yard-v88';
const SHELL = [
  './',
  './assets/ui/circle-cream.png?v=3c6e3f75f5',
  './assets/ui/circle-glow.png?v=3c6e3f75f5',
  './assets/ui/circle-paper-b.png?v=3c6e3f75f5',
  './assets/ui/circle-paper.png?v=3c6e3f75f5',
  './assets/ui/circle-rose.png?v=3c6e3f75f5',
  './assets/ui/circle-sage.png?v=3c6e3f75f5',
  './assets/ui/circle-straw.png?v=3c6e3f75f5',
  './assets/ui/frame-a.png?v=3c6e3f75f5',
  './assets/ui/frame-b.png?v=3c6e3f75f5',
  './assets/ui/paper.png?v=3c6e3f75f5',
  './assets/ui/scribble-sage.png?v=3c6e3f75f5',
  './assets/ui/slot-epic.png?v=3c6e3f75f5',
  './assets/ui/slot-legend.png?v=3c6e3f75f5',
  './assets/ui/slot-normal.png?v=3c6e3f75f5',
  './assets/ui/slot-rare.png?v=3c6e3f75f5',
  './assets/yard_bg.png?v=3c6e3f75f5',
  './assets/yard_fg.png?v=3c6e3f75f5',
  './css/crayon.css?v=3c6e3f75f5',
  './css/fonts.css?v=3c6e3f75f5',
  './css/style.css?v=3c6e3f75f5',
  './icons/icon-180.png?v=3c6e3f75f5',
  './icons/icon-192.png?v=3c6e3f75f5',
  './icons/icon-512.png?v=3c6e3f75f5',
  './index.html',
  './js/art.js?v=3c6e3f75f5',
  './js/art_croissant.js?v=3c6e3f75f5',
  './js/backnav.js?v=3c6e3f75f5',
  './js/coach.js?v=3c6e3f75f5',
  './js/config.js?v=3c6e3f75f5',
  './js/data.js?v=3c6e3f75f5',
  './js/fairyring.js?v=3c6e3f75f5',
  './js/fishart.js?v=3c6e3f75f5',
  './js/fishing.js?v=3c6e3f75f5',
  './js/furniture.js?v=3c6e3f75f5',
  './js/fxart.js?v=3c6e3f75f5',
  './js/fxmotion.js?v=3c6e3f75f5',
  './js/game.js?v=3c6e3f75f5',
  './js/goldshop.js?v=3c6e3f75f5',
  './js/legal.js?v=3c6e3f75f5',
  './js/life.js?v=3c6e3f75f5',
  './js/lifeui.js?v=3c6e3f75f5',
  './js/main.js?v=3c6e3f75f5',
  './js/nickname.js?v=3c6e3f75f5',
  './js/odds.js?v=3c6e3f75f5',
  './js/palette.js?v=3c6e3f75f5',
  './js/pixel.js?v=3c6e3f75f5',
  './js/racdeco.js?v=3c6e3f75f5',
  './js/reveal.js?v=3c6e3f75f5',
  './js/room.js?v=3c6e3f75f5',
  './js/sprites.js?v=3c6e3f75f5',
  './js/state.js?v=3c6e3f75f5',
  './js/storage.js?v=3c6e3f75f5',
  './js/terrain.js?v=3c6e3f75f5',
  './js/ui.js?v=3c6e3f75f5',
  './js/uikit.js?v=3c6e3f75f5',
  './js/yard.js?v=3c6e3f75f5',
  './manifest.webmanifest?v=3c6e3f75f5',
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
