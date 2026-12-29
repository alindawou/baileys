# Releasing

Releases go to npm (`@alindawou/baileys`) and GitHub Packages from the `Publish Package` workflow
(`.github/workflows/publish.yaml`). No npm token is stored anywhere: npm trusts this workflow through
trusted publishing (OIDC), and every npm release waits for a maintainer's approval.

## Steps

1. On a branch `chore/release-1.3.1` made from an up-to-date `main` (`main` only accepts pull requests):
   - set `version` in `package.json` (semver: `1.3.x` fixes, `1.x.0` features, `2.0.0` API changes);
   - move the changes to a new section of `CHANGELOG.md`, dated.
   - set the same version in the install examples of `README.md`.
2. Commit (`chore(release): 1.3.1`), push the branch, open a pull request and merge it once the checks
   pass. Then tag `main` and push the tag:
   ```bash
   git switch main && git pull
   git tag -a v1.3.1 -m "v1.3.1"
   git push origin v1.3.1
   ```
3. The workflow runs `npm audit` (stops on a high or critical vulnerability) and the tests, checks the tag
   matches `package.json`, then:
   - **npm**: stages the version (`npm stage publish --provenance`). It is not installable yet.
   - **GitHub Packages**: publishes it directly.
4. Approve the npm release: npmjs.com → the package → **Staged Packages** → **Approve**, confirmed with
   your security key. Or from a terminal: `npm stage list @alindawou/baileys`, then
   `npm stage approve <stage-id>`.
5. Create the GitHub release from the tag, with the `CHANGELOG.md` section as notes.
6. Check: `npm view @alindawou/baileys version`, and a fresh install in an empty folder.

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
