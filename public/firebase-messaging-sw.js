// Firebase Cloud Messaging (FCM) background service worker
// Configure VITE_FIREBASE_VAPID_KEY in .env to enable Web Push notifications.
self.addEventListener('push', function (event) {
  if (!event.data) return;
  try {
    const payload = event.data.json();
    const title = payload.notification?.title || 'FindIt Campus Alert';
    const options = {
      body: payload.notification?.body || '',
      icon: '/favicon.svg',
    };
    event.waitUntil(self.registration.showNotification(title, options));
  } catch {
    // ignore malformed push payloads
  }
});
