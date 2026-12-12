/// <reference lib="webworker" />
import { precacheAndRoute } from 'workbox-precaching'

declare const self: ServiceWorkerGlobalScope
precacheAndRoute(self.__WB_MANIFEST)
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  let data: { title?: string; body?: string } = {}
  try { data = event.data?.json() ?? {} } catch { /* empty payload */ }
  event.waitUntil(self.registration.showNotification(data.title ?? '仲間', {
    body: data.body ?? 'レモンサワーで',
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: 'lemon',
    renotify: true,
    vibrate: [300, 150, 300, 150, 600]
  } as NotificationOptions))
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
    if (all[0]) return all[0].focus()
    return self.clients.openWindow('./#/live')
  })())
})
