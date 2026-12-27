// Runs a script of the extension with a fake browser around it
import { readFileSync } from 'node:fs';

export function load(file, globals) {
  const code = readFileSync(new URL(`../extension/${file}`, import.meta.url), 'utf8');
  new Function(...Object.keys(globals), code)(...Object.values(globals));
}
