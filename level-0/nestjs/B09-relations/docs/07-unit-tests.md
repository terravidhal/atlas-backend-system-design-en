# In-depth unit tests — chapter B06 notes

> This document complements `GUIDE.md`. It explains the concepts that recur in
> the tests: test doubles, the Arrange/Act/Assert rhythm, edge cases, coverage
> and the boundary with the other forms of tests.

## 1. What a unit test isolates

A unit test verifies **one rule** while running as few things as possible around
it. We instantiate the class by hand or with a small test module, then replace
its dependencies with test doubles.

Example: `AuthService.connecter` must not open a real PostgreSQL connection to
prove that a wrong password is rejected. The test provides an in-memory
repository and a fake hasher. The tested rule remains the same: deciding whether
the login is accepted.

A unit test answers a precise question:

- "What does this service return when the account is suspended?"
- "Does the guard call the session check when the cookie is missing?"
- "Does the filter keep `retry_after_secondes` for a `429`?"

It does not answer "does PostgreSQL accept this migration?" nor "does the cookie
really reach the browser?". These questions belong to the integration tests and
the e2e tests.

## 2. Test doubles

A test double replaces a production object during a test. Martin Fowler groups
several roles under the term **Test Double**. The vocabulary helps to choose the
right double.

| Role | Definition | Example in B06 |
|---|---|---|
| **Dummy** | Object passed but never used, only to fill a parameter. | An empty request cast to `RequeteAuthentifiee` to prove that a missing session raises an error. |
| **Stub** | Answer prepared in advance, without logic. | `authAvec(async () => null)` in the guard tests. |
| **Spy** | Double that records the calls, often placed on a real object. | `vi.spyOn(Logger.prototype, 'error')` to prevent a log from polluting the output. |
| **Mock** | Double programmed with expectations on the received calls. | `vi.fn().mockResolvedValue(...)` for a controller service, then `toHaveBeenCalledWith(...)`. |
| **Fake** | Real simplified implementation, usable in memory. | `DepotSessionFake`, `DepotUtilisateurFake`, `DepotTentativeFake`. |

### 2.1 When to choose a fake

A **fake** is useful when the contract has a state and several calls matter. A
session repository must be able to create a row, read it back then delete it. A
simple stub is not enough: the test wants to verify the state after several
operations.

```ts
class DepotSessionFake implements DepotSession {
  readonly sessions = new Map<string, SessionEnregistree>();

  async creer(donnees: NouvelleSession): Promise<void> {
    this.sessions.set(donnees.jetonHash, {
      id: this.sessions.size + 1,
      utilisateurId: donnees.utilisateurId,
      jetonHash: donnees.jetonHash,
      expireLe: donnees.expireLe,
    });
  }

  async trouverParJetonHash(jetonHash: string): Promise<SessionEnregistree | null> {
    return this.sessions.get(jetonHash) ?? null;
  }

  async supprimerParJetonHash(jetonHash: string): Promise<void> {
    this.sessions.delete(jetonHash);
  }
}
```

The fake respects the `DepotSession` interface. If the interface changes,
TypeScript flags the fake to fix: this is a useful guarantee.

### 2.2 When to choose a stub

A **stub** returns a fixed value. It is enough when the test does not care about
the state, only about the answer.

```ts
function authAvec(
  validerSession: (jeton: string) => Promise<SessionActive | null>,
): AuthService {
  return { validerSession } as unknown as AuthService;
}
```

Here, the guard only needs `validerSession`. The rest of `AuthService` does not
exist in the test.

### 2.3 When to choose a spy

A **spy** observes an existing object without rewriting it entirely. We use it to
verify that a call took place, or to neutralize a side effect.

```ts
const silence = vi
  .spyOn(Logger.prototype, 'error')
  .mockImplementation(() => undefined);

filtre.catch(new Error('panne interne'), host);
silence.mockRestore();
```

