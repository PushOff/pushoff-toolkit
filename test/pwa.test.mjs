import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { inflateSync } from 'node:zlib';
import { translate, translateError, detectLanguage, isSupportedLanguage, SUPPORTED_LANGUAGES, messages, errorMessages } from '../lib/i18n.mjs';

const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');

test('HTML locale keys are defined for every supported language', () => {
  const keys = [...read('index.html').matchAll(/data-i18n(?:-placeholder|-aria)?="([^"]+)"/g)].map(m => m[1]);
  assert.ok(keys.length > 50);
  for (const key of keys) {
    for (const lang of SUPPORTED_LANGUAGES) {
      assert.notEqual(translate(lang, key), key);
      assert.ok(translate(lang, key).length > 0);
    }
  }
  assert.equal(translate('ru', 'diffStatus', 2, 1), '+2 добавлено · −1 удалено');
  assert.match(translateError('ru', 'Invalid Base64 alphabet.'), /Base64/);
});

test('All twelve tool buttons control an existing panel', () => {
  const html = read('index.html');
  const nav = [...html.matchAll(/data-tool="([^"]+)"/g)].map(m => m[1]);
  assert.equal(nav.length, 12);
  assert.equal(new Set(nav).size, 12);
  for (const tool of nav) {
    assert.ok(html.includes('id="panel-' + tool + '"'));
    assert.ok(html.includes('id="form-' + tool + '"'));
    assert.ok(html.includes('id="' + tool + '-output"'));
  }
});

test('Web manifest and Apple touch icon have valid local PNGs', () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.start_url, './');
  const icons = [...manifest.icons, { src: './icons/apple-touch-icon.png', sizes: '180x180' }];
  for (const icon of icons) {
    const data = readFileSync(new URL(icon.src, root));
    assert.deepEqual([...data.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    const dimensions = data.readUInt32BE(16) + 'x' + data.readUInt32BE(20);
    assert.equal(dimensions, icon.sizes);
    const idat = [];
    for (let i = 8; i + 12 <= data.length;) {
      const n = data.readUInt32BE(i), type = data.toString('ascii', i + 4, i + 8);
      if (type === 'IDAT') idat.push(data.subarray(i + 8, i + 8 + n));
      i += 12 + n;
    }
    const width = data.readUInt32BE(16), height = data.readUInt32BE(20);
    assert.equal(inflateSync(Buffer.concat(idat)).length, (Math.ceil(width / 4) + 1) * height);
  }
});

test('Service worker precaches the app, cleans only its own old caches, and ignores unrelated requests', async () => {
  const scope = 'https://example.test/pushoff-toolkit/';
  const listeners = new Map(), cached = new Map(), deleted = [];
  let claimed = false, downloaded = [];
  const cache = {
    async addAll(requests) {
      downloaded = requests.map(request => request.url);
      for (const request of requests) cached.set(request.url, 'cached:' + request.url);
    },
    async match(request) { return cached.get(request.url); }
  };
  const ctx = {
    URL, Request,
    self: {
      registration: { scope },
      addEventListener(name, callback) { listeners.set(name, callback); },
      clients: { async claim() { claimed = true; } }
    },
    caches: {
      async open() { return cache; },
      async keys() { return ['other-app', 'pushoff-toolkit-shell-old', 'pushoff-toolkit-shell-v0.4.0']; },
      async delete(key) { deleted.push(key); }
    },
    async fetch() { throw new Error('No network during test'); }
  };
  runInNewContext(read('sw.js'), ctx);
  let pending;
  listeners.get('install')({waitUntil(promise) { pending = promise; }});
  await pending;
  assert.equal(downloaded.length, 12);
  for (const url of downloaded) {
    assert.ok(url.startsWith(scope));
    const relative = url.slice(scope.length) || 'index.html';
    assert.ok(existsSync(new URL(relative, root)));
  }
  listeners.get('activate')({waitUntil(promise) { pending = promise; }});
  await pending;
  assert.deepEqual(deleted, ['pushoff-toolkit-shell-old']);
  assert.equal(claimed, true);
  let response;
  const dispatch = (url, method = 'GET') => {
    response = undefined;
    listeners.get('fetch')({request: new Request(url, {method}),respondWith(value) { response = value; }});
    return response;
  };
  assert.equal(await dispatch(scope + 'app.mjs'), 'cached:' + scope + 'app.mjs');
  assert.equal(dispatch(scope + '?token=private'), undefined);
  assert.equal(dispatch(scope + 'unknown'), undefined);
  assert.equal(dispatch('https://other.test/app.mjs'), undefined);
  assert.equal(dispatch(scope + 'app.mjs', 'POST'), undefined);
});

test('Language picker lists every supported locale and detection handles regional preferences', () => {
  const select = /<select id="language"[^>]*>([\s\S]*?)<\/select>/.exec(read('index.html'))[1];
  const options = [...select.matchAll(/<option value="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(options, SUPPORTED_LANGUAGES);
  assert.equal(SUPPORTED_LANGUAGES.length, 8);
  assert.equal(detectLanguage(['ja-JP', 'es-MX', 'en-US']), 'es');
  assert.equal(detectLanguage('DE-at'), 'de');
  assert.equal(detectLanguage('fr-CA'), 'fr');
  assert.equal(detectLanguage('pt-PT'), 'pt-BR');
  assert.equal(detectLanguage('pt_BR'), 'pt-BR');
  assert.equal(detectLanguage('uk-UA'), 'uk');
  assert.equal(detectLanguage('zh-Hans'), 'zh-CN');
  assert.equal(detectLanguage(['ru-RU', 'en-US']), 'ru');
  assert.equal(detectLanguage(['ja-JP', null]), 'en');
  assert.equal(detectLanguage(undefined), 'en');
  assert.equal(isSupportedLanguage('pt-BR'), true);
  assert.equal(isSupportedLanguage('unknown'), false);
});

test('All UI strings and errors have explicit translations and preserve interpolation tokens', () => {
  const tokens = value => [...value.matchAll(/\{\d+\}/g)].map(match => match[0]).sort();
  for (const [key, item] of Object.entries(messages)) {
    assert.ok(item.en.length);
    for (const lang of SUPPORTED_LANGUAGES) {
      assert.equal(typeof item[lang], 'string', key + ' / ' + lang);
      assert.ok(item[lang].trim(), key + ' / ' + lang);
      assert.deepEqual(tokens(item[lang]), tokens(item.en), key + ' / ' + lang);
    }
  }
  for (const [key, item] of Object.entries(errorMessages)) {
    for (const lang of SUPPORTED_LANGUAGES) {
      assert.equal(typeof item[lang], 'string', key + ' / ' + lang);
      assert.ok(item[lang].trim(), key + ' / ' + lang);
    }
  }
  assert.equal(translate('es', 'validJson', 5), 'JSON válido · 5 caracteres');
  assert.equal(translate('de', 'diffStatus', 3, 2), '+3 hinzugefügt · −2 entfernt');
  assert.equal(translate('zh-CN', 'uuidGenerated', 7), '已生成 7 个 UUID');
  assert.equal(translateError('fr', 'Invalid Base64 alphabet.'), 'Alphabet Base64 invalide.');
  assert.equal(translateError('pt-BR', 'Invalid percent encoding or UTF-8.'), 'Codificação percentual ou UTF-8 inválido.');
  assert.equal(translate('unsupported', 'format'), 'Format');
  assert.equal(translateError('unsupported', 'Invalid Base64 alphabet.'), 'Invalid Base64 alphabet.');
});
