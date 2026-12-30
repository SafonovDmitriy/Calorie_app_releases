const revision = '29b195fbfc8707420b075e242e5411dd4fd4fe0b2d40afbd635e67522e9973eb';
const files = {"assets/AssetManifest.bin":"10791c72232a3fd92d034fda70bc1cb683836bbc7d7569e01bb8e5baa47876cb","assets/AssetManifest.bin.json":"7074293d95be262c6a08bb767c4d03c3223a2cf73bac60e06c74dfb6a6063472","assets/FontManifest.json":"c5bc89fffa25a6106de80133db5eaa5a0a2d2ecba8d765349b67e5649736252f","assets/NOTICES":"ee9f48531358f72765bb589b3d8a8987f05949b7465e71ed9f06059c0edc9257","assets/fonts/MaterialIcons-Regular.otf":"09f09956a66c8878899a5139831afad96540755c8e26b9588c00ef8ac76fedef","assets/fonts/fallback/Roboto-Regular.ttf":"79e851404657dac2106b3d22ad256d47824a9a5765458edb72c9102a45816d95","assets/packages/cupertino_icons/assets/CupertinoIcons.ttf":"9d8d1c5ec8089b5396386bd145d98f128749144ed62bccd1d111464bdda59fd0","assets/packages/flutter_local_notifications_web/web/notifications_service_worker.js":"1c31d184e79fd1f27c109b0d8d4be33550eee2ee07e46a3d6cf337b2a5acbaf7","assets/shaders/ink_sparkle.frag":"2dca5ab93d4ec29e963f996f3916320ba60825e9537dfb149a68008c7a16b026","assets/shaders/stretch_effect.frag":"ab412f07a5b9b50b67a885b24dbe16929738ae28630407d6490c924caf0a3220","canvaskit/canvaskit.js":"4719b51c8e2a4e2371c3b35286db039efdf76dcf7459fb810bf5fccaa22ee36c","canvaskit/canvaskit.wasm":"f3c2ff164f324217ebe1d84900110e425c0195fc63f34e8b58de842a047e0c1c","canvaskit/chromium/canvaskit.js":"b836e30a284ba783ffc91cc6adbedaa54efe95d1816e42781bb7234a7f0d3160","canvaskit/chromium/canvaskit.wasm":"e269e717aad848981ed07db8573b4f7923ccd557d2e696f2944f541f4ff3df9f","canvaskit/webparagraph/canvaskit.js":"6a95972eb213d410941a4b092715cab960b2572e46ca9459af6ead7dd5cac073","canvaskit/webparagraph/canvaskit.wasm":"01f0337c620a2afe20b92578ab5ec8db8e5bb6eccdef751d30bac9d1d683988e","favicon.png":"8045ba068fd7ec0833017c691b4c3d43d3af05237eb4194b734279edeaca1c67","flutter_bootstrap.js":"d32cab70057a7747ac142726da09315c5c6467e0a741b532b1207e9e2a06fb05","icons/Icon-192.png":"22382a7d5294ba23134f80c22e7dee6a499b91c183b0c2fa9dc2d4a4aece33e4","icons/Icon-512.png":"bcd729c7c6a8547b30e39dc5388876abf8fb49300e83145a8bad582ac7720b30","icons/Icon-maskable-192.png":"22382a7d5294ba23134f80c22e7dee6a499b91c183b0c2fa9dc2d4a4aece33e4","icons/Icon-maskable-512.png":"bcd729c7c6a8547b30e39dc5388876abf8fb49300e83145a8bad582ac7720b30","icons/apple-touch-icon.png":"a4778dee5accf02bcdfa0a97b7528c828804aeb795d8c91c4d441e22e42023a1","index.html":"46c1ef2d2f67be6f21b96cc963e5e9efe36d7f438869fcdf8dd80a86a5568942","main.dart.js":"fec9d2049ff2d1c6f20505beb7c9b6323296abace23a9fa5fc6bf0d584821841","manifest.json":"5cf8dd067ff668f2661ec1ec8275fb414b5b5b458a7b77cf9f2c8f611cbf2a32","pwa.js":"18f3d7a1668e4f225565a7b9c080f89eaee04f342131022b2ecdb52ddb911642","sqflite_sw.js":"11ccb2bc2b08251140bcb71a801af5bc45cf608491c5dafeb2055ccccd8e6e74","sqlite3.wasm":"e7451780e78c56ff864fe9317a0fbcd6aeb2e8de3beba7f5efd963202f7ec3d9","version.json":"fa3a0f81f198a5824e5f9920a1f154379a293ac871e769005fc09d0e67227d18"};
// revision and files are generated from this build. Never cache user requests.
const prefix = `calorie-app:${self.registration.scope}:`;
const cacheName = prefix + revision;
const url = path => new URL(path, self.registration.scope).href;
const resources = new Set(Object.keys(files).map(url));

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  // Bound peak memory on mobile. A partial deployment must never replace
  // the working version, even if the host returns a cached HTTP 200.
  const pending = Object.keys(files);
  async function download() {
    while (pending.length) {
      const path = pending.shift();
      const response = await fetch(url(path), {cache: 'no-store'});
      if (!response.ok) throw Error(path);
      const bytes = await response.clone().arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      const hex = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, '0')).join('');
      if (hex !== files[path]) throw Error(`Incomplete deployment: ${path}`);
      await cache.put(url(path), response);
    }
  }
  const results = await Promise.allSettled([download(), download(), download()]);
  if (results.some(result => result.status === 'rejected')) {
    await caches.delete(cacheName);
    throw Error('Offline installation failed');
  }
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  await self.clients.claim();
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
  }
})()));

self.addEventListener('message', event => {
  if (event.data !== 'apply') return;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    if (windows.some(w => w.url.startsWith(self.registration.scope) && w.id !== event.source.id)) {
      event.source.postMessage('other-tabs');
      return;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const target = new URL(request.url);
  const scope = new URL(self.registration.scope);
  if (target.origin !== scope.origin || !target.pathname.startsWith(scope.pathname)) return;
  const relative = target.pathname.slice(scope.pathname.length);
  const key = url(relative || 'index.html');
  if (!resources.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(key) || fetch(request);
  })());
});
