import test from 'node:test';
import assert from 'node:assert/strict';
import { redactText, parseSecretRules } from '../lib/workflows.mjs';
import { buildDiagnosticReport, importDiagnostic, importChainRecipe, exportChainRecipe, REPORT_FORMATS } from '../lib/diagnostics.mjs';
import { encodeBase64 } from '../lib/tools.mjs';

test('Custom key and prefix rules redact synthetic values without treating punctuation as regex', () => {
  const result = redactText('OPENAI_API_KEY=dummy\nservice.key="a\\"b"\nserviceXkey=keep\nprefix.a1234567\nCookie: demo=synthetic', {rules:'key:service.key\nprefix:prefix.'});
  assert.equal(result.counts.secrets,4);
  assert.match(result.text,/serviceXkey=keep/);
  assert.ok(!result.text.includes('a1234567'));
  assert.ok(!result.text.includes('synthetic'));
  assert.throws(() => parseSecretRules('prefix:(a+)+'));
  assert.throws(() => parseSecretRules(Array(21).fill('key:example').join('\n')));
});
test('File import keeps JSON precision and rejects malformed/oversize input', () => {
  const raw = '{"value":9007199254740993}';
  assert.equal(importDiagnostic('x.json',raw).text,raw);
  assert.equal(importDiagnostic('.env','A=B').text,'A=B');
  assert.equal(importDiagnostic('x.log','hello').text,'hello');
  assert.throws(() => importDiagnostic('x.exe','hello'));
  assert.throws(() => importDiagnostic('x.json','{bad'));
  assert.throws(() => importDiagnostic('x.log','x'.repeat(250001)));
});
test('HAR projection never retains user URLs, filenames, headers, cookies or payloads', () => {
  const raw = JSON.stringify({log:{entries:[{request:{method:'GET',url:'https://synthetic.example/?secret=hidden',headers:[{name:'Authorization',value:'secret123'}],cookies:[{name:'id',value:'cookie-secret'}],postData:{text:'body-secret'}},response:{status:403,bodySize:123,content:{text:'response-secret'}},time:41.5}]}});
  const result = importDiagnostic('x.har',raw);
  assert.equal(result.omitted,true);
  assert.match(result.text,/"status":403/);
  for (const value of ['synthetic.example','secret123','cookie-secret','body-secret','response-secret','x.har']) assert.ok(!result.text.includes(value));
  assert.throws(() => importDiagnostic('x.har','{}'));
});
test('Recipe export is strictly operation IDs; import rejects extra fields, prototypes and executable text', () => {
  const json = exportChainRecipe(['base64.decode','redact']);
  assert.deepEqual(importChainRecipe(json),['base64.decode','redact']);
  assert.deepEqual(Object.keys(JSON.parse(json)),['schemaVersion','steps']);
  for (const recipe of [
    '{"schemaVersion":1,"steps":["trim"],"input":"synthetic"}',
    '{"schemaVersion":1,"steps":["constructor"]}',
    '{"schemaVersion":1,"steps":["eval"]}',
    '{"schemaVersion":1,"steps":["trim"],"__proto__":{}}',
    '{"schemaVersion":2,"steps":["trim"]}'
  ]) assert.throws(() => importChainRecipe(recipe));
});
test('Every report format redacts every field and privacy format contains only counts', () => {
  const fields={title:'password=synthetic',repository:'demo@example.test',logs:'IP 192.0.2.1',stack:'my_token=not-real',files:'service.key=dummy',minimal:'sample 4111 1111 1111 1111',constraints:'key prefix_example',acceptance:'Works'};
  for (const format of REPORT_FORMATS) {
    const result = buildDiagnosticReport(fields,format,{rules:'key:service.key\nprefix:prefix_'});
    assert.equal(result.total,7,format);
    for (const raw of ['synthetic','demo@example.test','192.0.2.1','not-real','dummy','4111','prefix_example']) assert.ok(!result.text.includes(raw),format+' '+raw);
    if (format==='privacy') assert.equal(Object.hasOwn(JSON.parse(result.text),'fields'),false);
    if (format==='ai') assert.match(result.text,/untrusted data/);
  }
});
test('Diagnostic chains decode first, redact after, and include earlier redaction counts', () => {
  const result=buildDiagnosticReport({logs:encodeBase64('password=synthetic')},'json',{steps:['base64.decode','redact']});
  assert.equal(result.total,1);
  assert.equal(JSON.parse(result.text).fields.logs,'password=[REDACTED_SECRET]');
  assert.throws(() => buildDiagnosticReport({logs:'bad'},'ai',{steps:['json.format']}));
});
test('Report text is inert evidence and diagnostics validate bounds', () => {
  const r=buildDiagnosticReport({logs:'<img src=x onerror=alert(1)>\n# injected heading'},'github');
  assert.match(r.text,/    # injected heading/);
  assert.throws(() => buildDiagnosticReport({title:'x'.repeat(200000),logs:'x'.repeat(60000)}));
  assert.throws(() => buildDiagnosticReport({},'unknown'));
});
