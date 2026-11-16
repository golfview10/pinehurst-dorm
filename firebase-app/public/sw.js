// Service Worker สำหรับให้ติดตั้งเป็นแอปบนมือถือได้ (PWA)
// ใช้ Network-first: โหลดจากเซิร์ฟเวอร์เสมอ เพื่อให้ได้เวอร์ชันล่าสุด
// เก็บเฉพาะหน้า index.html ไว้เป็นสำรองเมื่อออฟไลน์
const CACHE_NAME = 'pinehurst-shell-v1';
const OFFLINE_URL = '/index.html';

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.add(new Request(OFFLINE_URL, { cache: 'reload' })))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    // จัดการเฉพาะการเปิดหน้าเว็บ (navigation) เท่านั้น — ไม่ยุ่งกับ Firestore / API / ไฟล์อื่น
    if (event.request.mode !== 'navigate') return;

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                const copy = response.clone();
                caches.open(CACHE_NAME).then((cache) => cache.put(OFFLINE_URL, copy));
                return response;
            })
            .catch(() => caches.match(OFFLINE_URL))
    );
});
