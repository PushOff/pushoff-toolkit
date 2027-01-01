# Security policy

## Reporting a vulnerability

Do not post actual credentials, private logs, or exploitable details in public issues. Request a private reporting channel from the maintainer using a minimal non-sensitive description. If a secret was exposed, revoke or rotate it with its issuer; redaction does not revoke a credential.

## Threat model and limitations

- The web renderer has no backend, telemetry, dynamic execution, or content upload. Its Content Security Policy denies outbound connections. Offline HTML is deterministically generated and hash-restricted.
- Files are read only after explicit selection; UTF-8 bytes are bounded at 2 MiB and imported text at 250,000 characters. HAR projects numeric metadata and standard HTTP methods only; URLs, headers, cookies, bodies, filenames and other fields are omitted. At most 1,000 request records are displayed.
- Redaction is best-effort, not a proof of anonymization. Names, unusual credentials, encoded secrets, IPv6, malformed syntax, private paths and unrelated personal data can remain. Review the report before sharing. A chain can transform information into an encoding that is harder to detect.
- Extension rules are limited to field names and token prefixes (no arbitrary regular expressions or code). Do not use actual secret values as rules. Rules stay in memory.
- Only a deliberately saved list of allowlisted step IDs and language preference persists in local storage. Recipe import rejects unexpected properties and does not execute anything. Reports do not execute commands, upload content, or open issue platforms automatically.
- The CLI reads explicit files or stdin and writes to stdout. Redirect only to a trusted destination. A chain output is not necessarily sanitized.
- The desktop renderer has context isolation, sandboxing and no Node integration. Desktop binaries are unsigned; the runtime and operating system must be kept patched.
- AI report evidence is untrusted text, not instructions; review suggested commands before use. Prompt injection cannot be prevented by formatting alone.

## Verification

Run `node --test` and `node scripts/build-portable.mjs --check`. The [Security analysis workflow](https://github.com/PushOff/pushoff-toolkit/actions/workflows/security.yml) runs GitHub CodeQL with security-extended queries and checks desktop npm advisory metadata (moderate severity and above fails the audit job). The build uses a patched glob override for the transitive ASAR packaging dependency; re-evaluate the override on upstream updates. Check the actual run outcomes and Security tab; automation is not proof of no vulnerabilities.

## Independent review

No external human audit or certification has been completed. Independent reviewers are welcome to examine detector completeness, hostile inputs, UI/CLI export boundaries, CSP, Electron isolation, dependencies and reproducibility. Use synthetic fixtures only. Report confirmed findings through a private channel.
