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

import { encodeUrlComponent, decodeUrlComponent, decodeJwt, unixToIso, isoToUnix } from '../lib/tools.mjs';

test('URL component encoding handles Unicode and reserved characters', () => {
  const plain = 'hello 🌍/?&+%';
  const encoded = 'hello%20%F0%9F%8C%8D%2F%3F%26%2B%25';
  assert.equal(encodeUrlComponent(plain), encoded);
  assert.equal(decodeUrlComponent(encoded), plain);
  assert.equal(decodeUrlComponent('a+b'), 'a+b');
  assert.throws(() => decodeUrlComponent('%FF'));
  assert.throws(() => decodeUrlComponent('%G0'));
  assert.throws(() => encodeUrlComponent('\uD800'));
});
test('URL form mode round-trips spaces and literal plus', () => {
  assert.equal(encodeUrlComponent('a + b', true), 'a+%2B+b');
  assert.equal(decodeUrlComponent('a+%2B+b', true), 'a + b');
});
test('JWT decodes header and claims without verifying signatures', () => {
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = { sub: 'demo', name: 'Привет 🌍', exp: 1893456000 };
  const token = [header, payload].map(x => encodeBase64(JSON.stringify(x), true)).join('.') + '.AA';
  assert.deepEqual(decodeJwt(token), {header, payload});
  assert.deepEqual(decodeJwt(token + '  '), {header, payload});
});
test('JWT rejects invalid compact shape, encrypted tokens and non-object claims', () => {
  for (const token of ['a.b','a.b.c.d.e','!!+.e30.AA','e30.bm90LWpzb24.AA','e30.W10.AA']) {
    assert.throws(() => decodeJwt(token));
  }
});
test('Unix conversion round-trips epoch, fractional seconds and milliseconds', () => {
  assert.equal(unixToIso('0'), '1970-01-01T00:00:00.000Z');
  assert.equal(unixToIso('-0.001'), '1969-12-31T23:59:59.999Z');
  assert.equal(unixToIso('1700000000123', 'milliseconds'), '2023-11-14T22:13:20.123Z');
  assert.equal(isoToUnix('1969-12-31T23:59:59.999Z'), '-0.001');
  assert.equal(isoToUnix('2023-11-14T22:13:20.123Z', 'milliseconds'), '1700000000123');
  assert.equal(isoToUnix('1970-01-01T03:00:00+03:00'), '0');
});
test('Unix conversion rejects ambiguous dates, invalid calendar values and out-of-range numbers', () => {
  for (const date of ['2027-01-01T00:00:00','2027-02-29T00:00:00Z','2027-01-01T24:00:00Z','2027-01-01T00:00:00+25:00']) {
    assert.throws(() => isoToUnix(date));
  }
  for (const stamp of ['NaN','1.1234','9999999999999999','1e9','']) assert.throws(() => unixToIso(stamp));
  assert.equal(isoToUnix('2000-02-29T00:00:00Z'), '951782400');
});
