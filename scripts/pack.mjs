// Makes the extension for each browser in builds: a folder to load, and the zip files for the stores.
// A manifest is manifests/common.json plus the file of the browser, so no browser gets keys that it warns about.
import { execFileSync } from 'node:child_process';
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url));
const read = (name) => JSON.parse(readFileSync(path(`manifests/${name}.json`), 'utf8'));

// Chrome asks for access right after the click in the web app, without a page of the extension. Only Apple's tool needs the large icon.
const LEFT_OUT = { chrome: ['allow.html', 'allow.js', 'icons/icon-512.png'], firefox: ['icons/icon-512.png'], safari: [] };

for (const [browser, leftOut] of Object.entries(LEFT_OUT)) {
  const folder = path(`builds/${browser}${browser === 'safari' ? '/extension' : ''}`);
  rmSync(folder, { recursive: true, force: true });
  cpSync(path('extension'), folder, { recursive: true, filter: (from) => !from.endsWith('.DS_Store') });
  for (const name of leftOut) rmSync(`${folder}/${name}`);

  const [common, own] = [read('common'), read(browser)];
  const manifest = { ...common, ...own, icons: { ...common.icons, ...own.icons } };
  for (const file of [...Object.values(manifest.icons), ...manifest.content_scripts.flatMap(({ js }) => js), ...Object.values(manifest.background).flat()]) readFileSync(`${folder}/${file}`);
  writeFileSync(`${folder}/manifest.json`, `${JSON.stringify(manifest, null, 2)}\n`);

  if (browser === 'safari') continue; // Its store takes a Mac app, see pack-safari.sh
  const zip = path(`builds/pingpong-${browser}.zip`);
  rmSync(zip, { force: true });
  execFileSync('zip', ['-rqX', zip, '.'], { cwd: folder, stdio: 'inherit' });
  console.log(`builds/pingpong-${browser}.zip, version ${manifest.version}`);
}
