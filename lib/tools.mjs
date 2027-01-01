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

/** Percent-encode a URL component (not an entire URL). */
export function encodeUrlComponent(value, formMode = false) {
  try {
    const encoded = encodeURIComponent(value);
    return formMode ? encoded.replace(/%20/g, '+') : encoded;
  } catch {
    throw new Error('Input contains invalid Unicode.');
  }
}

export function decodeUrlComponent(value, formMode = false) {
  try {
    return decodeURIComponent(formMode ? value.replace(/\+/g, ' ') : value);
  } catch {
    throw new Error('Invalid percent encoding or UTF-8.');
  }
}

/** Decode the JSON of a compact signed JWT. Does NOT verify, validate, or decrypt it. */
export function decodeJwt(value) {
  const segments = value.trim().split('.');
  if (segments.length !== 3 ||
      !segments.slice(0, 2).every(part => /^[A-Za-z0-9_-]+$/.test(part)) ||
      !/^[A-Za-z0-9_-]*$/.test(segments[2]) || segments[2].length % 4 === 1) {
    throw new Error('Enter a three-part compact JWT (header.payload.signature).');
  }
  try {
    const [header, payload] = segments.slice(0, 2).map(part => JSON.parse(decodeBase64(part)));
    if (!header || typeof header !== 'object' || Array.isArray(header) ||
        !payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new Error('Expected JSON objects.');
    }
    return { header, payload };
  } catch {
    throw new Error('JWT header or payload is not a valid JSON object.');
  }
}

function timestampUnit(unit) {
  if (unit !== 'seconds' && unit !== 'milliseconds') throw new Error('Choose seconds or milliseconds.');
  return unit;
}

/** Exact millisecond conversion without floating-point rounding of fractional seconds. */
export function unixToIso(value, unit = 'seconds') {
  timestampUnit(unit);
  const input = String(value).trim();
  const match = unit === 'seconds' ? /^(-?)(\d{1,16})(?:\.(\d{1,3}))?$/.exec(input)
    : /^(-?)(\d{1,16})$/.exec(input);
  if (!match) throw new Error('Enter an integer timestamp or seconds with up to 3 decimal places.');
  const [, sign, whole, fraction = ''] = match;
  const magnitude = unit === 'seconds' ? BigInt(whole) * 1000n + BigInt(fraction.padEnd(3, '0')) : BigInt(whole);
  const milliseconds = sign === '-' ? -magnitude : magnitude;
  if (milliseconds < -8640000000000000n || milliseconds > 8640000000000000n) {
    throw new Error('Timestamp is outside the supported date range.');
  }
  return new Date(Number(milliseconds)).toISOString();
}

/** Require an ISO date/time with an explicit UTC or numeric timezone. */
export function isoToUnix(value, unit = 'seconds') {
  timestampUnit(unit);
  const text = String(value).trim();
  const match = /^(\d{4}|[+-]\d{6})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?(Z|[+-]\d{2}:\d{2})$/.exec(text);
  if (!match) throw new Error('Enter an ISO date with timezone, e.g. 2027-01-01T00:00:00Z.');
  const [, yearText, monthText, dayText, hour, minute, second, , zone] = match;
  const year = Number(yearText), month = Number(monthText), day = Number(dayText);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > days[month - 1] ||
      +hour > 23 || +minute > 59 || +second > 59 ||
      (zone !== 'Z' && (+zone.slice(1, 3) > 23 || +zone.slice(4, 6) > 59))) {
    throw new Error('Invalid ISO calendar date or time.');
  }
  const time = Date.parse(text);
  if (!Number.isFinite(time)) throw new Error('Timestamp is outside the supported date range.');
  if (unit === 'milliseconds') return String(time);
  const absolute = BigInt(Math.abs(time));
  const seconds = absolute / 1000n;
  const remainder = absolute % 1000n;
  const fraction = remainder ? '.' + String(remainder).padStart(3, '0').replace(/0+$/, '') : '';
  return (time < 0 ? '-' : '') + seconds + fraction;
}
