// Runtime-independent transformations used by the browser and the test suite.
const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const PASSWORD_GROUPS = Object.freeze({
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?'
});

export function formatJson(input, indent = 2) {
  if (![0, 2, 4].includes(indent)) throw new Error('Choose an indentation of 0, 2 or 4.');
  return JSON.stringify(JSON.parse(input), null, indent);
}

export function encodeBase64(input, urlSafe = false) {
  // Convert Unicode to UTF-8 bytes.
  const bytes = encodeURIComponent(input).replace(/%([0-9A-F]{2})/g, (_, hex) =>
    String.fromCharCode(parseInt(hex, 16))
  );
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes.charCodeAt(i);
    const b = bytes.charCodeAt(i + 1) || 0;
    const c = bytes.charCodeAt(i + 2) || 0;
    result += BASE64[a >> 2] + BASE64[((a & 3) << 4) | (b >> 4)] +
      (i + 1 < bytes.length ? BASE64[((b & 15) << 2) | (c >> 6)] : '=') +
      (i + 2 < bytes.length ? BASE64[c & 63] : '=');
  }
  return urlSafe ? result.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : result;
}

export function decodeBase64(input) {
  const clean = input.replace(/[ \t\r\n]/g, '');
  if (!/^[A-Za-z0-9+/_-]*={0,2}$/.test(clean) ||
      (/[+/]/.test(clean) && /[-_]/.test(clean))) {
    throw new Error('Invalid Base64 alphabet.');
  }
  const normalized = clean.replace(/-/g, '+').replace(/_/g, '/');
  const raw = normalized.replace(/=+$/, '');
  if (raw.length % 4 === 1 ||
      (normalized.includes('=') && normalized.length % 4 !== 0)) {
    throw new Error('Invalid Base64 length or padding.');
  }
  let encoded = '';
  for (let i = 0; i < raw.length; i += 4) {
    const a = BASE64.indexOf(raw[i]);
    const b = BASE64.indexOf(raw[i + 1]);
    const c = i + 2 < raw.length ? BASE64.indexOf(raw[i + 2]) : -1;
    const d = i + 3 < raw.length ? BASE64.indexOf(raw[i + 3]) : -1;
    const byte = value => '%' + value.toString(16).padStart(2, '0');
    encoded += byte((a << 2) | (b >> 4));
    if (c >= 0) encoded += byte(((b & 15) << 4) | (c >> 2));
    if (d >= 0) encoded += byte(((c & 3) << 6) | d);
  }
  if ((raw.length % 4 === 2 && (BASE64.indexOf(raw.at(-1)) & 15)) ||
      (raw.length % 4 === 3 && (BASE64.indexOf(raw.at(-1)) & 3))) {
    throw new Error('Invalid Base64 trailing bits.');
  }
  try {
    return decodeURIComponent(encoded);
  } catch {
    throw new Error('Decoded bytes are not valid UTF-8 text.');
  }
}

function requireCrypto(source = globalThis.crypto) {
  if (!source || typeof source.getRandomValues !== 'function') {
    throw new Error('Secure randomness is unavailable. Use a modern browser over HTTPS.');
  }
  return source;
}

export function generateUUID(source = globalThis.crypto) {
  const bytes = requireCrypto(source).getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const h = Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20)].join('-');
}

function secureIndex(length, source) {
  const range = 2 ** 32;
  const limit = range - range % length;
  const buffer = new Uint32Array(1);
  do { source.getRandomValues(buffer); } while (buffer[0] >= limit);
  return buffer[0] % length;
}

export function generatePassword(length, groupNames, source = globalThis.crypto) {
  if (!Number.isInteger(length) || length < 12 || length > 128) {
    throw new Error('Password length must be between 12 and 128.');
  }
  const names = [...new Set(groupNames)];
  if (!names.length || names.some(name => !Object.hasOwn(PASSWORD_GROUPS, name))) {
    throw new Error('Select at least one valid character group.');
  }
  const cryptoSource = requireCrypto(source);
  const groups = names.map(name => PASSWORD_GROUPS[name]);
  const pool = groups.join('');
  // Rejection sampling retains a uniform distribution among valid passwords.
  let password;
  do {
    password = Array.from({ length }, () => pool[secureIndex(pool.length, cryptoSource)]).join('');
  } while (!groups.every(group => [...password].some(char => group.includes(char))));
  return password;
}

export function convertColor(input) {
  const value = input.trim();
  let rgb;
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) {
    const hex = value.slice(1);
    rgb = (hex.length === 3 ? [...hex].map(c => c + c) : hex.match(/../g))
      .map(c => parseInt(c, 16));
  } else {
    const match = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i.exec(value);
    const modern = /^rgb\(\s*(\d{1,3})\s+(\d{1,3})\s+(\d{1,3})\s*\)$/i.exec(value);
    if (!match && !modern) throw new Error('Enter #RGB, #RRGGBB or rgb(0, 128, 255).');
    rgb = (match || modern).slice(1).map(Number);
    if (rgb.some(n => n > 255)) throw new Error('RGB channels must be between 0 and 255.');
  }
  const [r, g, b] = rgb.map(n => n / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const delta = max - min, lightness = (max + min) / 2;
  let hue = 0, saturation = 0;
  if (delta) {
    saturation = delta / (1 - Math.abs(2 * lightness - 1));
    if (max === r) hue = ((g - b) / delta) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
    hue = (hue * 60 + 360) % 360;
  }
  const round = n => Number(n.toFixed(2));
  return {
    hex: '#' + rgb.map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase(),
    rgb: 'rgb(' + rgb.join(', ') + ')',
    hsl: 'hsl(' + (round(hue) % 360) + ', ' + round(saturation * 100) + '%, ' + round(lightness * 100) + '%)'
  };
}

export function diffLines(before, after) {
  const split = text => text === '' ? [] : text.replace(/\r\n/g, '\n').split('\n');
  const a = split(before), b = split(after);
  if (a.length > 1000 || b.length > 1000) throw new Error('Compare up to 1,000 lines per input.');
  // Longest common subsequence; bounded to keep the main thread responsive.
  const width = b.length + 1;
  const dp = new Uint16Array((a.length + 1) * width);
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i * width + j] = a[i] === b[j]
        ? dp[(i + 1) * width + j + 1] + 1
        : Math.max(dp[(i + 1) * width + j], dp[i * width + j + 1]);
    }
  }
  const lines = [];
  let i = 0, j = 0, added = 0, removed = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      lines.push({ type: 'same', text: a[i++] }); j++;
    } else if (i < a.length && (j === b.length || dp[(i + 1) * width + j] >= dp[i * width + j + 1])) {
      lines.push({ type: 'removed', text: a[i++] }); removed++;
    } else {
      lines.push({ type: 'added', text: b[j++] }); added++;
    }
  }
  return { lines, added, removed };
}
