window.calorieVersion = "1.2.10";
(() => {
  window.calorieSpeechAvailable = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  let action = null;
  try {
    const target = new URL(location.href);
    const value = target.searchParams.get('action');
    if (['food', 'drink', 'diary'].includes(value)) action = value;
    if (target.searchParams.has('action')) {
      target.searchParams.delete('action');
      history.replaceState(history.state, '', target.href);
    }
  } catch (_) {}
  window.calorieInitialAction = action;
  const startup = document.getElementById('startup');
  window.addEventListener('flutter-first-frame', () => startup.remove(), {once: true});
  setTimeout(() => {
    if (!startup.isConnected) return;
    startup.querySelector('p').textContent =
      'Завантаження триває. Для першого запуску потрібен інтернет.';
    const retry = document.createElement('button');
    retry.textContent = 'Спробувати ще раз';
    retry.onclick = () => location.reload();
    startup.append(retry);
  }, 20000);

  const sw = navigator.serviceWorker;
  let registration, applying = false, prompted = false;
  const offer = () => {
    if (!registration?.waiting || document.hidden || prompted || applying) return;
    prompted = true;
    if (window.confirm('Оновлення готове. Незбережені зміни буде втрачено. Перезапустити застосунок зараз?')) {
      applying = true;
      registration.waiting?.postMessage('apply');
    }
  };
  function watch() {
    const worker = registration.installing;
    if (!worker) return;
    worker.addEventListener('statechange', () => {
      if (worker.state === 'installed') setTimeout(offer, 0);
    });
  }
  async function init() {
    if (!sw || !window.calorieVersion) return;
    sw.addEventListener('controllerchange', () => {
      if (applying) location.reload();
    });
    sw.addEventListener('message', event => {
      if (event.data === 'other-tabs' && applying) {
        applying = false;
        alert('Закрийте інші вкладки щоденника й повторіть перевірку в налаштуваннях.');
      }
    });
    registration = await sw.register('pwa-sw.js', {updateViaCache: 'none'});
    registration.addEventListener('updatefound', watch);
    watch();
    offer();
    let lastCheck = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      offer();
      if (Date.now() - lastCheck > 3600000) {
        lastCheck = Date.now();
        registration.update().catch(() => {});
      }
    });
    window.addEventListener('online', () => registration.update().catch(() => {}));
  }
  const ready = init().catch(() => {});
  window.caloriePwa = async action => {
    try {
      if (action === 'persist' || action === 'storage') {
        const storage = navigator.storage;
        if (!storage?.persisted) return 'Браузер не повідомляє статус сховища.';
        const saved = action === 'persist' && storage.persist
          ? await storage.persist() : await storage.persisted();
        return saved ? 'Браузер надав постійне сховище.' : 'Постійне зберігання не гарантовано.';
      }
      await ready;
      if (!registration) return 'Офлайн-режим недоступний. Перевірте з’єднання й відкрийте застосунок знову.';
      if (action === 'check') {
        prompted = false;
        if (!registration.waiting) await registration.update();
        offer();
      }
      if (registration.waiting) return 'Оновлення готове. Перевірте ще раз, щоб установити.';
      if (registration.installing) return 'Завантажуємо файли для роботи без мережі…';
      if (!registration.active) return 'Офлайн-режим ще не готовий.';
      return action === 'check' ? 'У вас остання версія.' : 'Щоденник доступний без мережі.';
    } catch (_) {
      return action === 'check' ? 'Не вдалося перевірити оновлення. Перевірте інтернет.' :
        'Браузер не зміг виконати запит.';
    }
  };
})();
