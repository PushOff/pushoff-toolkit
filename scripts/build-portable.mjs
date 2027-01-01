import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { buildPortable } from './portable-template.mjs';
const root = new URL('../', import.meta.url);
const names = ['index.html','styles.css','app.mjs','lib/tools.mjs','lib/i18n.mjs','lib/workflows.mjs','lib/diagnostics.mjs'];
const files = Object.fromEntries(names.map(name => [name, readFileSync(new URL(name, root),'utf8')]));
const output = buildPortable(files, text => createHash('sha256').update(text).digest('base64'));
const dest = new URL('portable.html', root);
if (process.argv.includes('--check')) {
  if (readFileSync(dest,'utf8') !== output) throw new Error('portable.html is outdated; run node scripts/build-portable.mjs');
} else writeFileSync(dest,output);
