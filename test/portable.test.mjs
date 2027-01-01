import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import { buildPortable } from '../scripts/portable-template.mjs';

test('Portable HTML matches deterministic build, parses and has correct CSP hashes', () => {
  const read = name => readFileSync(new URL('../'+name,import.meta.url),'utf8');
  const hash = value => createHash('sha256').update(value).digest('base64');
  const files = Object.fromEntries(['index.html','styles.css','app.mjs','lib/tools.mjs','lib/i18n.mjs','lib/workflows.mjs','lib/diagnostics.mjs'].map(name => [name,read(name)]));
  const html = read('portable.html');
  assert.equal(html,buildPortable(files,hash));
  assert.equal(html,buildPortable(Object.fromEntries(Object.entries(files).map(([key,value]) => [key,value.replace(/\n/g,'\r\n')])),hash));
  const block = (start,end) => {
    const offset = html.indexOf(start);
    const close = html.indexOf(end,offset+start.length);
    assert.ok(offset >= 0 && close > offset);
    return html.slice(offset+start.length,close);
  };
  const script = block('<script>','</script>');
  const css = block('<style>','</style>');
  new Script(script);
  assert.ok(html.includes("'sha256-"+hash(script)+"'"));
  assert.ok(html.includes("'sha256-"+hash(css)+"'"));
  assert.ok(html.includes("connect-src 'none'"));
  assert.ok(!/<script[^>]+src=/.test(html));
  assert.ok(!/<link[^>]+href=/.test(html));
  assert.ok(html.includes('data-portable="true"'));
});

test('Portable template inserts literal script content instead of interpreting replacement tokens', () => {
  const read = name => readFileSync(new URL('../'+name,import.meta.url),'utf8');
  const files = Object.fromEntries(['index.html','styles.css','app.mjs','lib/tools.mjs','lib/i18n.mjs','lib/workflows.mjs','lib/diagnostics.mjs'].map(name=>[name,read(name)]));
  files['app.mjs'] += '\n// Literal replacement token: $&\n';
  const result = buildPortable(files,value=>createHash('sha256').update(value).digest('base64'));
  assert.ok(result.includes('// Literal replacement token: $&'));
});
