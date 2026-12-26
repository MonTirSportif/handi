/* MonTirSportif – site Handi : fonctionnement hors connexion (application installable).
   À chaque modification importante du site, augmenter VERSION pour que les téléphones récupèrent la nouvelle version. */
var VERSION = 'mts-handi-2026-12-24-mlaic-reglements-sans-activite-p3';
var PRECACHE = [
  "./",
  "img/icones.svg",
  "a-propos.html",
  "accueillir-et-encadrer.html",
  "encadrer-en-competition.html",
  "fiche-premier-accueil.html",
  "accessibilite-du-stand.html",
  "quiz-encadrant.html",
  "preparation-mentale.html",
  "glossaire.html",
  "facile-a-lire.html",
  "annonce.html",
  "c-est-nouveau.html",
  "epreuves.html",
  "epreuves/p1-pistolet-10m-sh1-hommes.html",
  "epreuves/p2-pistolet-10m-sh1-femmes.html",
  "epreuves/p3-pistolet-25m-sh1.html",
  "epreuves/p4-pistolet-50m-sh1.html",
  "epreuves/f6-pistolet-10m-clf.html",
  "epreuves/f7-carabine-10m-couche-clf.html",
  "epreuves/f10-pistolet-25m-standard-sh1.html",
  "epreuves/f12-carabine-50m-3x40-sh2.html",
  "epreuves/f13-carabine-50m-couche-clf.html",
  "epreuves/r1-carabine-10m-debout-sh1-hommes.html",
  "epreuves/r2-carabine-10m-debout-sh1-femmes.html",
  "epreuves/r3-carabine-10m-couche-sh1.html",
  "epreuves/r4-carabine-10m-debout-sh2.html",
  "epreuves/r5-carabine-10m-couche-sh2.html",
  "epreuves/r6-carabine-50m-couche-sh1.html",
  "epreuves/r7-carabine-50m-3x40-sh1-hommes.html",
  "epreuves/r8-carabine-50m-3x40-sh1-femmes.html",
  "epreuves/r9-carabine-50m-couche-sh2.html",
  "index.html",
  "navigation.html",
  "plan-du-site.html",
  "questions-frequentes.html",
  "offline.html",
  "css/site.css?v=20261213stab2",
  "fonts/barlow-condensed-latin-600-normal.woff2",
  "fonts/barlow-condensed-latin-700-normal.woff2",
  "fonts/inter-latin-400-normal.woff2",
  "fonts/inter-latin-500-normal.woff2",
  "fonts/inter-latin-600-normal.woff2",
  "img/app/apple-touch-icon-v2.png",
  "img/app/icone-192-v2.png",
  "img/app/icone-512-v2.png",
  "img/logo.webp",
  "img/picto-handy.webp",
  "js/listen.js",
  "js/nav.js?v=20261224mlaic",
  "js/search.js?v=20261202q14",
  "js/share.js?v=20261201bq14",
  "manifest.webmanifest"
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(PRECACHE.map(function (u) {
      return c.add(new Request(u, { cache: 'reload' })).catch(function () {});
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('mts-handi-') === 0 && k !== VERSION; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

function fromCache(req) {
  return caches.match(req).then(function (r) { return r || caches.match(req, { ignoreSearch: true }); });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return; /* Google, YouTube… : jamais interceptés */

  /* Pages : réseau d'abord (pour avoir la dernière version), sinon la copie enregistrée */
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () {
      return fromCache(req).then(function (r) { return r || caches.match('offline.html'); });
    }));
    return;
  }

  /* Fichiers (CSS, JS, images, polices) : la copie enregistrée tout de suite, mise à jour en arrière-plan */
  if (/\.(pdf|mp4)$/i.test(url.pathname)) return; /* gros documents : pas enregistrés */
  /* Une adresse exacte déjà enregistrée sert tout de suite. Une nouvelle adresse (ex. site.css?v=nouvelle)
     passe par le réseau : changer le ?v= d'un fichier le met donc à jour immédiatement. */
  e.respondWith(caches.match(req).then(function (cached) {
    var net = fetch(req).then(function (res) {
      if (res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); }
      return res;
    });
    if (cached) { net.catch(function () {}); return cached; }
    return net.catch(function () { return caches.match(req, { ignoreSearch: true }); });
  }));
});
