const { app, BrowserWindow, session, shell } = require('electron');
const { join } = require('node:path');
const allowedLinks = new Set([
  'https://github.com/PushOff/pushoff-toolkit',
  'https://github.com/PushOff/pushoff-toolkit/issues',
  'https://github.com/PushOff/pushoff-toolkit/blob/main/LICENSE'
]);
const smoke = process.argv.includes('--smoke-test');

function external(url) {
  if (allowedLinks.has(url)) void shell.openExternal(url);
}
async function createWindow() {
  const win = new BrowserWindow({
    title: 'PushOff Toolkit',
    width: 1360, height: 900, minWidth: 340, minHeight: 450,
    backgroundColor: '#11181f', autoHideMenuBar: true, show: !smoke,
    webPreferences: {
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      webSecurity: true, spellcheck: false, webviewTag: false,
      devTools: !app.isPackaged
    }
  });
  const wc = win.webContents;
  wc.on('will-navigate', (event, url) => { event.preventDefault(); external(url); });
  wc.on('will-redirect', event => event.preventDefault());
  wc.setWindowOpenHandler(({url}) => { external(url); return { action:'deny' }; });
  wc.on('will-attach-webview', event => event.preventDefault());
  await win.loadFile(join(__dirname,'portable.html'));
  if (smoke) {
    const ok = await wc.executeJavaScript(`(() => {
      if (document.querySelectorAll('[data-tool]').length !== 12 || document.getElementById('offline-status').dataset.state !== 'portableReady' || typeof process !== 'undefined') return false;
      document.querySelector('[data-tool="report"]').click();
      document.getElementById('report-logs').value = 'password=synthetic-smoke';
      document.getElementById('report-format').value = 'privacy';
      document.getElementById('form-report').requestSubmit();
      const privacy = JSON.parse(document.getElementById('report-output').value);
      if (privacy.privacy.redacted !== 1 || privacy.fields) return false;
      document.getElementById('report-format').value = 'ai';
      document.getElementById('form-report').requestSubmit();
      const report = document.getElementById('report-output').value;
      return report.includes('[REDACTED_SECRET]') && !report.includes('synthetic-smoke');
    })()`);
    app.exit(ok ? 0 : 1);
  }
}
app.whenReady().then(async () => {
  const ses = session.defaultSession;
  ses.setPermissionRequestHandler((_wc, permission, callback) => callback(permission === 'clipboard-sanitized-write'));
  ses.setPermissionCheckHandler((_wc, permission) => permission === 'clipboard-sanitized-write');
  ses.webRequest.onBeforeRequest((details, callback) => callback({ cancel: !/^(?:file|data|blob):/.test(details.url) }));
  await createWindow();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) void createWindow(); });
}).catch(error => { console.error('Desktop startup failed:', error.message); app.exit(1); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
