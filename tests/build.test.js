import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm, cp, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSite } from '../scripts/build.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

test('deployment contains only public files, precaches assets, and versions content changes', async () => {
  const temp = await mkdtemp(join(root, 'build-test-'));
  try {
    const source = join(temp, 'source');
    const output = join(temp, 'site');
    for (const path of ['index.html', 'manifest.webmanifest', 'src', 'assets', 'sw.js']) {
      await cp(join(root, path), join(source, path), { recursive: true });
    }
    await writeFile(join(source, 'private.txt'), 'not for publication');
    const first = await buildSite(source, output);
    assert.deepEqual((await readdir(output)).sort(), ['assets', 'index.html', 'manifest.webmanifest', 'src', 'sw.js']);
    const worker = await readFile(join(output, 'sw.js'), 'utf8');
    assert.ok(worker.includes(`die-schule-${first.version}`));
    for (const asset of first.assets) assert.ok(worker.includes(JSON.stringify(asset)), asset);
    assert.ok(!worker.includes('private.txt'));
    assert.equal((await buildSite(source, output)).version, first.version);
    await writeFile(join(source, 'src', 'new-lesson.js'), 'export const lesson = [];');
    const second = await buildSite(source, output);
    assert.notEqual(second.version, first.version);
    assert.ok(second.assets.includes('./src/new-lesson.js'));
    assert.ok((await readFile(join(output, 'sw.js'), 'utf8')).includes('./src/new-lesson.js'));
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
});
