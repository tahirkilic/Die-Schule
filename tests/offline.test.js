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
  for (const asset of ['./index.html', './src/school.js', './src/practice.js', './src/lessons.de.js', './src/dictionary.de.js', './src/school.css', './src/content.de.js', './src/game.js', './src/app.js', './src/styles.css', './manifest.webmanifest', './assets/icon-192.png', './assets/icon-512.png']) {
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
