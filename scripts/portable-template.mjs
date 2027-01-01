// Deterministic, dependency-free single-file edition.
export function buildPortable(files, hash) {
  files = Object.fromEntries(Object.entries(files).map(([name,value]) => [name,value.replace(/\r\n?/g, '\n')]));
  const script = ['lib/tools.mjs','lib/i18n.mjs','lib/workflows.mjs','lib/diagnostics.mjs','app.mjs']
    .map(name => files[name].replace(/^import\s+[\s\S]*?\s+from\s+['"][^'"]+['"];\s*/gm,'').replace(/^export\s+/gm,'')).join('\n');
  const css = files['styles.css'];
  if (/<\/script/i.test(script) || /<\/style/i.test(css)) throw new Error('Unsafe closing tag in bundle.');
  const policy = "default-src 'none'; script-src 'sha256-" + hash(script) + "'; style-src 'sha256-" + hash(css) + "'; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
  return files['index.html']
    .replace('<html lang="en">','<html lang="en" data-portable="true">')
    .replace(/(<meta http-equiv="Content-Security-Policy" content=")[^"]+(")/, (_, a, b) => a + policy + b)
    .replace(/  <link rel="(?:manifest|apple-touch-icon|icon)"[^>]*>\n/g,'')
    .replace(/  <meta name="apple-mobile-web-app-capable"[^>]*>\n/g,'')
    .replace('  <link rel="stylesheet" href="./styles.css">','  <style>'+css+'</style>')
    .replace('  <script type="module" src="./app.mjs"></script>\n','')
    .replace('href="./" aria-label=', 'href="#workspace" aria-label=')
    .replace(/<div class="edition-links">[\s\S]*?<\/div>/,'')
    .replace(/<details class="install-help">[\s\S]*?<\/details>/,'')
    .replace('</body>', '<script>'+script+'</script>\n</body>');
}
