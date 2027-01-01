import {
  formatJson, encodeBase64, decodeBase64, generateUUID,
  generatePassword, convertColor, diffLines
} from './lib/tools.mjs';

const $ = id => document.getElementById(id);
const panels = [...document.querySelectorAll('.panel')];
const navigation = [...document.querySelectorAll('[data-tool]')];
const diffPlaceholder = 'Comparison appears here';
const maxInput = 250000;

function setStatus(panel, message, error = false) {
  const status = panel.querySelector('.status');
  status.textContent = message;
  status.classList.toggle('error', error);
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
    outputElement(tool).textContent = diffPlaceholder;
    delete outputElement(tool).dataset.result;
  } else {
    outputElement(tool).value = '';
  }
  if (tool === 'color') {
    $('color-swatch').style.removeProperty('background-color');
    $('color-swatch').setAttribute('aria-label', 'No color selected');
  }
  panel.querySelector('[data-action="copy"]').disabled = true;
  setStatus(panel, '');
}

function showText(tool, value, message) {
  const panel = $('panel-' + tool);
  outputElement(tool).value = value;
  panel.querySelector('[data-action="copy"]').disabled = false;
  setStatus(panel, message);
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
  if (!result.lines.length) output.textContent = 'Both inputs are empty.';
  output.dataset.result = result.lines.map(line => prefixes[line.type] + line.text).join('\n');
  panel.querySelector('[data-action="copy"]').disabled = !result.lines.length;
  setStatus(panel, '+' + result.added + ' added · −' + result.removed + ' removed');
}

function run(tool, action = 'submit') {
  const panel = $('panel-' + tool);
  clearResult(tool);
  try {
    switch (tool) {
      case 'json': {
        const indent = action === 'minify' ? 0 : Number($('json-indent').value);
        const result = formatJson(readText('json-input'), indent);
        showText(tool, result, 'Valid JSON · ' + result.length + ' characters');
        break;
      }
      case 'base64': {
        const input = readText('base64-input');
        const result = action === 'decode' ? decodeBase64(input) : encodeBase64(input, $('base64-url').checked);
        showText(tool, result, (action === 'decode' ? 'Decoded' : 'Encoded') + ' · ' + result.length + ' characters');
        break;
      }
      case 'uuid': {
        const count = Number($('uuid-count').value);
        if (!Number.isInteger(count) || count < 1 || count > 50) throw new Error('Choose between 1 and 50 UUIDs.');
        showText(tool, Array.from({ length: count }, () => generateUUID()).join('\n'), count + ' UUIDs generated');
        break;
      }
      case 'password': {
        const groups = [...panel.querySelectorAll('input[name="groups"]:checked')].map(input => input.value);
        const result = generatePassword(Number($('password-length').value), groups);
        showText(tool, result, 'Password generated · ' + result.length + ' characters');
        break;
      }
      case 'diff':
        showDiff(diffLines(readText('diff-before'), readText('diff-after')));
        break;
      case 'color': {
        const color = convertColor(readText('color-input'));
        $('color-swatch').style.backgroundColor = color.hex;
        $('color-swatch').setAttribute('aria-label', 'Color preview: ' + color.hex);
        showText(tool, [color.hex, color.rgb, color.hsl].join('\n'), 'Color converted');
        break;
      }
      default: throw new Error('Unknown tool.');
    }
  } catch (error) {
    setStatus(panel, error instanceof Error ? error.message : 'Something went wrong.', true);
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
    setStatus(panel, 'Copied to clipboard');
  } catch {
    // Let the user copy manually if browser clipboard permissions are unavailable.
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
    setStatus(panel, 'Automatic copy unavailable. Copy the selected result manually.', true);
  }
}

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
      case 'copy': void copyResult(tool); break;
      case 'swap':
        // Preserve the result before input clearing.
        if (!panel.querySelector('[data-action="copy"]').disabled) {
          $('base64-input').value = outputElement(tool).value;
          clearResult(tool);
          $('base64-input').focus();
        }
        break;
      case 'clear':
        form.reset();
        clearResult(tool);
        break;
    }
  });
}
