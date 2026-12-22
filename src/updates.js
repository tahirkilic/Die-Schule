const checkInterval = 5 * 60 * 1000;

export function startUpdates(browser = window) {
  const { navigator, document } = browser;
  const workers = navigator.serviceWorker;
  let controlled = Boolean(workers.controller);
  let reloading = false;
  workers.addEventListener('controllerchange', () => {
    if (!workers.controller || reloading) return;
    if (controlled) {
      reloading = true;
      browser.location.reload();
    }
    // The first install claims a page that already has the current files.
    controlled = true;
  });

  let checking = false;
  let registration;
  async function check() {
    if (checking || document.hidden || !navigator.onLine) return;
    checking = true;
    try {
      registration ??= await workers.register('./sw.js', { updateViaCache: 'none' });
      if (registration.active && !registration.installing) await registration.update();
    } catch {
      // Keep using the installed release and retry on the next check.
    } finally {
      checking = false;
    }
  }

  browser.addEventListener('online', check);
  browser.addEventListener('pageshow', event => { if (event.persisted) check(); });
  document.addEventListener('visibilitychange', check);
  browser.setInterval(check, checkInterval);
  check();
}
