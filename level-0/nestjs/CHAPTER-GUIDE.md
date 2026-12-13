# Chapter guide — the template to follow

> This file is the manual for a chapter. It is used to write each chapter's
> `GUIDE.md` with the same quality, the same order and the same level of
> detail. It is deliberately concrete: a beginner must be able to follow it
> without guessing.

## 1. What a chapter must prove

A chapter is not finished when the code compiles. It is finished when someone
who has never seen NestJS can:

1. understand **why** we do this chapter;
2. run the folder on its own with `npm ci && npm run start:dev`;
3. redo each step in order, with one commit per step;
4. explain each important file;
5. recognize the common errors and fix them;
6. complete the corrected exercise without copy-pasting;
7. know where to go next.

If one of these conditions is missing, the chapter is not ready.

## 2. Writing rules

- **Simple English.** One idea per sentence. We define a word before using it.
- **Code commented in English.** We explain the why, not the obvious syntax.
- **Consistent identifiers.** Business concepts may stay French (`emprunt`,
  `materiel`); technical names keep the framework's terms (`Controller`,
  `Service`, `Module`). We do not mix two styles in the same file.
- **Commits in English.** Format `type(scope): action`, in the imperative:
  `feat(a1): add health controller`, `test(a1): cover the health route`.
- **1 commit = 1 step.** A step must be revertible without breaking the previous
  ones.
- **No implicit dependency.** A chapter does not read another chapter's code.
  If it needs a concept, it restates it.
- **Exact versions.** No `latest`, no `^`. We copy the versions from
  `docs/VERSIONS.md` and commit the `package-lock.json`.
- **No secret.** No real password, no token, no key. The examples use
  `.env.example`.
- **Sources cited.** Official documentation and free resources only. No excerpt
  from a paid course.

## 3. The skeleton to copy

Create `GUIDE.md` in the chapter folder and fill in every section. Delete the
brackets `[...]`: they must not remain in a finished chapter.

````markdown
# [A01] — [Short chapter title]

> **Duration**: [2 h] · **Prerequisites**: [none / previous chapter] ·
> **Deliverable**: [an API that answers on GET /sante]

## 1. Objective

By the end of this chapter, you know how to:

- [ ] [explain what a NestJS controller is];
- [ ] [start the project and call a route];
- [ ] [read the lifecycle of a request in the logs];
- [ ] [add a route and an e2e test].

**Why this chapter exists.** [The concrete problem we solve, in two or three
sentences. We do not start with syntax.]

**What we do not do yet.** [The topics deliberately left to the next chapter, to
avoid mixing everything.]

## 2. File tree

```text
[a1-installation-premier-controleur]/
  src/
    main.ts                 [role of the file]
    app.module.ts           [role of the file]
    sante/
      sante.controller.ts   [role of the file]
      sante.module.ts       [role of the file]
  test/
    sante.e2e-spec.ts       [what the test proves]
  package.json
  README.md
  GUIDE.md
```

Each line is commented. If a file is not explained here, it has no place in the
chapter.

## 3. The steps — 1 commit = 1 step

| # | Step | Files | Verification command | Commit (English) |
|---|---|---|---|---|
| 1 | [Create the project] | `[package.json]`, `[tsconfig.json]` | `npm ci` | `chore(a1): initialize chapter project` |
| 2 | [Add the controller] | `[sante.controller.ts]` | `curl localhost:3000/sante` | `feat(a1): add health controller` |
| 3 | [Wire up the module] | `[app.module.ts]` | `curl` returns `200` | `feat(a1): register health module` |
| 4 | [Write the e2e test] | `[sante.e2e-spec.ts]` | `npm run test:e2e` | `test(a1): cover health route` |

Rules for the table:

- one step = one understandable change;
- one verification command = one observable result;
- one commit = one step, with a message in English;
- if a step breaks the project, it is split into two.

### Detail of each step

Repeat this block for each row of the table.

```markdown
#### Step [1] — [Action]

**Goal.** [What you get at the end of the step.]

**Command.**

```bash
[exact command]
```

**What changes.** [File created or modified, and why.]

**Verification.** [The expected output, an HTTP code, a green test.]

**Commit.**

```bash
git add [files]
git commit -m "[type(scope): action]"
```
```

## 4. File-by-file explanation

For each important file:

```markdown
### `[src/sante/sante.controller.ts]`

**Role.** [One sentence.]

**The important lines.**

1. [Line or block]: [what it does and why].
2. [Line or block]: [what it does and why].

**Remember.** [The general rule you can reuse elsewhere.]

**Trap.** [What breaks if you forget it.]
```

We do not explain the whole framework in a chapter. We explain what is used, and
we point to the official documentation for the rest.

## 5. Common errors

A table, then an explanation for the most useful errors.

| Symptom | Likely cause | Fix |
|---|---|---|
| [404 on a route that exists] | [module not imported] | [add the module to `imports`] |
| [The server does not start] | [port already in use] | [change `PORT` or stop the other process] |
| [The test passes alone but not in CI] | [database or variable missing] | [describe the dependency in the workflow] |

For each error, we give:

- **the exact message** (or its real form);
- **the cause**;
- **the fix**;
- **how to verify** that it is fixed.

Never write "it doesn't work" without the message and the command.

## 6. Corrected exercise

