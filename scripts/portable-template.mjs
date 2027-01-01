// Deterministic, dependency-free single-file edition. Only checked-in source files
// are accepted by the build script; this is not a general-purpose HTML sanitizer.
function replaceBuildMarker(text, marker, replacement = '') {
  const offset = text.indexOf(marker);
  if (offset < 0 || text.indexOf(marker, offset + marker.length) >= 0) throw new Error('Missing or duplicated portable build marker.');
  return text.slice(0,offset) + replacement + text.slice(offset+marker.length);
}
function removeBuildSection(text,start,end) {
  const offset = text.indexOf(start);
  const close = text.indexOf(end,offset+start.length);
  if (offset < 0 || close < 0) throw new Error('Missing portable build section.');
  return text.slice(0,offset)+text.slice(close+end.length);
}
export function buildPortable(files, hash) {
  files = Object.fromEntries(Object.entries(files).map(([name,value]) => [name,value.replace(/\r\n?/g, '\n')]));
  const script = ['lib/tools.mjs','lib/i18n.mjs','lib/workflows.mjs','lib/diagnostics.mjs','app.mjs']
    .map(name => files[name].replace(/^import\s+[\s\S]*?\s+from\s+['"][^'"]+['"];\s*/gm,'').replace(/^export\s+/gm,'')).join('\n');
  const css = files['styles.css'];
  if (script.toLowerCase().includes('</script') || css.toLowerCase().includes('</style')) throw new Error('Unsafe closing tag in bundle.');
  const policy = "default-src 'none'; script-src 'sha256-" + hash(script) + "'; style-src 'sha256-" + hash(css) + "'; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
  let html = files['index.html'];
  const policyLine = html.split('\n').find(line => line.startsWith('  <meta http-equiv="Content-Security-Policy" content="'));
  if (!policyLine) throw new Error('Missing policy.');
  html = replaceBuildMarker(html,policyLine,'  <meta http-equiv="Content-Security-Policy" content="'+policy+'">');
  for (const marker of [
    '  <link rel="manifest" href="./manifest.webmanifest">\n',
    '  <link rel="apple-touch-icon" href="./icons/apple-touch-icon.png">\n',
    '  <link rel="icon" href="./icons/icon-192.png" type="image/png">\n',
    '  <meta name="apple-mobile-web-app-capable" content="yes">\n',
    '  <script type="module" src="./app.mjs"></script>\n'
  ]) html = replaceBuildMarker(html,marker);
  html = replaceBuildMarker(html,'<html lang="en">','<html lang="en" data-portable="true">');
  html = replaceBuildMarker(html,'  <link rel="stylesheet" href="./styles.css">','  <style>'+css+'</style>');
  html = replaceBuildMarker(html,'href="./" aria-label=','href="#workspace" aria-label=');
  html = removeBuildSection(html,'<div class="edition-links">','</div>');
  html = removeBuildSection(html,'<details class="install-help">','</details>');
  return replaceBuildMarker(html,'</body>','<script>'+script+'</script>\n</body>');
}
