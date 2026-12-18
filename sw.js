// NGANI GAME service worker.
// It only installs and activates. It has no fetch handler, so every request
// goes straight to the network and nothing is served stale.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
