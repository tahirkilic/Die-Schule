import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';

test('service worker precaches all essential local files and serves offline navigation', async () => {
  const handlers = {};
  const cached = new Map();
  const base = new URL('../', import.meta.url);
  const caches = {
    open: async () => ({ addAll: async assets => {
      for (const request of assets) {
        assert.equal(request.cache, 'reload');
        const asset = './' + new URL(request.url).pathname.replace(/^\/Die-Schule\//, '');
        const path = asset === './' ? './index.html' : asset;
        const url = new URL(path, base);
        await access(url);
        cached.set(asset, await readFile(url));
      }
    }}),
    match: async path => cached.get(path),
    keys: async () => ['die-schule-v3', 'unrelated'],
    delete: async () => { throw Error('Current and unrelated caches must not be deleted'); },
  };
  const self = {
    location: { origin: 'https://example.test', href: 'https://example.test/Die-Schule/sw.js' },
    addEventListener: (type, handler) => { handlers[type] = handler; },
    skipWaiting: async () => {},
    clients: { claim: async () => {} },
  };
  runInNewContext(await readFile(new URL('sw.js', base), 'utf8'), {
    self, caches, URL, Request, fetch: async () => { throw Error('Offline'); },
  });
  let done;
  handlers.install({ waitUntil: promise => { done = promise; } });
  await done;
  for (const asset of ['./index.html', './src/school.js', './src/practice.js', './src/lessons.de.js', './src/dictionary.de.js', './src/school.css', './src/content.de.js', './src/game.js', './src/app.js', './src/updates.js', './src/styles.css', './manifest.webmanifest', './assets/schoolhouse-180.png', './assets/schoolhouse-192.png', './assets/schoolhouse-512.png']) {
    assert.ok(cached.get(asset), asset);
  }
  handlers.activate({ waitUntil: promise => { done = promise; } });
  await done;
  handlers.fetch({
    request: { method: 'GET', mode: 'navigate', url: 'https://example.test/Die-Schule/' },
    respondWith: promise => { done = promise; },
  });
  assert.equal(await done, cached.get('./index.html'));
});

test('updates retry after connection failures and reload once per upgrade', async () => {
  const handlers = {};
  const listen = (type, handler) => { handlers[type] = handler; };
  let reloads = 0;
  let attempts = 0;
  let checks = 0;
  const workers = {
    addEventListener: listen,
    controller: null,
    async register(path, options) {
      assert.equal(path, './sw.js');
      assert.equal(options.updateViaCache, 'none');
      if (++attempts === 1) throw Error('Connection lost');
      return { active: {}, update: async () => { checks++; } };
    },
  };
  const browser = {
    addEventListener: listen,
    location: { reload() { reloads++; } },
    setInterval(callback, delay) {
      assert.equal(delay, 300000);
      handlers.tick = callback;
    },
  };
  const document = { hidden: false, addEventListener: listen };
  const navigator = { onLine: true, serviceWorker: workers };
  const { startUpdates } = await import('../src/updates.js');
  startUpdates({ ...browser, document, navigator });
  await Promise.resolve();
  await handlers.online();
  assert.equal(attempts, 2);
  assert.equal(checks, 1);
  document.hidden = true;
  await handlers.tick();
  document.hidden = false;
  navigator.onLine = false;
  await handlers.tick();
  assert.equal(checks, 1);
  navigator.onLine = true;
  await handlers.visibilitychange();
  await handlers.tick();
  assert.equal(checks, 3);
  workers.controller = {};
  handlers.controllerchange();
  assert.equal(reloads, 0);
  workers.controller = {};
  handlers.controllerchange();
  handlers.controllerchange();
  assert.equal(reloads, 1);
});
