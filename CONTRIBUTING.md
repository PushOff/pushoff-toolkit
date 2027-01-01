# Contributing to PushOff Toolkit

Thank you for helping improve this project.

## Report an issue

Open an issue describing the tool, expected behavior, actual behavior, reproducing steps and browser/version. Replace passwords, API keys and private data with synthetic examples. Security concerns involving sensitive details should not be posted publicly; ask the maintainer for a private reporting channel first.

## Submit a change

1. Fork the repo or work on a branch.
2. Reproduce the problem or describe the proposed improvement.
3. Keep changes focused. Pure tool logic belongs in `lib/tools.mjs`; UI event handling lives in `app.mjs`.
4. Add or update tests, then run `node --test` with Node.js 20+.
5. Serve the site locally and check the relevant tool at phone and desktop widths. Verify keyboard navigation, error messages and copy behavior.
6. Open a pull request explaining the change, testing performed and known limitations.

## Project principles

- Keep user inputs local; do not add analytics, tracking, remote conversion APIs or secret storage.
- Prefer accessible semantic HTML and small, dependency-free implementations.
- Use Web Crypto for security-sensitive randomness; fail visibly if unavailable.
- Document supported input formats and edge cases.
- Make changes easy to review.
