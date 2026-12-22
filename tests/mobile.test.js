import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { once } from 'node:events';
import { existsSync } from 'node:fs';
import { readFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const chrome = process.env.CHROME_BIN || '/usr/bin/google-chrome';
function exercise() {
  const click = (text) => {
    const button = [...document.querySelectorAll('button')].find((b) => b.textContent.includes(text));
    if (!button) throw Error('Missing ' + text);
    button.click();
    if (document.documentElement.scrollWidth > innerWidth) throw Error('Overflow after ' + text);
  };
  try {
    click('Blitzrechnen');
    click('10 Aufgaben');
    for (let i = 0; i < 10; i++) {
      const [x, sign, y] = document.querySelector('h1').textContent.split(' ');
      const result = sign === '+' ? Number(x) + Number(y) : x - y;
      for (const digit of String(result))
        document.querySelectorAll('.pad button')[digit === '0' ? 10 : digit - 1].click();
      click('Prüfen');
    }
    if (!document.body.textContent.includes('10 von 10')) throw Error('Incorrect score');
    for (const subject of ['Mathematik', 'Deutsch']) {
      click('Zur Startseite');
      click(subject);
      click('Probe');
      click('Ohne Zeitlimit');
      for (let i = 0; i < 20; i++) click('Weiter →');
      click('Probe abgeben');
      if (!document.body.textContent.includes('0 von 20')) throw Error('Incorrect skipped score');
    }
    click('Fehler üben');
    document.body.textContent = 'mobile-ok';
  } catch (error) {
    document.body.textContent = String(error);
  }
}
test('mobile keypad, scoring, both papers and review in Chrome', { skip: !existsSync(chrome) }, async () => {
  await runBrowser('mobile-ok', async (req, res) => {
    if (req.url === '/') {
      res.setHeader('Content-Type', 'text/html');
      res.end(`<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/src/styles.css">
        <link rel="stylesheet" href="/src/school.css"><div class="subject-label"></div><main id="app"></main>
        <script type="module">import '/src/school.js'; (${exercise.toString()})();fetch('/result?'+encodeURIComponent(document.body.textContent));</script>`);
    } else if (/^\/src\/[a-z.]+\.(js|css)$/.test(req.url)) {
      res.setHeader('Content-Type', req.url.endsWith('js') ? 'text/javascript' : 'text/css');
      res.end(await readFile('.' + req.url));
    } else res.writeHead(404).end();
  });
});

test('Chrome switches releases on reconnect and preserves storage', { skip: !existsSync(chrome) }, async () => {
  const worker = await readFile('sw.js', 'utf8');
  let version = 1;
  await runBrowser('2:kept', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.url === '/sw.js') {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(worker.replace(/^const CACHE = .*;$/m, `const CACHE = 'die-schule-test-${version}';`)
        .replace(/const ASSETS = \[[\s\S]*?\];/, "const ASSETS = ['./index.html', './updates.js'];"));
    } else if (req.url === '/updates.js') {
      res.setHeader('Content-Type', 'text/javascript');
      res.end(await readFile('src/updates.js'));
    } else if (req.url === '/publish') {
      version = 2;
      res.end();
    } else if (req.url === '/' || req.url === '/index.html') {
      res.setHeader('Content-Type', 'text/html');
      res.end(`<!doctype html><script type="module">
        import { startUpdates } from './updates.js';
        const workers = navigator.serviceWorker;
        startUpdates();
        if (sessionStorage.started) {
          fetch('/result?' + encodeURIComponent('${version}:' + localStorage.progress));
        } else {
          sessionStorage.started = 'yes';
          localStorage.progress = 'kept';
          if (!workers.controller) await new Promise(resolve =>
            workers.addEventListener('controllerchange', resolve, { once: true }));
          await workers.ready;
          await fetch('/publish');
          window.dispatchEvent(new Event('online'));
        }
      </script>`);
    } else res.writeHead(404).end();
  });
});

async function runBrowser(expected, handle) {
  const profile = await mkdtemp(join(tmpdir(), 'school-test-'));
  const result = Promise.withResolvers();
  const server = createServer(async (req, res) => {
    if (req.url.startsWith('/result?')) {
      result.resolve(decodeURIComponent(req.url.slice(8)));
      res.end();
    } else await handle(req, res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const browser = execFile(
    chrome,
    [
      '--headless',
      '--disable-gpu',
      '--no-first-run',
      '--user-data-dir=' + profile,
      '--window-size=375,812',
      'http://127.0.0.1:' + server.address().port,
    ],
    (error) => result.reject(error || Error('Chrome closed early')),
  );
  const timeout = setTimeout(() => result.reject(Error('Browser did not respond')), 30000);
  try {
    assert.equal(await result.promise, expected);
  } finally {
    clearTimeout(timeout);
    if (browser.exitCode === null && browser.signalCode === null) {
      const closed = once(browser, 'close');
      browser.kill();
      await closed;
    }
    server.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 3 });
  }
}
