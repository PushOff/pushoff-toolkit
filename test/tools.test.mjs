import test from 'node:test';
import assert from 'node:assert/strict';
import { formatJson, encodeBase64, decodeBase64, generateUUID, generatePassword, convertColor, diffLines } from '../lib/tools.mjs';

const testRandom = (() => {
  let n = 0;
  return { getRandomValues(array) { for (let i=0; i<array.length; i++) array[i] = n++; return array; } };
})();
test('JSON formats, minifies and rejects malformed data', () => {
  assert.equal(formatJson('{"a":1}', 2), '{\n  "a": 1\n}');
  assert.equal(formatJson('{"a": 1}', 0), '{"a":1}');
  assert.throws(() => formatJson('{"a":}'));
  assert.equal(formatJson('null'), 'null');
});
test('Base64 matches RFC 4648 text vectors', () => {
  for (const [plain, encoded] of [['',''],['f','Zg=='],['fo','Zm8='],['foo','Zm9v'],['foob','Zm9vYg=='],['fooba','Zm9vYmE='],['foobar','Zm9vYmFy']]) {
    assert.equal(encodeBase64(plain), encoded);
    assert.equal(decodeBase64(encoded), plain);
  }
});
test('Base64 round-trips UTF-8 and supports Base64URL', () => {
  for (const text of ['Привет, мир!', '🌍 Estonia', 'a\0b', '你好', 'a%&?']) {
    assert.equal(decodeBase64(encodeBase64(text)), text);
    assert.equal(decodeBase64(encodeBase64(text, true)), text);
  }
  assert.equal(decodeBase64(' Zm9v \n'), 'foo');
  assert.equal(decodeBase64('Zg'), 'f');
});
test('Base64 rejects invalid alphabet, length, padding, bits and UTF-8', () => {
  for (const bad of ['a','abc==','a!bc','Zg=','Zh==','/w==','AA-_+/']) {
    assert.throws(() => decodeBase64(bad));
  }
});
test('UUID sets version 4 and RFC variant bits', () => {
  assert.match(generateUUID(testRandom), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.throws(() => generateUUID(null));
});
test('Password respects groups and length', () => {
  const password = generatePassword(128, ['lower','upper','digits','symbols'], testRandom);
  assert.equal(password.length, 128);
  assert.match(password, /[a-z]/);
  assert.match(password, /[A-Z]/);
  assert.match(password, /[0-9]/);
  assert.match(password, /[^a-zA-Z0-9]/);
  assert.match(generatePassword(12, ['lower'], testRandom), /^[a-z]{12}$/);
  assert.throws(() => generatePassword(4, ['lower'], testRandom));
  assert.throws(() => generatePassword(12, [], testRandom));
  assert.throws(() => generatePassword(12, ['lower'], null));
});
test('Color converter produces hex, RGB and HSL', () => {
  assert.deepEqual(convertColor('#f00'), {hex:'#FF0000',rgb:'rgb(255, 0, 0)',hsl:'hsl(0, 100%, 50%)'});
  assert.equal(convertColor('rgb(0 255 0)').hex, '#00FF00');
  assert.equal(convertColor('#0000ff').hsl, 'hsl(240, 100%, 50%)');
  assert.equal(convertColor('#808080').hsl, 'hsl(0, 0%, 50.2%)');
  assert.throws(() => convertColor('rgb(256,0,0)'));
  assert.throws(() => convertColor('#1234'));
});
test('Line diff tracks additions and deletions', () => {
  assert.deepEqual(diffLines('a\nb','a\nc'), {
    lines:[{type:'same',text:'a'},{type:'removed',text:'b'},{type:'added',text:'c'}],
    added:1,removed:1
  });
  assert.equal(diffLines('', 'new').added, 1);
  assert.equal(diffLines('old', '').removed, 1);
  assert.deepEqual(diffLines('',''), {lines:[], added:0, removed:0});
  assert.equal(diffLines('a\r\nb','a\nb').added, 0);
  assert.throws(() => diffLines('a\n'.repeat(1000),''));
});
