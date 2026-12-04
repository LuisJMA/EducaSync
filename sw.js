const CACHE_NAME = 'edusync-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './data/datos_iniciales.json',
  './css/variables.css',
  './css/landing.css',
  './css/login.css',
  './css/dashboard.css',
  './js/app.js',
  './js/modulos/asistencia.js',
  './js/modulos/notas.js',
  './js/modulos/reportes.js',
  './js/modulos/admin.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request).then(res => res || fetch(event.request))
  );
});