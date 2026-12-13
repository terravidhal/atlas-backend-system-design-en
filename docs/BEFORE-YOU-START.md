# Before you start

> **Goal**: know what to install, which machine to choose, and how to fetch only
> the folder you need. Read this page once, then go back to the
> [learning path](../LEARNING-PATH.md).

## 1. What to install, block by block

| Block | What to install | Version | Note |
|---|---|---|---|
| [Design](../level-0/design/GUIDE.md) | nothing | — | read-only |
| [Exercises](../level-0/exercices/GUIDE.md) | nothing | — | read-only, a timer is enough |
| [NestJS A01 to A05](../level-0/nestjs/README.md) | Node.js and npm | 26.14.0 recommended; minimum 22.22.3 | no database |
| [NestJS B01](../level-0/nestjs/B01-conception/GUIDE.md) | Node.js and npm | 26.14.0 recommended | design and skeleton, no database yet |
| [NestJS B02 to B12](../level-0/nestjs/B02-base-de-donnees-orm/GUIDE.md) | Node.js, npm, PostgreSQL 18 | 26.14.0 recommended | Docker is optional: embedded PostgreSQL is provided |
| [NestJS C01](../level-0/nestjs/C01-typescript-pour-nestjs/GUIDE.md) | Node.js and npm | 26.14.0 recommended | TypeScript workshop |
| [NestJS C02](../level-0/nestjs/C02-revision-raccourcisseur/GUIDE.md) | Node.js, npm, PostgreSQL 18, Docker | 26.14.0 recommended | Docker serves the containerized version |
| [Project 01](../level-0/projet-01/GUIDE.md) | Node.js and npm | 24.22.1 | tests use PGlite, no Docker |
| [Golden thread and `atlas-core`](../level-0/golden-thread/GUIDE.md) | Node.js, npm, PostgreSQL 18 | 24.22.1; minimum 24.7 | Docker and k6 are optional, then useful for measuring |

These versions come from the repository files: `package.json`, `.node-version`,
`docker-compose.yml`, `compose.yaml` and the READMEs. The detail per part is
also in [LEARNING-PATH.md](../LEARNING-PATH.md).

Levels 1 to 4 are not published yet. Nothing more has to be installed for now;
this page will be updated when a level is published.

### Node.js

Check what you already have:

```bash
node --version
npm --version
```

If the version is too old, use `nvm`:

```bash
nvm install 26
nvm use 26
```

For `projet-01`, `atlas-core` and the golden thread, install Node 24 instead:

```bash
nvm install 24.22.1
nvm use 24.22.1
```

Do not mix the two versions in the same terminal. The NestJS course and the
golden thread do not share the same base.

### PostgreSQL and Docker

PostgreSQL 18 is the version used by chapters B02 to B12, C02, project 01 and
`atlas-core`.

You have two options:

1. **PostgreSQL installed on your machine**: create a test database and keep the
   credentials in a local `.env` file.
2. **Docker**: start the database provided by the chapter with
   `docker compose up -d`.

If Docker is not available, chapters B02 to B12 also provide an embedded
PostgreSQL: `npm run db:start`. So you do not need Docker to follow the course.

Docker becomes really useful for B12 (production image) and for chapter 06 of
the golden thread (containerized measurement).

### k6

`k6` is only used for the golden-thread load measurements. It is optional: the
chapters also provide a Node generator.

## 2. Which machine to choose

| Use | Recommended memory | Note |
|---|---|---|
| Read the design and the exercises | 2 GB | no computation |
| Follow A01 to A05, B01 and C01 | 4 GB | Node only |
| Follow B02 to B12, C02 and project 01 | 8 GB | Node and PostgreSQL |
| Measure with the golden thread | 8 GB or more, 4 cores or more | load measurements need headroom |

These values are comfort recommendations, not measured minimums. The repository
describes a lab machine with 8 cores and about 23 GB of memory, shared with other
uses. The measurement chapters limit containers to 2 cores and 2 GB to stay
reproducible.

If your machine has less than 8 GB, you can read and code. For load
measurements, use a larger machine or GitHub Codespaces.

## 3. Three ways to fetch the project

### Way 1 — Clone everything

This is the simplest when you have space and a good connection.

```bash
git clone https://github.com/terravidhal/atlas-backend-system-design-en.git
cd atlas-backend-system-design-en
```

Check that the repository is complete:

```bash
ls
git status
```

You should see `LEARNING-PATH.md`, `level-0/` and `atlas-core/`.

To update later:

```bash
git pull
```

### Way 2 — Only the current folder

This method downloads the history without the large files, then checks out only
the requested folder. It is useful if you do not want to clone everything.

The commands below were tested on the repository. Replace the folder name with
the step you are following.

```bash
git clone --filter=blob:none --sparse https://github.com/terravidhal/atlas-backend-system-design-en.git
cd atlas-backend-system-design-en
git sparse-checkout set level-0/nestjs/A01-premier-controleur
```

Check the result:

```bash
ls level-0/nestjs/A01-premier-controleur
```

The root files and the parent READMEs stay visible. This is normal: they carry
the path and the links.

To add another folder without losing the first:

```bash
git sparse-checkout add level-0/nestjs/A02-routes-parametres-corps
```

To replace the current folder with another:

```bash
git sparse-checkout set level-0/projet-01
```

To return to the whole repository:

```bash
git sparse-checkout set --no-cone '/*' '!/*/*'
git sparse-checkout disable
```

Useful folder examples:

| Block | Command |
|---|---|
| NestJS chapter A01 | `git sparse-checkout set level-0/nestjs/A01-premier-controleur` |
| Design | `git sparse-checkout set level-0/design` |
| Exercises | `git sparse-checkout set level-0/exercices` |
| Project 01 | `git sparse-checkout set level-0/projet-01` |
| Golden thread | `git sparse-checkout set level-0/golden-thread atlas-core` |

### Way 3 — GitHub Codespaces

Codespaces opens a computer in the browser. It is handy on a weak machine, a
tablet or a shared computer.

1. Open the GitHub page of the repository.
2. Click the **Code** button, then the **Codespaces** tab.
3. Click **Create codespace on main**.
4. Wait for the editor to open.
5. Open a terminal in the editor and check Node:

```bash
node --version
npm --version
```

If Node is not at the right version, install it with `nvm`:

```bash
nvm install 26
nvm use 26
```

Then continue with the file given by [LEARNING-PATH.md](../LEARNING-PATH.md).

#### The free limits, verified at the source

GitHub states, for a free personal account:

- **120 compute hours per month**;
- **15 GB-months of storage per month**;
- default machine: **2 cores, 8 GB of memory and 32 GB of storage**.

Beyond the quota, usage is blocked if no payment method is registered. Unused
hours do not carry over to the next month. Source: the official GitHub
Codespaces billing page,
<https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-codespaces/about-billing-for-github-codespaces>.

#### What Codespaces does not replace

- The free machine has 2 cores. It is enough to read, code and run the tests. It
  is not reliable for serious load measurements.
- Docker is not guaranteed on the default image. Check with `docker --version`.
  If Docker is missing, use embedded PostgreSQL or a local machine for the
  chapters that need it.
- Remember to stop the codespace when you are done: a running codespace uses
  quota even if you type nothing.

## 4. Order to follow

Once the tool is installed, do not pick a file at random. Open
[LEARNING-PATH.md](../LEARNING-PATH.md), find the step, and open the file given
in the "File to open" column. At the top of the file you see where you are. At
the bottom you see where to go next.
