import test from 'node:test';
import assert from 'node:assert/strict';
import { redactText, runChain, makeBugReport, CHAIN_STEPS } from '../lib/workflows.mjs';
import { encodeBase64 } from '../lib/tools.mjs';

test('Privacy scan redacts synthetic sensitive values and preserves surrounding text', () => {
  const input = 'password="dummy-pass" email=demo@example.test ip=192.0.2.1 card=4111 1111 1111 1111\nAuthorization: Bearer synthetic-token\nstatus=ok';
  const result = redactText(input);
  assert.deepEqual(result.counts, { secrets:2,email:1,ip:1,cards:1 });
  for (const value of ['dummy-pass','demo@example.test','192.0.2.1','4111','synthetic-token']) assert.ok(!result.text.includes(value));
  assert.ok(result.text.includes('status=ok'));
  assert.equal(redactText(result.text).total,0);
});
test('Privacy options, malformed IPs, Unicode and private key block', () => {
  assert.equal(redactText('你好 demo@example.test 999.1.1.1',{email:false}).text,'你好 demo@example.test 999.1.1.1');
  assert.equal(redactText('-----BEGIN PRIVATE KEY-----\nsynthetic\n-----END PRIVATE KEY-----').text,'[REDACTED_SECRET]');
  assert.throws(() => redactText('x'.repeat(250001)));
});
test('Chain transformations are ordered, bounded and allowlisted', () => {
  assert.equal(runChain(encodeBase64('{"email":"demo@example.test"}'),['base64.decode','json.format','redact']),'{\n  "email": "[REDACTED_EMAIL]"\n}');
  assert.equal(runChain('  a\r\nb  ',['trim','lines']),'a\nb');
  assert.ok(CHAIN_STEPS.includes('jwt.inspect'));
  assert.throws(() => runChain('not JSON',['trim','json.format']),error => error.step === 2);
  assert.throws(() => runChain('x',['constructor']));
  assert.throws(() => runChain('x',Array(9).fill('trim')));
  assert.throws(() => runChain('x'.repeat(200000),['base64.encode']),error => error.step === 1);
});
test('Reports redact all fields and indent pasted Markdown', () => {
  const result = makeBugReport({title:'Failure demo@example.test', logs:'token=synthetic-only\n# arbitrary heading'},{title:'Summary'});
  assert.equal(result.total,2);
  assert.ok(result.text.includes('## Summary'));
  assert.ok(result.text.includes('    # arbitrary heading'));
  assert.ok(!result.text.includes('demo@example.test'));
  assert.ok(!result.text.includes('synthetic-only'));
  assert.throws(() => makeBugReport({title:'x'.repeat(200000),logs:'y'.repeat(60000)}));
});

test('Quoted secrets with escaped quotes are redacted in full', () => {
  const input = JSON.stringify({password:'dummy"secret',status:'ok'});
  const cleaned = redactText(input);
  assert.deepEqual(JSON.parse(cleaned.text),{password:'[REDACTED_SECRET]',status:'ok'});
  assert.equal(cleaned.total,1);
});
