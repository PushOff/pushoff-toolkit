import {
  formatJson, encodeBase64, decodeBase64, generateUUID, generatePassword,
  convertColor, diffLines, encodeUrlComponent, decodeUrlComponent, decodeJwt, unixToIso, isoToUnix
} from './lib/tools.mjs';
import { translate, translateError, detectLanguage, isSupportedLanguage } from './lib/i18n.mjs';

import { redactText, runChain, CHAIN_STEPS, parseSecretRules } from './lib/workflows.mjs';

import { MAX_IMPORT_BYTES, DIAGNOSTIC_FIELDS, buildDiagnosticReport, importDiagnostic, exportChainRecipe, importChainRecipe } from './lib/diagnostics.mjs';

const $ = id => document.getElementById(id);
const panels = [...document.querySelectorAll('.panel')];
const navigation = [...document.querySelectorAll('[data-tool]')];
const maxInput = 250000;
const statuses = new WeakMap();
let language = detectLanguage(navigator.languages?.length ? navigator.languages : navigator.language);
try {
  const saved = localStorage.getItem('pushoff-language');
  if (isSupportedLanguage(saved)) language = saved;
} catch { /* Storage may be disabled; language still works for this tab. */ }
const t = (key, ...args) => translate(language, key, ...args);
let offlineState = 'offlineCheck';

function renderStatus(panel) {
  const state = statuses.get(panel);
  const status = panel.querySelector('.status');
  status.textContent = !state ? '' : state.errorMessage
    ? translateError(language, state.errorMessage) : t(state.key, ...state.args);
  status.classList.toggle('error', Boolean(state?.error));
}
function setStatus(panel, key, args = [], error = false) {
  if (!key) statuses.delete(panel);
  else statuses.set(panel, { key, args, error });
  renderStatus(panel);
}
function setError(panel, error, tool) {
  if (tool === 'json' && error instanceof SyntaxError) setStatus(panel, 'invalidJson', [], true);
  else {
    statuses.set(panel, { error: true, errorMessage: error instanceof URIError ? 'Input contains invalid Unicode.' : (error instanceof Error && error.message ? error.message : 'Something went wrong.') });
    renderStatus(panel);
  }
}
function outputElement(tool) { return $(tool + '-output'); }

function readText(id) {
  const text = $(id).value;
  if (text.length > maxInput) throw new Error('Input is limited to 250,000 characters.');
  return text;
}

function clearResult(tool) {
  const panel = $('panel-' + tool);
  if (tool === 'diff') {
    outputElement(tool).textContent = t('diffPlaceholder');
    delete outputElement(tool).dataset.result;
  } else outputElement(tool).value = '';
  if (tool === 'color') {
    $('color-swatch').style.removeProperty('background-color');
    delete $('color-swatch').dataset.color;
    $('color-swatch').setAttribute('aria-label', t('noColor'));
  }
  panel.querySelector('[data-action="copy"]').disabled = true;
  if (tool === 'report') panel.querySelector('[data-action="download-report"]').disabled = true;
  setStatus(panel, '');
}

function showText(tool, value, key, args = []) {
  const panel = $('panel-' + tool);
  outputElement(tool).value = value;
  panel.querySelector('[data-action="copy"]').disabled = false;
  if (tool === 'report') panel.querySelector('[data-action="download-report"]').disabled = false;
  setStatus(panel, key, args);
}

function showDiff(result) {
  const panel = $('panel-diff');
  const output = outputElement('diff');
  const prefixes = { same: '  ', added: '+ ', removed: '− ' };
  const fragment = document.createDocumentFragment();
  for (const line of result.lines) {
    const span = document.createElement('span');
    span.className = line.type;
    span.textContent = prefixes[line.type] + line.text;
    fragment.append(span);
  }
  output.replaceChildren(fragment);
  if (!result.lines.length) output.textContent = t('emptyDiff');
  output.dataset.result = result.lines.map(line => prefixes[line.type] + line.text).join('\n');
  panel.querySelector('[data-action="copy"]').disabled = !result.lines.length;
  setStatus(panel, 'diffStatus', [result.added, result.removed]);
}

