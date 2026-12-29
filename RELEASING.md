# Releasing

Releases go to npm (`@alindawou/baileys`) and GitHub Packages from the `Publish Package` workflow
(`.github/workflows/publish.yaml`). No npm token is stored anywhere: npm trusts this workflow through
trusted publishing (OIDC), and every npm release waits for a maintainer's approval.

## Steps

1. Merge pull requests into `main` as usual. Commit messages decide the next version and its changelog:
   `fix:` gives `1.3.x`, `feat:` gives `1.x.0`, `feat!:` or a `BREAKING CHANGE:` footer gives `2.0.0`.
   `docs:`, `ci:`, `test:`, `chore:` alone release nothing.
2. The `Release Please` workflow keeps a pull request `chore(main): release 1.x.y` up to date, with
   `package.json`, `CHANGELOG.md` and the install examples of `README.md`. Do not edit it: the next push to
   `main` overwrites it. To reword an entry, edit the description of the merged pull request it comes from
   and add:
   ```
   BEGIN_COMMIT_OVERRIDE
   fix(qr): a clearer sentence for the changelog
   END_COMMIT_OVERRIDE
   ```
3. When you want to release, test `main` with a real session, then merge that pull request. The tag and the
   GitHub release are created and `publish.yaml` starts. It runs `npm audit` (stops on a high or critical
   vulnerability) and the tests, checks the tag matches `package.json`, then:
   - **npm**: stages the version (`npm stage publish --provenance`). It is not installable yet.
   - **GitHub Packages**: publishes it directly.
4. Approve the npm release: npmjs.com → the package → **Staged Packages** → **Approve**, confirmed with
   your security key. Or from a terminal: `npm stage list @alindawou/baileys`, then
   `npm stage approve <stage-id>`.
5. Check: `npm view @alindawou/baileys version`, and a fresh install in an empty folder.

When: security fixes and broken connections right away, small fixes grouped about once a week, features once
tested with a real session.

The workflow needs **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**,
in the `alindawou` organization first, then in this repository.

### By hand

If the workflow is unavailable: on a branch, set the version in `package.json`, `.release-please-manifest.json`
and `README.md`, add the `CHANGELOG.md` section, merge the pull request, then:

```bash
git switch main && git pull
git tag -a v1.3.5 -m "v1.3.5"
git push origin v1.3.5
```

A version with a hyphen (`1.4.0-beta.1`) goes to the `next` dist-tag instead of `latest`.

## If something goes wrong

- **Tag and `package.json` differ**: the workflow stops before publishing. Delete the tag
  (`git push --delete origin v1.3.1`, `git tag -d v1.3.1`), fix, tag again.
- **Bad staged version**: reject it on npmjs.com (or `npm stage reject <stage-id>`); nothing was public.
- **Bad published version**: publish a fixed patch version. Use `npm deprecate` on the bad one rather
  than unpublishing.
- **npm trusted publisher**: npmjs.com → package → Settings → Trusted Publisher must name
  `alindawou` / `baileys` / `publish.yaml`. `repository.url` in `package.json` must match the GitHub
  repository.
