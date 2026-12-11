/* Plant Physiology: self-updating service worker.

   No version number to bump. The app opens instantly from the cache, then the
   page sends "check": every shell file is re-fetched, the cache is refreshed,
   and if index.html came back different every open window is sent "updated"
   so it can show its "new version" toast.

   The whole app (text in three languages, pictures and logic) is inside
   index.html, so caching the files below is enough to work fully offline.
   The two web fonts are the app's own copies in fonts/, cached with the rest. */
"use strict";

var CACHE_PREFIX = "crop-physiology-";        /* unique to THIS app — see activate */
var CACHE = "crop-physiology-shell";          /* fixed name; never changes between deploys */
var INDEX = "./index.html";
var SCOPE = new URL("./", self.location.href).pathname;   /* e.g. /PlantPhysiology/ */

var SHELL = [
  INDEX,
  "./manifest.webmanifest",
  "./icons/plant-physiology-icon-192.png",
  "./icons/plant-physiology-icon-512.png",
  "./icons/plant-physiology-icon-maskable-512.png",
  "./icons/plant-physiology-apple-touch-icon.png",
  "./icons/plant-physiology-favicon-64.png",
  "./fonts/fredoka-latin.woff2",
  "./fonts/source-sans-3-latin.woff2"
];

function sameBytes(a, b){
  if (a.byteLength !== b.byteLength) return false;
  var x = new Uint8Array(a), y = new Uint8Array(b);
  for (var i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
  return true;
}

/* Fetch one file past the HTTP cache and store it. Resolves true only when a
   copy was already cached and the new one differs. Errors and non-200
   responses leave the cache alone, so a 404/503 can never replace the app. */
function refresh(url){
  return fetch(url, { cache: "no-cache" }).then(function(res){
    if (!res || !res.ok) return false;
    return caches.open(CACHE).then(function(c){
      return c.match(url).then(function(old){
        return Promise.all([
          old ? old.arrayBuffer() : null,
          res.clone().arrayBuffer()
        ]).then(function(b){
          var changed = !!b[0] && !sameBytes(b[0], b[1]);
          return c.put(url, res).then(function(){ return changed; });
        });
      });
    });
  }).catch(function(){ return false; });
}

function refreshShell(){
  return Promise.all(SHELL.map(refresh)).then(function(changed){
    return changed[SHELL.indexOf(INDEX)];
  });
}

/* A new worker can find a changed index.html while installing (when sw.js itself
   changed). That fact must outlive the install step, or the page's later "check"
   sees nothing new and never offers a reload. It is kept as a marker entry in the
   cache, announced once the worker is active, then removed. */
var PENDING = "./__update-pending";
function markPending(){ return caches.open(CACHE).then(function(c){ return c.put(PENDING, new Response("1")); }); }
function takePending(){
  return caches.open(CACHE).then(function(c){
    return c.match(PENDING).then(function(hit){ return hit ? c.delete(PENDING).then(function(){ return true; }) : false; });
  });
}
function tellWindows(){
  return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(list){
    list.forEach(function(c){ c.postMessage("updated"); });
  });
}

/* install: precache, then take over at once. Safe because the cache name is
   stable — a new worker never strands an open page on a deleted cache. */
self.addEventListener("install", function(e){
  e.waitUntil(refreshShell().then(function(changed){
    return changed ? markPending() : null;
  }).then(function(){ return self.skipWaiting(); }));
});

/* activate: delete only THIS app's other caches (e.g. old versioned ones).
   Cache Storage is shared by the whole origin — on <user>.github.io that is
   every project page — so never delete caches without our prefix. */
self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        return (k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE) ? caches.delete(k) : null;
      }));
    }).then(function(){ return self.clients.claim(); })
      .then(takePending).then(function(pending){ return pending ? tellWindows() : null; })
  );
});

/* fetch:
   - the app's own address → the cached app, instantly; network only if nothing is cached
   - other pages in this folder → network first, this app's cache when offline
   - files in this folder → this app's cache first, then network, and cache what comes back
   - anything outside this folder (other apps on the same github.io address) or
     on another site → left alone; only this app's own cache is ever read
   Freshness is handled by the "check" message, not here. */