let selectedSteps = ['base64.decode', 'json.format'];
const stepLabels = {
  'json.format': ['json','format'], 'json.minify': ['json','minify'],
  'base64.encode': ['base64','encode'], 'base64.decode': ['base64','decode'],
  'url.encode': ['url','encode'], 'url.decode': ['url','decode'],
  'jwt.inspect': ['jwt'], redact: ['privacyTool'], trim: ['trimStep'], lines: ['linesStep']
};
let sharedRules = '';
const RECIPE_STORAGE = 'pushoff-chain-recipe-v1';
function updateRules(value) {
  sharedRules = value;
  for (const id of ['privacy-rules','report-rules']) $(id).value = value;
  for (const tool of ['privacy','chain','report']) clearResult(tool);
}
for (const id of ['privacy-rules','report-rules']) $(id).addEventListener('input', () => updateRules($(id).value));
function downloadLocal(text, name, mime) {
  const blob = new Blob([text],{type:mime});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function readLocalFile(file, limit) {
  if (!file || file.size > limit) throw new Error('File limit');
  return new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
}
for (const [tool,target] of [['privacy','privacy-input'],['chain','chain-input'],['report','report-logs']]) {
  const input = $(tool+'-file');
  input.addEventListener('change',async () => {
    const file = input.files[0]; if (!file) return;
    try {
      const source = await readLocalFile(file,MAX_IMPORT_BYTES);
      if (input.files[0] !== file) return;
      const result = importDiagnostic(file.name,source);
      $(target).value = result.text;
      clearResult(tool);
      setStatus($('panel-'+tool),result.omitted?'importHarDone':'importDone');
    } catch { if (input.files[0] === file) setStatus($('panel-'+tool),'importFailed',[],true); }
    finally { if (input.files[0] === file) input.value = ''; }
  });
}
function applyRecipe(recipe) {
  selectedSteps = importChainRecipe(recipe);
  clearResult('chain'); clearResult('report'); renderChainSteps();
  setStatus($('panel-chain'),'recipeLoaded');
}
$('recipe-file').addEventListener('change',async () => {
  const input = $('recipe-file'), file = input.files[0]; if (!file) return;
  try {
    const source = await readLocalFile(file,4096);
    if (input.files[0] === file) applyRecipe(source);
  } catch { if (input.files[0] === file) setStatus($('panel-chain'),'recipeFailed',[],true); }
  finally { if (input.files[0] === file) input.value = ''; }
});
function recipeAction(action) {
  const panel = $('panel-chain');
  try {
    if (action === 'save-recipe') {
      localStorage.setItem(RECIPE_STORAGE,exportChainRecipe(selectedSteps)); setStatus(panel,'recipeSaved');
    } else if (action === 'load-recipe') applyRecipe(localStorage.getItem(RECIPE_STORAGE));
    else if (action === 'forget-recipe') { localStorage.removeItem(RECIPE_STORAGE); setStatus(panel,'recipeForgot'); }
    else downloadLocal(exportChainRecipe(selectedSteps),'pushoff-chain.json','application/json');
  } catch { setStatus(panel,'recipeFailed',[],true); }
}

function renderChainSteps() {
  const container = $('chain-steps');
  const fragment = document.createDocumentFragment();
  selectedSteps.forEach((value, index) => {
    const row = document.createElement('div');
    row.className = 'chain-row';
    const select = document.createElement('select');
    select.setAttribute('aria-label', t('stepNumber', index + 1));
    for (const step of CHAIN_STEPS) {
      const option = document.createElement('option');
      option.value = step;
      option.textContent = stepLabels[step].map(key => t(key)).join(' · ');
      select.append(option);
    }
    select.value = value;
    select.addEventListener('change', () => { selectedSteps[index] = select.value; clearResult('chain'); clearResult('report'); });
    const controls = document.createElement('div');
    controls.className = 'chain-controls';
    for (const [key, symbol, disabled, change] of [
      ['moveUp','↑',index === 0, () => { [selectedSteps[index-1], selectedSteps[index]] = [selectedSteps[index], selectedSteps[index-1]]; }],
      ['moveDown','↓',index === selectedSteps.length-1, () => { [selectedSteps[index+1], selectedSteps[index]] = [selectedSteps[index], selectedSteps[index+1]]; }],
      ['removeStep','×',selectedSteps.length === 1, () => { selectedSteps.splice(index,1); }]
    ]) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = symbol; b.title = t(key); b.setAttribute('aria-label', t(key) + ': ' + t('stepNumber', index+1)); b.disabled = disabled;
      b.addEventListener('click', () => { change(); clearResult('chain'); clearResult('report'); renderChainSteps(); });
      controls.append(b);
    }
    row.append(select, controls); fragment.append(row);
  });
  container.replaceChildren(fragment);
  $('panel-chain').querySelector('[data-action="add-step"]').disabled = selectedSteps.length >= 8;
}