The spy is restored after the test. Without `mockRestore`, the spy stays active
for the following tests and can skew their results.

### 2.4 When to choose a mock

A **mock** is a double whose interactions we verify. It is the right choice at a
boundary: a controller must call its service with the right arguments and set
the right cookie.

```ts
const connecter = vi.fn().mockResolvedValue(resultat);
const auth = { connecter } as unknown as AuthService;
const controller = new AuthController(auth);

await controller.connecter(dto, reponse);

expect(connecter).toHaveBeenCalledWith(dto);
```

Here we verify an **observable behavior**: the service is called with the
received body. We do not verify the internal order of the controller's
instructions.

### 2.5 When to choose a dummy

A **dummy** fills a mandatory parameter but is never read. This is the case of an
empty request in a test that deliberately triggers the wiring error:

```ts
const requete = {} as RequeteAuthentifiee;
expect(() => controller.sessionCourante(requete)).toThrow(/GardeSession/);
```

The dummy has no behavior. It only serves to make the call possible.

### 2.6 The choice rule

1. Prefer a **fake** when the state matters.
2. Prefer a **stub** when a fixed answer is enough.
3. Use a **spy** to observe a real object.
4. Use a **mock** when the interaction itself is the behavior to
   prove.
5. Avoid unnecessary test doubles: a simple real object (a date, a string,
   a DTO) makes the test more readable.

## 3. Arrange / Act / Assert

A readable test reads in three beats:

1. **Arrange**: prepare the data and the test doubles.
2. **Act**: run the tested action, once if possible.
3. **Assert**: verify the observable result.

```ts
it('refuse un cookie de session vide sans appeler le service', async () => {
  // Arrange
  let appels = 0;
  const garde = new GardeSession(
    authAvec(async () => {
      appels += 1;
      return null;
    }),
  );

  // Act
  const resultat = await garde
    .canActivate(contexte({ headers: { cookie: 'session=' } }))
    .catch((e: unknown) => e);

  // Assert
  expect(resultat).toBeInstanceOf(UnauthorizedException);
  expect(appels).toBe(0);
});
```

Three tips:

- **One test, one behavior.** If the name contains "and", often split it into
  two tests.
- **No logic in the test.** A loop or an `if` in a test hides an
  error. We prefer explicit data.
- **Names that describe the behavior.** "rejects a missing token" is
  better than "test validerSession 2".

## 4. Edge cases and errors

A happy test is not enough. Bugs live at the edges:

- the fifth login attempt, just before the blocking;
- an email written with uppercase letters and spaces;
- an empty token;
- a session whose account was deleted;
- an empty cookie, malformed, or whose name looks like `session`;
- an unreadable Argon2id fingerprint;
- an HTTP status without a known label;
- an error that is not an `Error` object.

For errors, we capture the exception and verify its **public shape**:

```ts
const erreur = await service
  .connecter(dto({ mot_de_passe: 'mauvais-mot-de-passe' }))
  .catch((e: unknown) => e);

expect(erreur).toBeInstanceOf(UnauthorizedException);
expect((erreur as UnauthorizedException).getResponse()).toMatchObject({
  title: 'Identifiants invalides',
  status: 401,
});
```

We avoid `try/catch` around several assertions: an assertion that fails would be
confused with the expected error. The `.catch((e) => e)` pattern keeps the test
readable.

## 5. Coverage

Coverage measures the code executed by the tests. Vitest uses the `v8` provider
by default; `@vitest/coverage-v8` is already present in the project.

### 5.1 Read the report

Four numbers appear:

- **Statements**: instructions executed;
- **Branches**: `if` sides, ternaries, `??`, `||`;
- **Functions**: functions called;
- **Lines**: lines executed.

A file can be at 100% of lines and 50% of branches: the test ran the line, but
not both paths of an `if`.

### 5.2 The threshold

The `vitest.config.ts` file sets a global threshold:

