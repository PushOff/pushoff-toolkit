# PushOff Toolkit Desktop

The same 12 tools (including Smart Diagnostics) and eight languages, packaged as a local Electron application. No server, no account, no network requests from the renderer. Explicit GitHub documentation links open your browser.

## Downloads

Open [Desktop builds](https://github.com/PushOff/pushoff-toolkit/actions/workflows/desktop.yml), select a successful **main** run and download the archive for your operating system and CPU from Artifacts (GitHub login may be required). Extract the entire archive before starting the executable, not just one file. Windows x64, macOS arm64/x64, and Linux x64 are targeted. These are portable bundles, not installers, and artifacts expire after 30 days. Builds are unsigned/not notarized; operating-system trust warnings may appear. Do not ignore security warnings for untrusted downloads.

## Build from source

From the repository root, using Node.js 22+:

```sh
node scripts/build-portable.mjs
node -e "require('node:fs').copyFileSync('portable.html','desktop/portable.html')"
cd desktop
npm install
npm start
npm run package
```

Electron and the packager are pinned direct development dependencies; npm resolves transitive dependencies. The ASAR build-time glob dependency is overridden to a patched version; the desktop CI verifies packaging. The desktop runtime contains the generated offline HTML, not a remote website. Updates are manual: download a newer build or build from source.

On Linux the distribution must support Chromium's sandbox. If startup reports a sandbox configuration error, use the distribution's supported sandbox configuration; do not start the app with sandboxing disabled. The CI runner configures Electron's sandbox helper for its smoke test only.