function run(tool, action = 'submit') {
  const panel = $('panel-' + tool);
  clearResult(tool);
  try {
    switch (tool) {
      case 'json': {
        const indent = action === 'minify' ? 0 : Number($('json-indent').value);
        const result = formatJson(readText('json-input'), indent);
        showText(tool, result, 'validJson', [result.length]);
        break;
      }
      case 'base64': {
        const input = readText('base64-input');
        const result = action === 'decode' ? decodeBase64(input) : encodeBase64(input, $('base64-url').checked);
        showText(tool, result, action === 'decode' ? 'decoded' : 'encoded', [result.length]);
        break;
      }
      case 'uuid': {
        const count = Number($('uuid-count').value);
        if (!Number.isInteger(count) || count < 1 || count > 50) throw new Error('Choose between 1 and 50 UUIDs.');
        showText(tool, Array.from({ length: count }, () => generateUUID()).join('\n'), 'uuidGenerated', [count]);
        break;
      }
      case 'password': {
        const groups = [...panel.querySelectorAll('input[name="groups"]:checked')].map(input => input.value);
        const result = generatePassword(Number($('password-length').value), groups);
        showText(tool, result, 'passwordGenerated', [result.length]);
        break;
      }
      case 'diff':
        showDiff(diffLines(readText('diff-before'), readText('diff-after')));
        break;
      case 'color': {
        const color = convertColor(readText('color-input'));
        $('color-swatch').style.backgroundColor = color.hex;
        $('color-swatch').dataset.color = color.hex;
        $('color-swatch').setAttribute('aria-label', t('colorPreview', color.hex));
        showText(tool, [color.hex, color.rgb, color.hsl].join('\n'), 'colorConverted');
        break;
      }
      case 'jwt': {
        const token = decodeJwt(readText('jwt-input'));
        showText(tool, JSON.stringify(token, null, 2), 'jwtDecoded');
        break;
      }
      case 'url': {
        const input = readText('url-input'), formMode = $('url-form').checked;
        const result = action === 'decode' ? decodeUrlComponent(input, formMode) : encodeUrlComponent(input, formMode);
        showText(tool, result, action === 'decode' ? 'decoded' : 'encoded', [result.length]);
        break;
      }
      case 'unix': {
        const input = readText('unix-input'), unit = $('unix-unit').value;
        const result = action === 'to-unix' ? isoToUnix(input, unit) : unixToIso(input, unit);
        showText(tool, result, 'unixConverted');
        break;
      }
      case 'privacy': {
        const options = Object.fromEntries(['secrets','email','ip','cards'].map(key => [key, $('privacy-'+key).checked]));
        options.rules = sharedRules;
        const result = redactText(readText('privacy-input'), options);
        showText(tool, result.text, 'redactStatus', [result.total, ...Object.values(result.counts)]);
        break;
      }
      case 'chain': {
        parseSecretRules(sharedRules);
        const result = runChain(readText('chain-input'), selectedSteps, {rules:sharedRules});
        showText(tool, result, 'chainDone', [selectedSteps.length]);
        break;
      }
      case 'report': {
        const fields = Object.fromEntries(DIAGNOSTIC_FIELDS.map(key => [key, readText('report-'+key)]));
        const result = buildDiagnosticReport(fields, $('report-format').value, {rules:sharedRules, steps:$('report-use-chain').checked ? selectedSteps : undefined});
        showText(tool, result.text, 'reportDone', [result.total]);
        break;
      }
      default: throw new Error('Unknown tool.');
    }
  } catch (error) {
    if (error.message === 'Invalid secret rules.') setStatus(panel,'rulesInvalid',[],true);
    else if (error.step) setStatus(panel, 'chainFailed', [error.step], true);
    else if (['privacy','chain','report'].includes(tool)) setStatus(panel,'diagnosticError',[],true);
    else setError(panel, error, tool);
  }
}

