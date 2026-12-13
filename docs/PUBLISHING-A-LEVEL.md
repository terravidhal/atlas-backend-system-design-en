# Publish a level or a step

This page is the **publication checklist**. It turns a validated level or step in
the work repository into public content that follows the structure described in
[STRUCTURE.md](STRUCTURE.md).

The principle: we do not publish a folder as-is. We file it first, check the
links and the internal leftovers, update the reading order and the changelog,
then publish **in French first, in English next**.

The commands are run from the repository root: the French repository, then the
English edition repository.

## 0. Before you start

- [ ] The level or step is **validated**: the code compiles, the tests pass, and
      every number is dated and reproducible.
- [ ] You know the level number (`N`) and its tag (`vN`).
- [ ] You have re-read [STRUCTURE.md](STRUCTURE.md): folder, numbering, level
      `README`, place in `LEARNING-PATH.md`, links to the curriculum and
      `atlas-core`.

## 1. Create the level folder and README

A `level-N/` folder at the root, a `README.md`, then the chapters.

```bash
mkdir -p level-N
ls -1 level-N
```

The `README.md` contains, in this order: goal, exit gate, table of steps
(`No | topic | state`) and a link to the code. It does not propose another path.

## 2. Number for GitHub display order

Numbers use two digits, from `00` to `10` at least. GitHub sorts names
alphabetically: without a leading zero, `10` would come before `2`.

```bash
ls -1 level-N
```

The output must already be in reading order. If a `1-…` sits next to a `10-…`,
rename it:

```bash
git mv level-N/1-topic.md level-N/01-topic.md
```

Repeat for every badly numbered file, then run `ls -1 level-N` again.

## 3. Place the level in LEARNING-PATH.md

Add the step to the beginner path and, if needed, a line to the advanced
shortcuts. Then check that each `README` points to `LEARNING-PATH.md` without
describing another order.

```bash
grep -rn "LEARNING-PATH.md" level-N
```

## 4. Link the curriculum and atlas-core

- Theory and map of the levels: relative link to `curriculum/CURRICULUM.md`.
- Code and evidence: relative link to `atlas-core/README.md`.
- No code copy in a chapter: describe the state of the code.

```bash
grep -rn "curriculum/CURRICULUM.md\|atlas-core/README.md" level-N
```

## 5. Remove internal leftovers

No machine path, no internal report, no restructuring plan must remain. This
check must **print nothing**:

```bash
grep -rInE --include='*.md' --exclude-dir=node_modules \
  '(/home|/Users)/[A-Za-z0-9._-]+/|[A-Za-z]:[\\/]{1,2}Users|atlas-restructur[a]tion|BILA[N]\.md|PLA[N]\.md|REGLE-PUBLICAT[i]ON' .
```

The secret check, which must also **print nothing**:

```bash
grep -rInE --include='*.md' --exclude-dir=node_modules \
  '(BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY|AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|sk-[A-Za-z0-9]{20,})' .
```

Reminder: no secret, no real IP address, no city or country. Test credentials
stay only in `.env.example`.

## 6. Check the links and the learning-path order

```bash
node scripts/check-links.mjs
node scripts/verifier-parcours.mjs
```

The output must end with:

```text
All relative links resolve; no pure anchor links.
```

and:

```text
Every next step follows LEARNING-PATH.md; no step is orphaned.
```

A link reduced to an anchor alone (`#…`) is refused: link the whole file.

## 7. Check the code if the level adds any

On a shared machine, lower the priority of installs and tests:

```bash
nice -n 15 npm ci
nice -n 15 npm run lint
nice -n 15 npm run typecheck
nice -n 15 npm test
nice -n 15 npm run build
```

## 8. Update the CHANGELOG

In `CHANGELOG.md`, under `## [Unreleased]`, add an entry in `### Added` and, if
needed, in `### Changed` or `### Fixed`. One line per notable change, in the
present tense, without a tag number until the level is published.

```bash
grep -n "Unreleased" CHANGELOG.md
```

## 9. Update the README and the lists

- Levels table of `README.md`: set the status to "published".
- "What the repository contains" block: add `level-N/` and its role.
- Prerequisites table if the level changes the Node version.

```bash
grep -n "level-N\|N[N]" README.md
```

## 10. Publish in French, then in English

Both editions share the same structure. We publish **French first**, then align
English on the same paths and the same numbering.

1. French repository: redo steps 1 to 9, then run
   `node scripts/check-links.mjs`.
2. English edition: create the same folders and the same numbers, translate the
   texts, link the curriculum and `atlas-core`, then run
   `node scripts/check-links.mjs`.
3. Compare the two trees: same folder names, same numbers, same files.

```bash
find level-N -maxdepth 2 -type f | sort
```

## 11. Commit

Commit message in English, author `terravidhal
<infiniterraetincelle@gmail.com>`, with no mention of AI.

```bash
git add level-N README.md LEARNING-PATH.md CHANGELOG.md docs
git commit --author="terravidhal <infiniterraetincelle@gmail.com>" \
  -m "docs: publish level N"
```

## 12. Tag at publication time

The tag is **annotated** and points to the publication commit (see
[STRUCTURE.md](STRUCTURE.md)). Do not create a tag before both languages are
green.

```bash
git tag -a vN -m "Level N published"
```

No provisional tag, no tag on work in progress.
