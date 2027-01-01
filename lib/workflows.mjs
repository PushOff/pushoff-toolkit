import { formatJson, encodeBase64, decodeBase64, encodeUrlComponent, decodeUrlComponent, decodeJwt } from './tools.mjs';

const WORKFLOW_LIMIT = 250000;
function boundedText(value) {
  if (typeof value !== 'string' || value.length > WORKFLOW_LIMIT) throw new Error('Input is limited to 250,000 characters.');
  return value;
}
export function redactText(input, options = {}) {
  let text = boundedText(input);
  const counts = { secrets: 0, email: 0, ip: 0, cards: 0 };
  const mask = (key, value) => {
    counts[key]++;
    return '[REDACTED_' + value + ']';
  };
  if (options.secrets !== false) {
    const secret = () => mask('secrets', 'SECRET');
    text = text.replace(/-----BEGIN ([A-Z0-9 ]*PRIVATE KEY)-----[\s\S]*?-----END \1-----/g, secret);
    text = text.replace(/\b(Bearer\s+)[A-Za-z0-9._~+\/=-]+/gi, (_, prefix) => prefix + secret());
    text = text.replace(/(\b(?:password|passwd|pwd|secret|api[-_]?key|access[-_]?token|refresh[-_]?token|client[-_]?secret|auth[-_]?token|token)\b["']?\s*[:=]\s*)(?:"((?:\\.|[^"\\\r\n])*)"|'((?:\\.|[^'\\\r\n])*)'|([^\s,;&<>"'\[\]{}]+))/gi, (whole, prefix, double, single, bare) => {
      const value = double ?? single ?? bare;
      if (!value || /^\[REDACTED_[A-Z]+\]$/.test(value)) return whole;
      const quote = double !== undefined ? '"' : single !== undefined ? "'" : '';
      return prefix + quote + secret() + quote;
    });
    text = text.replace(/\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-(?:proj-)?[A-Za-z0-9_-]{20,}|AKIA[A-Z0-9]{16}|xox[baprs]-[A-Za-z0-9-]{10,})\b/g, secret);
    text = text.replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, secret);
  }
  if (options.email !== false) text = text.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,63}\b/gi, () => mask('email', 'EMAIL'));
  if (options.ip !== false) text = text.replace(/(?<![\d.])(?:\d{1,3}\.){3}\d{1,3}(?![\d.])/g, value => value.split('.').every(part => Number(part) <= 255) ? mask('ip', 'IP') : value);
  if (options.cards !== false) text = text.replace(/(?<!\d)(?:\d[ -]?){12,18}\d(?!\d)/g, value => {
    const digits = value.replace(/\D/g, '');
    let sum = 0;
    for (let i = 0; i < digits.length; i++) {
      let n = Number(digits[digits.length - i - 1]);
      if (i % 2) { n *= 2; if (n > 9) n -= 9; }
      sum += n;
    }
    return sum % 10 === 0 && !/^(\d)\1+$/.test(digits) ? mask('cards','CARD') : value;
  });
  return { text, counts, total: Object.values(counts).reduce((a,b) => a+b, 0) };
}

const CHAIN_FUNCTIONS = Object.freeze({
  'json.format': text => formatJson(text, 2),
  'json.minify': text => formatJson(text, 0),
  'base64.encode': text => encodeBase64(text),
  'base64.decode': decodeBase64,
  'url.encode': text => encodeUrlComponent(text, false),
  'url.decode': text => decodeUrlComponent(text, false),
  'jwt.inspect': text => JSON.stringify(decodeJwt(text), null, 2),
  'redact': text => redactText(text).text,
  'trim': text => text.trim(),
  'lines': text => text.replace(/\r\n?/g, '\n')
});
export const CHAIN_STEPS = Object.freeze(Object.keys(CHAIN_FUNCTIONS));
export function runChain(input, steps) {
  let result = boundedText(input);
  if (!Array.isArray(steps) || steps.length < 1 || steps.length > 8 || steps.some(step => !Object.hasOwn(CHAIN_FUNCTIONS, step))) throw new Error('Invalid chain.');
  for (let i = 0; i < steps.length; i++) {
    try { result = boundedText(CHAIN_FUNCTIONS[steps[i]](result)); }
    catch { const error = new Error('Chain step failed.'); error.step = i + 1; throw error; }
  }
  return result;
}
export const REPORT_FIELDS = Object.freeze(['title','environment','repro','expected','actual','logs']);
export function makeBugReport(fields, headings = {}) {
  let total = 0, size = 0;
  const sanitized = REPORT_FIELDS.map(key => {
    const value = boundedText(fields[key] ?? '');
    size += value.length;
    if (size > WORKFLOW_LIMIT) throw new Error('Input is limited to 250,000 characters.');
    const result = redactText(value);
    total += result.total;
    // Indented blocks keep logs and arbitrary pasted Markdown inert.
    return '## ' + (headings[key] ?? key) + '\n\n' + (result.text.trim() ? result.text.replace(/\r\n?/g, '\n').split('\n').map(line => '    ' + line).join('\n') : '—');
  });
  return { text: sanitized.join('\n\n') + '\n', total };
}