function selectTool(tool) {
  for (const panel of panels) panel.hidden = panel.id !== 'panel-' + tool;
  for (const button of navigation) button.setAttribute('aria-pressed', String(button.dataset.tool === tool));
}
for (const button of navigation) button.addEventListener('click', () => selectTool(button.dataset.tool));

function example(tool) {
  switch (tool) {
    case 'json': $('json-input').value = '{"project":"PushOff","openSource":true,"tools":["JSON","Base64","UUID"]}'; break;
    case 'base64': $('base64-input').value = 'Hello, world! Привет! 🌍'; break;
    case 'diff':
      $('diff-before').value = 'name: PushOff\nversion: 0.1.0\nstatus: draft';
      $('diff-after').value = 'name: PushOff\nversion: 0.2.0\nstatus: published';
      break;
    case 'color': $('color-input').value = '#70E2AE'; break;
    case 'jwt':
      // An intentionally fabricated example, not a valid signed token.
      $('jwt-input').value = [encodeBase64('{"alg":"HS256","typ":"JWT"}', true), encodeBase64('{"sub":"example","name":"Demo"}', true), 'AA'].join('.');
      break;
    case 'url': $('url-input').value = 'hello world / Привет + ?'; break;
    case 'unix': $('unix-input').value = $('unix-unit').value === 'seconds' ? '1700000000.123' : '1700000000123'; break;
    case 'privacy': $('privacy-input').value = 'email=demo@example.test\npassword=example-only\nServer: 192.0.2.1\nAuthorization: Bearer synthetic-token'; break;
    case 'chain':
      selectedSteps = ['base64.decode','json.format','redact'];
      $('chain-input').value = encodeBase64('{"email":"demo@example.test","status":"failed"}');
      clearResult('report'); renderChainSteps(); break;
    case 'report':
      for (const key of DIAGNOSTIC_FIELDS) $('report-'+key).value = '';
      $('report-use-chain').checked = false;
      for (const [key,value] of Object.entries({title:'Example request fails',environment:'Toolkit demo',repro:'1. Open example\n2. Run request',expected:'Success',actual:'Timeout',logs:'email=demo@example.test\npassword=example-only'})) $('report-'+key).value = value;
      break;
    default: return;
  }
  run(tool);
}

async function copyResult(tool) {
  const panel = $('panel-' + tool);
  const output = outputElement(tool);
  const text = tool === 'diff' ? output.dataset.result : output.value;
  if (text == null) return;
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(text);
    setStatus(panel, 'copied');
  } catch {
    output.focus();
    if (tool === 'diff') {
      const selection = window.getSelection();
      if (selection) {
        const range = document.createRange();
        range.selectNodeContents(output);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    } else output.select();
    setStatus(panel, 'manualCopy', [], true);
  }
}

