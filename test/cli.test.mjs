import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const cli=fileURLToPath(new URL('../cli/pushoff.mjs',import.meta.url));
const run=(args,input)=>spawnSync(process.execPath,[cli,...args],{input,encoding:'utf8',timeout:5000});
test('CLI scanner produces redacted stdout', () => {
  const r=run(['scan'],'password=synthetic\nemail=demo@example.test');
  assert.equal(r.status,0);
  assert.match(r.stdout,/\[REDACTED_SECRET\]/);
  assert.ok(!r.stdout.includes('synthetic'));
  assert.equal(r.stderr,'');
});
test('CLI report and recipe validate output and never echo invalid input', () => {
  const r=run(['report','--format','json'],JSON.stringify({title:'demo@example.test'}));
  assert.equal(r.status,0);
  assert.equal(JSON.parse(r.stdout).fields.title,'[REDACTED_EMAIL]');
  const recipe=run(['recipe','--steps','trim,redact'],'');
  assert.equal(recipe.status,0); assert.deepEqual(JSON.parse(recipe.stdout).steps,['trim','redact']);
  const failed=run(['report'],'bad-json-SENSITIVE-SYNTHETIC');
  assert.notEqual(failed.status,0);
  assert.ok(!(failed.stdout+failed.stderr).includes('SENSITIVE-SYNTHETIC'));
});
