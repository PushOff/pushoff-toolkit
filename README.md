# PushOff Toolkit

Free, privacy-first, mobile-friendly developer tools. The web edition needs no registration, analytics, backend, or third-party runtime dependencies.

**[Open the live toolkit](https://pushoff.github.io/pushoff-toolkit/)** · [Source and issues](https://github.com/PushOff/pushoff-toolkit/issues)

## Editions

- **[Web / PWA](https://pushoff.github.io/pushoff-toolkit/)** — responsive layout for phones, tablets, laptops and large monitors.
- **[Portable HTML](https://pushoff.github.io/pushoff-toolkit/portable.html)** — download the single HTML file using the link in the web app, then open it locally without a server or connection.
- **[Desktop builds](https://github.com/PushOff/pushoff-toolkit/actions/workflows/desktop.yml)** — unpackaged-installation-free Electron bundles for Windows x64, macOS arm64/x64 and Linux x64. Choose a successful main run and download its artifact. See [desktop instructions](desktop/README.md).

## Install and use offline

Open the [live toolkit](https://pushoff.github.io/pushoff-toolkit/) once while online. Wait for **Offline ready**. On iPhone, use Safari’s Share menu → Add to Home Screen → Open as Web App → Add. For other browsers, use the install option when available. Open the installed app while online once to initialize its own cache, then try it in airplane mode. The browser may evict cached files or restrict offline mode; a first visit requires a network connection. To receive a prepared update, close all open toolkit tabs and reopen it.

The interface is available in eight languages: English, Русский (Russian), Español (Spanish), Deutsch (German), Français (French), Português do Brasil (Brazilian Portuguese), Українська (Ukrainian), and 简体中文 (Simplified Chinese). The app chooses a supported language from your browser preferences on first use; you can change it in the header. All translations are bundled locally and work offline.

## Tools

| Tool | Features |
| --- | --- |
| JSON Formatter | Validate, format with 2 or 4 spaces, or minify JSON. |
| Base64 | Encode UTF-8 text, including Unicode; decode standard and URL-safe Base64. |
| UUID Generator | Generate 1–50 random version 4 UUIDs. |
| Password Generator | Choose character groups and a length of 12–128 using Web Crypto secure randomness. |
| Text Diff | Line-level comparison with added/deleted lines; up to 1,000 lines per input. |
| Color Converter | Convert HEX and decimal RGB colors to HEX, RGB and HSL. |
| JWT Decoder | Inspect compact JWT header and JSON payload locally, without signature verification or claims validation. |
| URL Encoder | Encode/decode URL components; optional form mode for spaces. |
| Unix Time | Convert Unix seconds or milliseconds to ISO UTC and ISO dates with explicit timezones to Unix time. |
| Privacy Scanner | Local file import, built-in redaction and bounded custom field/prefix rules. |
| Tool Chains | Run up to eight ordered transformations; save locally or exchange JSON recipes containing only operation IDs. |
| Smart Diagnostics | Import evidence and generate GitHub Markdown, Jira plain text, AI debug Markdown, diagnostic JSON and privacy-count JSON. |

## Smart Diagnostics workflow (v0.5.0)

1. Import a local UTF-8 LOG, JSON, ENV, HAR or TXT file (maximum 2 MiB; text 250,000 characters). A HAR imports a limited request summary containing standard HTTP methods, numeric response status, duration and size, **never** URLs, cookies, headers or request/response bodies. Import replaces the selected input.
2. Configure optional custom rules in the scanner or diagnostics panel: one `key:MY_FIELD` or `prefix:demo_` per line. Use names or prefixes, not actual secrets. Up to 20 rules; arbitrary regex and executable code are not supported. Rules are session-only.
3. Build an ordered chain if necessary (for example Base64 decode → JSON format → redact). Save one recipe locally or export/import its JSON. An exported recipe contains only schema version and allowlisted operation IDs, not user data, custom rules, input, filenames or results. Import never runs it automatically.
4. Fill reproduction steps, expected and actual behavior, optional repository/version, stack trace, code locations, minimal example, constraints, verification and acceptance criteria. Optionally apply the current chain to logs before final scanning.
5. Choose GitHub Markdown, Jira plain text, AI Debug Markdown, machine-readable JSON or privacy-count JSON. Review and copy/download the report explicitly. Export headings are standardized in English; UI remains localized. Nothing is posted to any service.

## Command-line edition

Requires Node.js 20+; no runtime dependencies. From the repository directory:

```sh
node cli/pushoff.mjs --help
node cli/pushoff.mjs scan --file demo.log
node cli/pushoff.mjs recipe --steps base64.decode,redact > recipe.json
node cli/pushoff.mjs chain --recipe recipe.json --file demo.txt
node cli/pushoff.mjs report --format ai --file demo.log > report.md
node cli/pushoff.mjs report --format github < report-fields.json
```

The optional `--rules rules.txt` loads field/prefix rules; `report --recipe recipe.json` transforms logs before redaction. Report JSON input fields are title, repository, environment, repro, expected, actual, logs, stack, files, minimal, constraints, verification and acceptance (all strings). The CLI never submits reports or runs verification commands. Review output before sharing; chain output may contain unredacted data.

## Security

Read [SECURITY.md](SECURITY.md) for the threat model, limitations, and responsible disclosure. [Security analysis](https://github.com/PushOff/pushoff-toolkit/actions/workflows/security.yml) runs GitHub CodeQL and checks desktop npm advisory metadata. No independent human audit or certification has been completed.

## Run locally

Clone the repository and serve it with any static HTTP server. For example:

```sh
git clone https://github.com/PushOff/pushoff-toolkit.git
cd pushoff-toolkit
python3 -m http.server 8000
```

Open <http://localhost:8000>. A modern browser is required. Public deployments should use HTTPS for clipboard and secure-randomness support.

## Privacy and limitations

- All transformations happen in the browser. The app does not transmit tool inputs, use cookies, or keep input history in local storage. Only the language preference and a deliberately saved allowlisted recipe are stored in local storage; the service worker caches public site assets for offline use. Hosting providers may still log normal page requests.
- Tool inputs and outputs stay in tab memory until cleared or the page is reloaded; the system clipboard can retain copied content. Avoid entering sensitive production data on a shared device.
- JSON formatting uses JavaScript's JSON parser: large integers can lose precision, and duplicate keys retain only the last value. It is not a lossless formatter.
- Base64 is reversible encoding, not encryption. Decoding only handles valid UTF-8 text.
- Text Diff compares whole lines, treating CRLF and LF as equivalent. The output is not a patch. Text inputs are limited to 250,000 characters; diffs also have a 1,000-line limit per input.
- Colors are solid RGB colors; transparency and named colors are not supported.
- JWT decoding supports three-part compact tokens with JSON header and payload. It does not verify signatures, validate claims, or decrypt tokens. Do not trust decoded claims without independent verification.
- URL encoding is for individual components, not whole URLs. Form mode changes spaces to `+` and decodes `+` as spaces.
- Unix seconds support up to three fractional digits; millisecond input must be an integer. ISO date input must include seconds and an explicit time zone.
- Password and UUID generation use Web Crypto without a Math.random fallback.

- The scanner is heuristic, not a guarantee of anonymization: unusual formats, encoded secrets, names, phone numbers, IPv6 and other personal data may not be detected. Review every result manually before sharing. Reports are never submitted automatically. Chains are allowlisted, not arbitrary scripts.
- Desktop bundles are unsigned and not notarized. The Electron renderer loads a single local HTML file, blocks network requests and disables Node integration. The OS may retain clipboard contents.

## Development and testing

The site uses plain HTML, CSS and JavaScript modules; no dependency installation is required for the web edition. Regenerate the tracked portable file after changes to runtime sources.

```sh
node scripts/build-portable.mjs
node --test
```

Use Node.js 20 or newer. [GitHub Actions](https://github.com/PushOff/pushoff-toolkit/actions/workflows/test.yml) also runs the test suite on pushes to `main` and pull requests. Tests cover transformations, validation failures, Unicode, random-generator constraints, color/diff conversions, new tools, translation keys, manifest assets and the service worker's cache policy. The suite also checks custom redaction, file safety, recipe boundaries, five diagnostic exports, CLI behavior and deterministic portable HTML. Desktop CI includes a renderer smoke test; browser rendering and clipboard permissions should also be checked manually.

## Contributing

Bug reports, translations, accessibility improvements, additional test cases and focused features are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started. Please use synthetic examples rather than sharing passwords, tokens or personal data in issues.

## License

[MIT](LICENSE) © 2027 PushOff.
