/* 콩콩 놀이터 서비스 워커
   - 앱 껍데기(HTML·JS·아이콘)는 설치할 때 미리 저장한다
   - 화면(HTML)은 네트워크 먼저: 새 버전이 있으면 받고, 오프라인이면 저장본을 쓴다
   - 인식 엔진과 모델(vendor/mediapipe/, models/)은 처음 쓸 때 저장해 두고 다음부터는 저장본을 쓴다(수 MB라 미리 받지 않음)
   - 글꼴 조각(fonts/)과 3D 그림(img/)도 처음 쓸 때 저장한다
   - 모든 경로는 이 파일 위치 기준 상대 경로라 GitHub Pages 하위 경로(/kongkong-playground/)에서도 그대로 동작한다
   - 카메라 영상은 네트워크를 거치지 않으므로 여기서 다루지 않는다 */
const VERSION = 'kk-2026-12-13-1';
const SHELL = `${VERSION}-shell`, MODELS = 'kk-models-v2', ASSETS = 'kk-assets-v1';
const PRECACHE = ['./', 'index.html', 'manifest.json', 'css/app.css', 'fonts/jua.css',
  'js/feedback.js', 'js/motion.js', 'js/poseActions.js', 'js/mascot.js', 'js/engine.js', 'js/vision.js', 'js/store.js', 'js/world.js', 'js/game.js', 'js/tales-data.js', 'js/reader.js', 'js/ui.js',
  'vendor/zzfx.micro.js', 'vendor/confetti.browser.js', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];
const url = p => new URL(p, self.registration.scope).href;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(PRECACHE.map(url))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  const keep = [SHELL, MODELS, ASSETS];
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('kk-') && !keep.includes(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function networkFirst(req) {
  const c = await caches.open(SHELL);
  try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }
  catch (e) { return (await c.match(req)) || (await c.match(url('index.html'))) || Response.error(); }
}
async function cacheFirst(req, name) {
  const c = await caches.open(name), hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req); if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res;
}
async function staleWhileRevalidate(req, name) {
  const c = await caches.open(name), hit = await c.match(req);
  const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url), scope = new URL(self.registration.scope);
  if (u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return;
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req)); return; }
  const rel = u.pathname.slice(scope.pathname.length);
  if (rel.startsWith('models/') || rel.startsWith('vendor/mediapipe/')) { e.respondWith(cacheFirst(req, MODELS)); return; }
  if (rel.startsWith('fonts/jua/') || rel.startsWith('img/')) { e.respondWith(cacheFirst(req, ASSETS)); return; }
  e.respondWith(staleWhileRevalidate(req, SHELL));
});
