# Security policy

## Supported versions

Fixes go into a new release of the latest version of `@alindawou/baileys`. Older versions are not patched.

## Reporting a vulnerability

**Do not open a public issue.** Report it privately:
[open a security advisory](https://github.com/alindawou/baileys/security/advisories/new).

Include the affected version, what an attacker can do, and the steps or code to reproduce it.
You can expect a first answer within 7 days. Once a fix is released, the advisory is published, with
credit to you if you want it.

If the problem also exists in [WhiskeySockets/Baileys](https://github.com/WhiskeySockets/Baileys),
please report it there too.

## Protect your session

The auth state (`auth_info*/`, `session/`, `creds.json`, the SQLite auth database) gives full access to
the WhatsApp account. Never commit it, and never paste it or unredacted `trace` logs in an issue. If it
leaks, log the device out right away: WhatsApp → **Linked devices**.

## Checks on this repository

- Known vulnerabilities in dependencies: `npm audit` on every push to `main`, pull request and every week.
- Dependency updates: Dependabot.
- Code and workflows: CodeQL.
- Leaked secrets: gitleaks, over the whole history.
- Releases: published from GitHub Actions with npm provenance, without a stored npm token. Check an
  install with `npm audit signatures`.
