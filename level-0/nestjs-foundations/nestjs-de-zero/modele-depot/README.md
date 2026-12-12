# Repository template for a chapter

This folder is a **template**, not a chapter. It contains the shared files that
each chapter copies before writing its code. The configuration files end in
`.modele` to prevent the CI from mistaking them for a real chapter.

## Contents

| File | Role |
|---|---|
| `LICENSE` | MIT license, to keep in each public repository |
| `.editorconfig` | Indentation and end-of-line rules |
| `.gitignore` | Ignores `node_modules`, `dist`, `.env` and temporary files |
| `.gitattributes` | Forces LF line endings |
| `.node-version` | Recommended Node version |
| `.prettierrc` | TypeScript formatting |
| `.oxlintrc.json` | Lint rules |
| `.github/workflows/ci.yml` | CI: lint, tests and build on Node 22, 24 and 26 |
| `package.json.modele` | Base scripts and dependencies, exact versions |
| `tsconfig.json.modele` | ESM TypeScript configuration |
| `tsconfig.build.json.modele` | Build configuration |
| `nest-cli.json.modele` | Nest CLI configuration |
| `vitest.config.ts.modele` | Unit tests |
| `vitest.config.e2e.ts.modele` | E2e tests |
| `.env.example.modele` | Variable names, without secrets |

## Create a chapter

From the repository root:

```bash
cp -r modele-depot a1-installation-premier-controleur
cd a1-installation-premier-controleur
```

Then, in the new folder:

```bash
mv package.json.modele package.json
mv tsconfig.json.modele tsconfig.json
mv tsconfig.build.json.modele tsconfig.build.json
mv nest-cli.json.modele nest-cli.json
mv vitest.config.ts.modele vitest.config.ts
mv vitest.config.e2e.ts.modele vitest.config.e2e.ts
mv .env.example.modele .env.example
```

Modify the `name` field in `package.json`, then install the dependencies to
create the lock:

```bash
npm install
```

Check that the `package-lock.json` file exists before committing.

## Checklist before the first commit

- [ ] The folder follows the `a1-...`, `b2-...` or `c1-...` pattern.
- [ ] `package.json` has a unique `name` and the exact versions from
      `docs/VERSIONS.md`.
- [ ] `engines.node` equals `^22.22.3 || ^24.15.0 || >=26.0.0`.
- [ ] `package-lock.json` is present.
- [ ] `.github/workflows/ci.yml` is present.
- [ ] `LICENSE` and `.editorconfig` are present.
- [ ] The chapter's `README.md` explains the startup in three commands.
- [ ] The `GUIDE.md` follows `CHAPTER-GUIDE.md`.
- [ ] No real `.env` is committed.
- [ ] `npm run lint`, `npm test` and `npm run build` pass.

## Chapter CI

The template CI runs **at the root of the chapter repository**. It tests Node
22.23.5, 24.23.0 and 26.14.0. If a chapter adds PostgreSQL (B2, B7), it adds a
PostgreSQL 18.7 service in its own workflow, with the necessary environment
variables. An integration test must not be replaced by a fake database.

The root workflow of `nestjs-de-zero` does something else: it discovers the
chapter folders present in the repository and runs their CI. The two mechanisms
are complementary: the first is used when a chapter is published alone, the
second checks the complete repository.

## What the template does not contain

- No `src/`: the code depends on the chapter.
- No chapter `README.md`: it is specific to each chapter.
- No `GUIDE.md`: it follows the `CHAPTER-GUIDE.md` template.
- No secret, no password, no key.
- No business dependency: TypeORM, Swagger or configuration are added to the
  chapter that needs them, with the exact version from `docs/VERSIONS.md`.
