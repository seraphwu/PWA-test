const CACHE_NAME = 'pwa-notification-cache-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json'
];

// 安裝 Service Worker 並快取基本靜態檔案，實現離線支援
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Service Worker] 快取靜態資源');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// 啟用 Service Worker 並清理舊快取
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keyList) => {
      return Promise.all(keyList.map((key) => {
        if (key !== CACHE_NAME) {
          console.log('[Service Worker] 移除舊快取', key);
          return caches.delete(key);
        }
      }));
    }).then(() => self.clients.claim())
  );
});

// 攔截網路請求，實作離線支援 (Cache First 策略)
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      // 找到快取就回傳快取，否則發送網路請求
      return response || fetch(event.request);
    })
  );
});

// 監聽伺服器發送的推播事件 (Push Notification)
self.addEventListener('push', (event) => {
  console.log('[Service Worker] 收到推播通知');
  let data = { title: '預設標題', body: '預設推播內容' };

  if (event.data) {
    // 假設推播內容為 JSON 格式
    try {
      data = event.data.json();
    } catch(e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: './icon-192.png',
    badge: './icon-192.png',
    vibrate: [200, 100, 200], // 震動模式：震動200ms，暫停100ms，震動200ms
    data: {
      url: data.url || './'
    }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// 監聽通知被點擊的事件 (notificationclick)
self.addEventListener('notificationclick', (event) => {
  console.log('[Service Worker] 通知被點擊');
  
  // 關閉被點擊的通知
  event.notification.close();

  // 取得通知中夾帶的網址資料，如果沒有則回到根目錄
  const targetUrl = event.notification.data.url || './';

  // 檢查是否已經有開啟該網頁的視窗，有的話就 focus 過去，沒有就開啟新視窗
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // 嘗試找尋已經開啟且符合 URL 的視窗
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url.includes(targetUrl) && 'focus' in client) {
          return client.focus();
        }
      }
      // 如果沒有找到開啟的視窗，則開啟新視窗
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
