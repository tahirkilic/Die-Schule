import { createHash } from 'node:crypto';
import { lstat, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const publishPaths = ['index.html', 'manifest.webmanifest', 'src', 'assets', 'sw.js'];

// Only public application files can enter the deployment artifact.
async function enumerate(directory, entries) {
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry);
    const stat = await lstat(path);
    if (stat.isSymbolicLink()) throw new Error(`Symlink not allowed in public assets: ${path}`);
    if (stat.isDirectory()) files.push(...await enumerate(path, (await readdir(path)).sort()));
    else if (stat.isFile()) files.push(path);
  }
  return files;
}

export async function buildSite(source = root, output = resolve(source, 'dist')) {
  const files = await enumerate(source, publishPaths);
  const assets = [];
  const hash = createHash('sha256');
  const contents = new Map();
  for (const file of files.sort()) {
    const path = relative(source, file).split(sep).join('/');
    const bytes = await readFile(file);
    contents.set(path, bytes);
    hash.update(path).update('\0').update(bytes).update('\0');
    if (path !== 'sw.js') assets.push(`./${path}`);
  }
  const version = hash.digest('hex').slice(0, 20);
  // Stamp a new cache whenever any public file changes, and automatically precache
  // every public asset. The relative URLs work at both a domain root and a Pages subpath.
  const worker = contents.get('sw.js').toString('utf8');
  const cachePattern = /^const CACHE = .*;$/m;
  const assetsPattern = /^const ASSETS = \[[\s\S]*?\];$/m;
  if (!cachePattern.test(worker) || !assetsPattern.test(worker)) {
    throw new Error('Service worker cache declarations not found');
  }
  contents.set('sw.js', worker
    .replace(cachePattern, `const CACHE = 'die-schule-${version}';`)
    .replace(assetsPattern, `const ASSETS = ${JSON.stringify(['./', ...assets], null, 2)};`));
  await rm(output, { recursive: true, force: true });
  for (const [path, content] of contents) {
    const target = join(output, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content);
  }
  return { version, assets };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { version, assets } = await buildSite();
  console.log(`Built dist/ with ${assets.length} public assets (cache ${version})`);
}
