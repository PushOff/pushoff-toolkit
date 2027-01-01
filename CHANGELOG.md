# Changelog

## 0.5.0 — 2027-01-02

- Added integrated Smart Diagnostics with file import (LOG, JSON, ENV, TXT and minimized HAR), optional log transformation and five report exports: GitHub, Jira, AI Debug, machine-readable JSON and privacy summary.
- Added safe custom key/prefix rules, recipe-only local save/load/forget and JSON import/export.
- Added dependency-free Node.js CLI and tests covering redaction, file projection, recipe validation, report exports and CLI errors.
- Updated all eight UI locales, offline shell and desktop smoke checks.
- Added CodeQL, npm advisory audit, dependency update configuration and security policy. Independent human review remains outstanding.

## 0.4.0 — 2027-01-01

- Added local Privacy Scanner, ordered Tool Chains, and Markdown Bug Report Builder with automatic heuristic redaction.
- Added fully localized controls and statuses in all eight languages.
- Expanded responsive layouts for small phones, tablets, laptops and ultrawide screens.
- Added deterministic single-file portable HTML with hash-based content policy.
- Added local Electron desktop packaging for Windows x64, macOS arm64/x64 and Linux x64 via GitHub Actions.
- Expanded tests for redaction, chains, reports and portable generation.

## 0.3.0 — 2027-01-01

- Added complete Spanish, German, French, Brazilian Portuguese, Ukrainian and Simplified Chinese interface catalogs, including error messages and offline installation help.
- Added browser locale detection with regional fallback and a native-name language selector. The selected language preference persists without storing tool inputs.
- Added automated translation coverage and locale negotiation checks for all eight languages.

## 0.2.0 — 2027-01-01

- Added JWT decoding (inspection only), URL component encoding/decoding and Unix timestamp conversion.
- Added English/Russian interface selection, including localized labels, statuses and validation messages.
- Added installable web app metadata, device icons and a versioned offline cache of public app assets.
- Expanded automated tests for the three new tools, localization, manifest and offline cache policy.

## 0.1.0 — 2027-01-01

- Initial mobile-friendly toolkit with JSON formatting, Base64 encoding and decoding, UUID and password generation, line-level text diff and color conversion.
- Local-only processing with no third-party runtime dependencies.
- Unit tests, MIT license, contribution guidelines and documented limitations.
