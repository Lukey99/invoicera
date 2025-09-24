// Service Worker pour la mise en cache
const CACHE_NAME = 'invoicera-v1';
const STATIC_CACHE = 'invoicera-static-v1';
const DYNAMIC_CACHE = 'invoicera-dynamic-v1';

// Ressources à mettre en cache statiquement
const STATIC_ASSETS = [
  '/',
  '/dashboard',
  '/stripe/invoices',
  '/deliveries',
  '/clients',
  '/catalog',
  '/settings',
  '/login',
  '/manifest.json',
];

// Installer le Service Worker
self.addEventListener('install', event => {
  console.log('Service Worker installing...');

  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then(cache => {
        console.log('Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('Service Worker installed');
        return self.skipWaiting();
      })
  );
});

// Activer le Service Worker
self.addEventListener('activate', event => {
  console.log('Service Worker activating...');

  event.waitUntil(
    caches
      .keys()
      .then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
              console.log('Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker activated');
        return self.clients.claim();
      })
  );
});

// Intercepter les requêtes
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Ignorer les requêtes non-HTTP
  if (!request.url.startsWith('http')) {
    return;
  }

  // Stratégie de cache pour les API
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      caches.open(DYNAMIC_CACHE).then(cache => {
        return cache.match(request).then(cachedResponse => {
          if (cachedResponse) {
            // Retourner la version en cache et mettre à jour en arrière-plan
            fetch(request)
              .then(response => {
                if (response.ok) {
                  cache.put(request, response.clone());
                }
              })
              .catch(() => {
                // Ignorer les erreurs de mise à jour
              });

            return cachedResponse;
          }

          // Pas de cache, faire la requête
          return fetch(request)
            .then(response => {
              if (response.ok) {
                cache.put(request, response.clone());
              }
              return response;
            })
            .catch(() => {
              // Retourner une réponse d'erreur en mode hors ligne
              return new Response(JSON.stringify({ error: 'Offline - No cached data available' }), {
                status: 503,
                statusText: 'Service Unavailable',
                headers: { 'Content-Type': 'application/json' },
              });
            });
        });
      })
    );
    return;
  }

  // Stratégie de cache pour les pages
  event.respondWith(
    caches.match(request).then(cachedResponse => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request)
        .then(response => {
          // Ne pas mettre en cache les réponses d'erreur
          if (!response.ok) {
            return response;
          }

          // Mettre en cache les pages statiques
          if (request.method === 'GET' && response.status === 200) {
            const responseClone = response.clone();
            caches.open(STATIC_CACHE).then(cache => {
              cache.put(request, responseClone);
            });
          }

          return response;
        })
        .catch(() => {
          // Mode hors ligne - retourner une page d'erreur
          if (request.destination === 'document') {
            return caches.match('/offline.html');
          }
        });
    })
  );
});

// Gérer les messages du client
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