function applyLanguage() {
  document.documentElement.lang = language;
  document.title = t('pageTitle');
  $('language').value = language;
  for (const element of document.querySelectorAll('[data-i18n]')) element.textContent = t(element.dataset.i18n);
  for (const element of document.querySelectorAll('[data-i18n-placeholder]')) element.placeholder = t(element.dataset.i18nPlaceholder);
  for (const element of document.querySelectorAll('[data-i18n-aria]')) element.setAttribute('aria-label', t(element.dataset.i18nAria));
  for (const panel of panels) renderStatus(panel);
  const diff = outputElement('diff');
  if (diff.dataset.result == null) diff.textContent = t('diffPlaceholder');
  else if (diff.dataset.result === '') diff.textContent = t('emptyDiff');
  const swatch = $('color-swatch');
  swatch.setAttribute('aria-label', swatch.dataset.color ? t('colorPreview', swatch.dataset.color) : t('noColor'));
  $('offline-status').textContent = t(offlineState);
  renderChainSteps();
}
$('language').addEventListener('change', () => {
  language = isSupportedLanguage($('language').value) ? $('language').value : 'en';
  try { localStorage.setItem('pushoff-language', language); } catch { /* Optional preference only. */ }
  applyLanguage();
});

for (const panel of panels) {
  const tool = panel.id.slice('panel-'.length);
  const form = panel.querySelector('form');
  form.addEventListener('submit', event => { event.preventDefault(); run(tool); });
  form.addEventListener('input', event => {
    if (event.target !== outputElement(tool)) clearResult(tool);
  });
  panel.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    switch (button.dataset.action) {
      case 'example': example(tool); break;
      case 'minify': run(tool, 'minify'); break;
      case 'decode': run(tool, 'decode'); break;
      case 'to-unix': run(tool, 'to-unix'); break;
      case 'now':
        $('unix-input').value = isoToUnix(new Date().toISOString(), $('unix-unit').value);
        run(tool);
        break;
      case 'copy': void copyResult(tool); break;
      case 'swap':
        if (!panel.querySelector('[data-action="copy"]').disabled) {
          $(tool + '-input').value = outputElement(tool).value;
          clearResult(tool);
          $(tool + '-input').focus();
        }
        break;
      case 'save-recipe': case 'load-recipe': case 'forget-recipe': case 'export-recipe':
        recipeAction(button.dataset.action); break;
      case 'download-report': {
        const format = $('report-format').value;
        const ext = ['json','privacy'].includes(format) ? 'json' : format === 'jira' ? 'txt' : 'md';
        try { downloadLocal($('report-output').value,'pushoff-'+format+'-report.'+ext,'text/plain;charset=utf-8'); }
        catch { setStatus(panel,'diagnosticError',[],true); }
        break;
      }
      case 'add-step':
        if (selectedSteps.length < 8) { selectedSteps.push('trim'); clearResult(tool); clearResult('report'); renderChainSteps(); }
        break;
      case 'clear':
        form.reset();
        if (tool === 'privacy' || tool === 'report') $('privacy-rules').value = $('report-rules').value = sharedRules;
        if (tool === 'chain') { selectedSteps = ['base64.decode','json.format']; clearResult('report'); renderChainSteps(); }
        clearResult(tool);
        break;
    }
  });
}

function updateOfflineState(key) {
  offlineState = key;
  $('offline-status').textContent = t(key);
  $('offline-status').dataset.state = key;
}
async function prepareOffline() {
  if (document.documentElement.dataset.portable === 'true') { updateOfflineState('portableReady'); return; }
  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    updateOfflineState('offlineUnavailable');
    return;
  }
  try {
    const registration = await navigator.serviceWorker.register('./sw.js', { scope: './' });
    const check = () => {
      if (registration.waiting && navigator.serviceWorker.controller) updateOfflineState('offlineUpdate');
      else if (registration.active) updateOfflineState('offlineReady');
    };
    const watch = () => {
      const worker = registration.installing;
      if (!worker) return;
      worker.addEventListener('statechange', () => {
        if (worker.state === 'redundant' && !registration.active) updateOfflineState('offlineUnavailable');
        else check();
      });
    };
    registration.addEventListener('updatefound', watch);
    watch();
    check();
    await navigator.serviceWorker.ready;
    check();
  } catch { updateOfflineState('offlineUnavailable'); }
}
applyLanguage();
void prepareOffline();
