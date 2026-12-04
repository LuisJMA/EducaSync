const CACHE_NAME = 'edusync-v1';
const ASSETS = [
  './',
  './index.html',
  './css/variables.css',
  './css/landing.css',
  './css/login.css',
  './css/dashboard.css',
  './js/app.js',
  './js/modulos/asistencia.js',
  './js/modulos/notas.js',
  './js/modulos/reportes.js'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS)));
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});