function fromCache(req){
  return caches.open(CACHE).then(function(c){ return c.match(req); });
}

/* A new worker can find a changed index.html while installing (when sw.js itself
   changed). That fact must outlive the install step, or the page's later "check"
   sees nothing new and never offers a reload. It is kept as a marker entry in the
   cache, announced once the worker is active, then removed. */
var PENDING = "./__update-pending";
function markPending(){ return caches.open(CACHE).then(function(c){ return c.put(PENDING, new Response("1")); }); }
function takePending(){
  return caches.open(CACHE).then(function(c){
    return c.match(PENDING).then(function(hit){ return hit ? c.delete(PENDING).then(function(){ return true; }) : false; });
  });
}
function tellWindows(){
  return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(list){
    list.forEach(function(c){ c.postMessage("updated"); });
  });
}

/* install: precache, then take over at once. Safe because the cache name is
   stable — a new worker never strands an open page on a deleted cache. */
self.addEventListener("install", function(e){
  e.waitUntil(refreshShell().then(function(changed){
    return changed ? markPending() : null;
  }).then(function(){
    // The app must be in the cache before this worker may take over: if index.html
    // could not be fetched (first visit cut off), fail the install so the browser
    // tries again on the next visit. An update that fails keeps the copy already cached.
    return fromCache(INDEX).then(function(hit){ if (!hit) throw new Error("app not cached"); });
  }).then(function(){ return self.skipWaiting(); }));
});

/* activate: delete only THIS app's other caches (e.g. old versioned ones).
   Cache Storage is shared by the whole origin — on <user>.github.io that is
   every project page — so never delete caches without our prefix. */
self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        return (k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE) ? caches.delete(k) : null;
      }));
    }).then(function(){ return self.clients.claim(); })
      .then(takePending).then(function(pending){ return pending ? tellWindows() : null; })
  );
});

/* fetch:
   - the app's own address → the cached app, instantly; network only if nothing is cached
   - other pages in this folder → network first, this app's cache when offline
   - files in this folder → this app's cache first, then network, and cache what comes back
   - anything outside this folder (other apps on the same github.io address) or
     on another site → left alone; only this app's own cache is ever read
   Freshness is handled by the "check" message, not here. */
self.addEventListener("fetch", function(e){
  var req = e.request;
  if (req.method !== "GET") return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  // Every app on this github.io address shares the origin. Anything outside this
  // app's own folder (another app's page, icon or manifest) is left alone: never
  // answered from, or stored in, this app's cache.
  if (url.pathname.indexOf(SCOPE) !== 0) return;

  // Only the app's own address (the folder or index.html; the part after # never
  // reaches here) is answered with the cached app. Any other page in the folder
  // goes to the network, with the cache as an offline fallback.
  // Chrome checks offline support by asking for the start address without it being a page
  // visit, so the app's own address is answered with the cached app for any kind of request.
  var isApp = url.pathname === SCOPE || url.pathname === SCOPE + "index.html";
  if (req.mode === "navigate" && !isApp){
    e.respondWith(fetch(req).catch(function(){ return fromCache(req).then(function(hit){ return hit || Response.error(); }); }));
    return;
  }
  if (isApp){
    e.respondWith(
      fromCache(INDEX).then(function(hit){
        if (hit) return hit;
        return fetch(req).then(function(res){
          if (res.ok){
            var copy = res.clone();
            caches.open(CACHE).then(function(c){ c.put(INDEX, copy); });
          }
          return res;
        });
      }).catch(function(){ return Response.error(); })
    );
    return;
  }

  e.respondWith(
    fromCache(req).then(function(hit){
      if (hit) return hit;
      return fetch(req).then(function(res){
        if (res && res.status === 200 && res.type === "basic"){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(req, copy); });
        }
        return res;
      });
    }).catch(function(){ return Response.error(); })
  );
});

/* "check" from a page: refresh the shell and, if index.html changed, tell
   every open window so each can offer a reload. */
self.addEventListener("message", function(e){
  if (e.data !== "check") return;
  e.waitUntil(
    Promise.all([refreshShell(), takePending()]).then(function(r){
      if (r[0] || r[1]) return tellWindows();
    })
  );
});
