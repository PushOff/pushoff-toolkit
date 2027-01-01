# PushOff Toolkit

Free, privacy-first, mobile-friendly developer tools. No registration, analytics, backend, or runtime dependencies.

**[Open the live toolkit](https://pushoff.github.io/pushoff-toolkit/)** · [Source and issues](https://github.com/PushOff/pushoff-toolkit/issues)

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

## Run locally

Clone the repository and serve it with any static HTTP server. For example:

```sh
git clone https://github.com/PushOff/pushoff-toolkit.git
cd pushoff-toolkit
python3 -m http.server 8000
```

Open <http://localhost:8000>. A modern browser is required. Public deployments should use HTTPS for clipboard and secure-randomness support.

## Privacy and limitations

- All transformations happen in the browser. The app does not transmit tool inputs, use cookies, or keep input history in local storage. Only the language preference is stored in local storage; the service worker caches public site assets for offline use. Hosting providers may still log normal page requests.
- Tool inputs and outputs stay in tab memory until cleared or the page is reloaded; the system clipboard can retain copied content. Avoid entering sensitive production data on a shared device.
- JSON formatting uses JavaScript's JSON parser: large integers can lose precision, and duplicate keys retain only the last value. It is not a lossless formatter.
- Base64 is reversible encoding, not encryption. Decoding only handles valid UTF-8 text.
- Text Diff compares whole lines, treating CRLF and LF as equivalent. The output is not a patch. Text inputs are limited to 250,000 characters; diffs also have a 1,000-line limit per input.
- Colors are solid RGB colors; transparency and named colors are not supported.
- JWT decoding supports three-part compact tokens with JSON header and payload. It does not verify signatures, validate claims, or decrypt tokens. Do not trust decoded claims without independent verification.
- URL encoding is for individual components, not whole URLs. Form mode changes spaces to `+` and decodes `+` as spaces.
- Unix seconds support up to three fractional digits; millisecond input must be an integer. ISO date input must include seconds and an explicit time zone.
- Password and UUID generation use Web Crypto without a Math.random fallback.

## Development and testing

The site uses plain HTML, CSS and JavaScript modules; no dependency installation or build is required.

```sh
node --test
```

Use Node.js 20 or newer. [GitHub Actions](https://github.com/PushOff/pushoff-toolkit/actions/workflows/test.yml) also runs the test suite on pushes to `main` and pull requests. Tests cover transformations, validation failures, Unicode, random-generator constraints, color/diff conversions, new tools, translation keys, manifest assets and the service worker's cache policy. Browser rendering and clipboard permissions should also be checked manually.

## Contributing

Bug reports, translations, accessibility improvements, additional test cases and focused features are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started. Please use synthetic examples rather than sharing passwords, tokens or personal data in issues.

## License

[MIT](LICENSE) © 2027 PushOff.
