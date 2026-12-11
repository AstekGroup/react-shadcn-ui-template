# Releasing

The library is published to GitHub Packages by `.github/workflows/publish.yml`.
Changesets only bumps the version and writes `CHANGELOG.md`; it never publishes.
Creating the release (step 4) is done by a maintainer.

## 1. Describe each consumer-visible change

In the PR that changes what a consumer of `dist/` gets (a component, a prop, an
export, a runtime dependency, a visible behaviour):

```bash
pnpm changeset   # choose patch / minor / major, write one sentence for a consumer
```

Commit the generated `.changeset/*.md` with the PR. Tooling, tests, CI and
showcase-only changes need no changeset. Commit messages follow
`commitlint.config.js` (conventional types, optional scope).

## 2. Prepare the version

From an up-to-date `main`, on a branch:

```bash
pnpm version-packages   # bumps package.json, updates CHANGELOG.md, removes the changesets
pnpm install --frozen-lockfile && pnpm verify
```

Commit (`chore: release 3.1.0`), open a PR, merge it once CI is green.

## 3. Check main

`main` must contain the version commit and a green CI (`pnpm verify`).

## 4. Tag and release (maintainer)

The tag is exactly `v` + the `version` of `package.json`:

```bash
gh release create v3.1.0 --target main --title v3.1.0 --notes "See CHANGELOG.md, section 3.1.0."
```

Publishing the release starts the workflow: tag check (`v` + version, else it
fails), the full `pnpm verify`, then `pnpm publish` (which rebuilds `dist/`
through `prepublishOnly`). A manual run is also possible
(`gh workflow run publish.yml --ref main`) and only works on `main`; it has no
tag to compare, so use it only to publish the version already in `main`.

The workflow also refuses a release whose commit is not on `main` (a release
created with `--target some-branch` fails at the "Check the commit is on main"
step). Recommended repository setting, to be done by an organization owner: a
tag ruleset on `v*` that restricts who can create tags, so only maintainers can
start a publication.

A published version cannot be republished: if the workflow fails after the
publish step, bump the version again.

## 5. After the release

Check the version on the package page of the GitHub organization, and install it
in a scratch project.

## Dependency updates (Renovate)

`renovate.json` configures the bot (3-day wait, grouped Radix, lint, test, Vite
and React updates, pinned action digests, no automatic merge of majors, runtime
ranges kept). Human step, once: a GitHub organization owner installs the
Renovate GitHub App on the `AstekGroup/react-shadcn-ui-template` repository
(https://github.com/apps/renovate). A Renovate PR that changes a runtime
`dependencies` entry needs a changeset like any other PR.
