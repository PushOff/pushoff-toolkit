// Public CI output: report counts and rule identifiers, not source contents.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const directory = process.argv[2] || 'codeql-results';
const files = readdirSync(directory).filter(name => name.endsWith('.sarif'));
if (!files.length) throw new Error('No SARIF result file');
const counts = Object.create(null);
let total = 0;
for (const name of files) {
  const sarif = JSON.parse(readFileSync(join(directory,name),'utf8'));
  for (const run of sarif.runs ?? []) for (const result of run.results ?? []) {
    total++;
    const rule = result.ruleId || 'unknown';
    counts[rule] = (counts[rule] || 0) + 1;
  }
}
console.log('CodeQL findings: '+total);
for (const [rule,count] of Object.entries(counts)) console.log(rule+': '+count);
