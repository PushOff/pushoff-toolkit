#!/usr/bin/env node
import { createReadStream } from 'node:fs';
import { basename } from 'node:path';
import { parseArgs } from 'node:util';
import { redactText, runChain } from '../lib/workflows.mjs';
import { buildDiagnosticReport, importDiagnostic, importChainRecipe, exportChainRecipe, MAX_IMPORT_BYTES } from '../lib/diagnostics.mjs';

const help = [
  'PushOff Toolkit CLI v0.5.0 (local, no networking)',
  '  pushoff scan [--file FILE] [--rules FILE]',
  '  pushoff chain --recipe RECIPE.json [--file FILE] [--rules FILE]',
  '  pushoff recipe --steps json.format,redact',
  '  pushoff report --format github|jira|ai|json|privacy [--file FILE] [--rules FILE] [--recipe RECIPE.json]',
  '  pushoff report --format ai < report-fields.json',
  'Files: LOG, JSON, ENV, HAR, TXT; without --file read stdin.',
  'Report stdin must be a JSON object of diagnostic fields; --file imports evidence into logs.',
  'Rules file: up to 20 lines key:NAME or prefix:NAME; never actual secrets.',
  'Reports and scan results go to stdout. Review before sharing. Chain output is not necessarily redacted.'
].join('\n')+'\n';

async function readBounded(stream, max) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > max) throw new Error('Input limit');
    chunks.push(chunk);
  }
  return new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks));
}
const readPath = (path, max) => readBounded(createReadStream(path), max);
async function readInput(path) {
  if (path) return importDiagnostic(basename(path),await readPath(path,MAX_IMPORT_BYTES)).text;
  if (process.stdin.isTTY) throw new Error('Provide input');
  return readBounded(process.stdin,MAX_IMPORT_BYTES);
}
async function main() {
  const [command,...args] = process.argv.slice(2);
  if (!command || command === '--help' || command === '-h' || command === 'help') { process.stdout.write(help); return; }
  const specs = {
    file:{type:'string'},rules:{type:'string'},recipe:{type:'string'},format:{type:'string'},steps:{type:'string'}
  };
  const allowed = {scan:['file','rules'],chain:['file','rules','recipe'],recipe:['steps'],report:['file','rules','recipe','format']};
  if (!Object.hasOwn(allowed,command)) throw new Error('Unknown command');
  const {values} = parseArgs({args,options:specs,strict:true,allowPositionals:false});
  if (Object.keys(values).some(key => !allowed[command].includes(key))) throw new Error('Invalid option');
  const rules = values.rules ? await readPath(values.rules,2000) : '';
  let output;
  if (command === 'recipe') {
    output = exportChainRecipe((values.steps || '').split(','));
  } else if (command === 'scan') {
    output = redactText(await readInput(values.file),{rules}).text;
  } else if (command === 'chain') {
    if (!values.recipe) throw new Error('Recipe required');
    const steps = importChainRecipe(await readPath(values.recipe,4096));
    output = runChain(await readInput(values.file),steps,{rules});
  } else {
    const format = values.format || 'github';
    const fields = values.file ? {logs:await readInput(values.file)} : JSON.parse(await readInput());
    const steps = values.recipe ? importChainRecipe(await readPath(values.recipe,4096)) : undefined;
    output = buildDiagnosticReport(fields,format,{rules,steps}).text;
  }
  process.stdout.write(output);
}
main().catch(() => {
  // Do not echo source text, paths, command arguments, or parser errors that can contain secrets.
  process.stderr.write('PushOff: invalid command, input, file, rule, or recipe. Use --help for syntax.\n');
  process.exitCode = 1;
});