```markdown
### Statement

[Add a GET /sante/heure route that returns the current time in ISO 8601.]

### Constraints

- [ ] [the route must be tested in e2e];
- [ ] [no new dependency];
- [ ] [the controller stays thin].

### Hint

[One sentence, not the solution.]

### Correction

```ts
[complete code, commented in English]
```

### Verification

```bash
[command]
```

Expected result:

```json
[actual output]
```

### What the exercise teaches

[The reusable concept, in two sentences.]
```

The correction is complete and works. You can read it after trying, not before.

## 7. Going further

```markdown
- [Official title] — official URL — [what the page explains].
- [Official title] — official URL — [why to read it after this chapter].
```

Three links maximum. Official documentation or a free resource. We state the
consultation date in the chapter or in `docs/VERSIONS.md` when the version
matters.

## 8. Exit checklist

- [ ] The folder runs on its own with `npm ci && npm run start:dev`.
- [ ] `npm run lint` passes.
- [ ] `npm test` passes.
- [ ] The e2e tests pass if there are routes.
- [ ] `npm run build` passes.
- [ ] Each step has its commit in English.
- [ ] Each important file is explained.
- [ ] Common errors have a symptom, a cause and a fix.
- [ ] The exercise has a statement, a hint, a correction and a verification.
- [ ] The versions are exact and the `package-lock.json` is committed.
- [ ] No secret, no real `.env` file.
- [ ] The sources are cited and free.
````

## 4. Filled example — excerpt from chapter A01

This excerpt shows the expected level of detail. It is original and can be
reused as a model.

### Objective

By the end of chapter A01, you know how to start a NestJS application and answer
`GET /sante` with a JSON. You also know how to write an e2e test that proves the
route exists.

### Step 2 — Add the controller

**Goal.** Create a `GET /sante` route that returns `{"statut":"ok"}`.

**File.** `src/sante/sante.controller.ts`

```ts
import { Controller, Get } from '@nestjs/common';

// A controller translates an HTTP request into a code call.
// It contains no business rule: here, the rule is trivial.
@Controller('sante')
export class SanteController {
  // GET /sante: the path comes from @Controller, the method comes from @Get.
  @Get()
  verifier(): { statut: string } {
    return { statut: 'ok' };
  }
}
```

**Verification.** The server starts, but the route is not wired yet.
`curl http://localhost:3000/sante` returns `404`: this is normal at this step.

### Step 3 — Wire up the module

**File.** `src/app.module.ts`

```ts
import { Module } from '@nestjs/common';
import { SanteModule } from './sante/sante.module.js';

// The root module declares the modules the application uses.
@Module({
  imports: [SanteModule],
})
export class AppModule {}
```

**File.** `src/sante/sante.module.ts`

```ts
import { Module } from '@nestjs/common';
import { SanteController } from './sante.controller.js';

// A module groups what belongs together: the controller and, later,
// the services and repositories of the same domain.
@Module({
  controllers: [SanteController],
})
export class SanteModule {}
```

**Verification.**

```bash
curl -i http://localhost:3000/sante
```

```text
HTTP/1.1 200 OK
Content-Type: application/json

{"statut":"ok"}
```

### Corresponding common error

| Symptom | Likely cause | Fix |
|---|---|---|
| `GET /sante` returns `404` | `SanteModule` is not in the `imports` of `AppModule` | add `SanteModule` to `imports` |

### Corresponding corrected exercise

**Statement.** Add `GET /sante/heure` that returns `{"heure":"..."}` in ISO 8601
format, then an e2e test.

**Correction.**

```ts
import { Controller, Get } from '@nestjs/common';

@Controller('sante')
export class SanteController {
  @Get()
  verifier(): { statut: string } {
    return { statut: 'ok' };
  }

  // A more specific route can coexist with the root route of the controller.
  // We return an ISO 8601 string, easy to parse on the client side.
  @Get('heure')
  heure(): { heure: string } {
    return { heure: new Date().toISOString() };
  }
}
```

**e2e test.**

```ts
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';

describe('GET /sante/heure', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('renvoie une heure ISO 8601', async () => {
    const reponse = await request(app.getHttpServer()).get('/sante/heure');

    expect(reponse.status).toBe(200);
    expect(reponse.body.heure).toMatch(
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/,
    );
  });
});
```

**Verification.**

```bash
npm run test:e2e
```

The test must be green. If `request` is not recognized, check `esModuleInterop`
and the `supertest` version in `docs/VERSIONS.md`.

## 5. Writing mistakes to avoid

- A guide that lists commands without saying what they produce.
- A code file without an explanation, or with comments that repeat the syntax
  (`// declare a variable`).
- A step that changes five files and three concepts at once.
- An exercise without a correction, or a correction that does not compile.
- A link to a paid course, an undated blog or a copied excerpt.
- A `latest` version in `package.json`.
- A missing e2e test when the chapter adds a route.
- An invented common error: we note errors actually encountered.

## 6. Writer checklist

Before publishing a chapter:

- [ ] I reread the guide as a beginner: each word is defined.
- [ ] I ran the folder from a clean clone.
- [ ] I replayed the commits one by one.
- [ ] I broke the project on purpose to check the common errors.
- [ ] I did the exercise without looking at the correction.
- [ ] I checked each link.
- [ ] I compared the versions with `docs/VERSIONS.md`.
- [ ] I checked that no text or code comes from a paid course.
- [ ] The chapter README points to the GUIDE and to the quick start.
