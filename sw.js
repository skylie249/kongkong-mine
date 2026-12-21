// 콩콩펫 보석 광산 service worker: 게임 파일을 미리 저장해 두고 인터넷 없이도 실행되게 합니다.
// 게임을 고친 뒤에는 VERSION을 올려야 새 버전이 받아집니다.
const VERSION = 'kongkong-mine-v2';
const FONTS = 'kongkong-mine-fonts';
const CORE = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // 글꼴(Google Fonts): 인터넷 될 때 한 번 받아 두면 그 뒤로는 인터넷 없이도 같은 글꼴
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONTS).then(c => c.match(req).then(hit => hit ||
      fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; })
        .catch(() => new Response('', {status: 504})))));
    return;
  }
  if (url.origin !== location.origin) return;
  // 게임 파일: 저장본을 바로 쓰고, 인터넷이 되면 뒤에서 새로 받아 둠
  e.respondWith(caches.open(VERSION).then(c => c.match(req, {ignoreSearch: true}).then(hit => {
    const net = fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => null);
    return hit || net.then(res => res || (req.mode === 'navigate' ? c.match('./index.html') : new Response('', {status: 504})));
  })));
});
