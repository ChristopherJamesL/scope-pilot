# Tooling and versions

## Required versions

- **Node:** `24.24.0` (pinned in `.nvmrc`, used by CI). npm 12 needs Node `^24.15.0` or newer.
- **npm:** `12.2.3` (pinned in `.github/workflows/ci.yml`; declared in the `engines` field of the root `package.json`).

`engines` only warns when your versions don't match. It does not install anything.
Install the right versions yourself, for example with `nvm install 24.24.0` and
`npm install -g npm@12.2.3`.

## Why npm 12 and not the npm that ships with Node

npm 11.6 has a bug: when it rewrites `package-lock.json`, for example after you add a
package, it drops the platform-specific entries for rolldown (the bundler Vitest uses).
Vitest then fails at startup with "Cannot find native binding".

`npm ci` is not affected, because it only reads the lockfile and never rewrites it.

If the lockfile ever looks wrong after an install (a diff with hundreds of changed
lines is the sign), restore it and install again with the pinned npm:

```bash
git checkout package-lock.json
npm install
```

## Install scripts

npm 12 blocks install scripts unless a package is allowed. `npm install` currently
prints a warning for `prisma`, `@prisma/engines` and `esbuild`. CI passes with them
blocked. Revisit this if a command such as `db:migrate` fails on a fresh install.
