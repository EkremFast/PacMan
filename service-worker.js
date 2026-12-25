/*
 * The game that used to live here installed a service worker which kept
 * serving its own cached copy. This one replaces it: it deletes those caches,
 * unregisters itself and reloads open pages. Keep this file so that returning
 * visitors get the current game.
 */
self.addEventListener("install", function () {
    self.skipWaiting();
});

self.addEventListener("activate", function (event) {
    var scope = new URL(self.registration.scope).pathname;

    event.waitUntil((async function () {
        var names = await caches.keys();
        await Promise.all(names.filter(function (name) {
            return name.startsWith("pacman-static-" + scope + "-") ||
                name.startsWith("pacman-runtime-" + scope + "-");
        }).map(function (name) { return caches.delete(name); }));

        await self.registration.unregister();

        var pages = await self.clients.matchAll({"type": "window", "includeUncontrolled": true});
        pages.forEach(function (page) {
            if (new URL(page.url).pathname.startsWith(scope)) {
                page.navigate(page.url).catch(function () {});
            }
        });
    })());
});