```ts
thresholds: {
  statements: 95,
  branches: 90,
  functions: 95,
  lines: 95,
},
```

If a measure falls below the threshold, `npm run test:cov` fails. The threshold
is not decoration: it prevents a silent drop.

### 5.3 What we include and what we exclude

The chapter measures the code that carries a rule: services, guards, pipes,
interceptors, filter, DTO, controllers, validation configuration.

It deliberately excludes:

- `main.ts` and `config/data-source.ts`, which start a process;
- the Nest modules, which only wire dependencies;
- the TypeORM entities, which describe the schema;
- the `infrastructure/depot-*.typeorm.ts` adapters, which speak SQL;
- `src/seed/**`, which fills a real database;
- the `domain/**` files, which contain only types and contracts.

These files are not "hidden": they are verified by the B05 e2e tests and will be
by the B07 integration tests. A unit test must not simulate PostgreSQL to give
itself the impression of covering it.

### 5.4 The trap of the number

100% coverage does not mean 0 bugs. Coverage says what was executed, not what
was verified. A test without an assertion executes code and catches nothing. We
therefore write strong assertions and edge cases.

## 6. Unit, integration, e2e

| Type | What it proves | Example |
|---|---|---|
| **Unit** | An isolated rule, with test doubles. | `AuthService` rejects a suspended account. |
| **Integration** | The real code against a real database or a real adapter. | A migration creates the `session_utilisateur` table. |
| **e2e** | The complete HTTP journey, from the cookie to the database. | Log in, read `/sessions/moi`, log out. |

B06 goes deeper into the first. B05 keeps its e2e tests. B07 will add integration.
The three complement each other; none replaces the others.

## 7. What a unit test must not test

- **The framework.** We do not test that Nest injects a provider or that Express
  reads a header: that is the role of the framework and the e2e tests.
- **The database.** We do not test a SQL query with a fake
  `Repository` hoping to prove that PostgreSQL accepts it. We test
  the adapter in integration.
- **Third-party libraries.** We do not rewrite the Argon2id or
  SHA-256 tests. We only verify that our code calls them correctly.
- **Private details.** A test must not break because a private function
  was renamed. It verifies the public result.
- **Startup.** `main.ts`, the seed and the real reading of the environment
  variables are verified differently.
- **Coverage for its own sake.** Writing an empty test to reach 100%
  brings nothing.
- **Fragile snapshots.** A snapshot of a whole response breaks at the slightest
  added field. We verify the fields that carry a contract.

## 8. Common errors

| Symptom | Cause | Fix |
|---|---|---|
| `vi is not defined` | `globals` disabled and `vi` not imported. | Import `vi` from `vitest`, or enable `globals`. |
| A mock keeps its state from one test to another | The mock is shared and not restored. | Create the test doubles in the test or call `mockRestore`. |
| `Coverage threshold not met` | A branch or a line is not tested. | Read the HTML report and add the missing case. |
| The test passes alone but fails in a suite | `process.env` or a global state is not restored. | Save then restore in `afterEach`. |
| `toHaveBeenCalledWith` fails | The expected object is not the same reference. | Use `expect.objectContaining` or the same variable. |
| The test depends on the time | `Date.now()` makes the result variable. | Fix the data dates, or inject a clock. |
| Coverage includes an untested file | `include` is too broad. | Narrow the `include` or justify an exclusion. |
| `Cannot read properties of undefined` on `getResponse` | The captured error is not an `HttpException`. | Check `toBeInstanceOf` first. |

## 9. Sources

- Vitest — Coverage: <https://vitest.dev/guide/coverage>
- Vitest — Mocking: <https://vitest.dev/guide/mocking>
- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- Martin Fowler — Test Double (January 17, 2006):
  <https://martinfowler.com/bliki/TestDouble.html>

These pages are free and were consulted for this chapter. No text from a paid
course is reproduced.
