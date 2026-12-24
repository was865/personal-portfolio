// 以前は next-pwa の Service Worker が public/ 以下をすべて（約 59MB）先読みしていた。
// もう使っていないが、過去の訪問者のブラウザには残っている。このファイルを
// 消すと古いものが居座るので、自分自身と溜めたキャッシュを片付けるために置いておく。
self.addEventListener("install", () => self.skipWaiting())
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) await caches.delete(key)
      await self.registration.unregister()
    })(),
  )
})
