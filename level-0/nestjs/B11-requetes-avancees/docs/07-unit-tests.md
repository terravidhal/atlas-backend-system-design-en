# In-depth unit tests — chapter B06 notes

> This document complements `GUIDE.md`. It explains the concepts that come back
> in tests: test doubles, the Arrange/Act/Assert rhythm, edge cases, coverage and
> the boundary with the other forms of testing.

## 1. What a unit test isolates

A unit test verifies **one rule** by running as little as possible around it. We
instantiate the class by hand or with a small test module, then replace its
dependencies with doubles.

Example: `AuthService.connecter` must not open a real PostgreSQL connection to
prove that a wrong password is rejected. The test provides an in-memory repository
and a dummy hasher. The rule tested stays the same: deciding whether the login is
accepted.

A unit test answers a precise question:

- "What does this service return when the account is suspended?"
- "Does the guard call session verification when the cookie is missing?"
- "Does the filter keep `retry_after_secondes` for a `429`?"

It does not answer "does PostgreSQL accept this migration?" or "does the cookie
really reach the browser?". These questions belong to integration tests and e2e
tests.

## 2. Test doubles

A double replaces a production object during a test. Martin Fowler groups several
roles under the term **Test Double**. The vocabulary helps choose the right
double.

| Role | Definition | Example in B06 |
|---|---|---|
| **Dummy** | Object passed but never used, only to fill a parameter. | An empty request cast to `RequeteAuthentifiee` to prove that a missing session throws an error. |
| **Stub** | Response prepared in advance, without logic. | `authAvec(async () => null)` in the guard tests. |
| **Spy** | Double that records calls, often placed on a real object. | `vi.spyOn(Logger.prototype, 'error')` to keep a log from polluting the output. |
| **Mock** | Double programmed with expectations on the calls received. | `vi.fn().mockResolvedValue(...)` for a controller service, then `toHaveBeenCalledWith(...)`. |
| **Fake** | Real simplified implementation, usable in memory. | `DepotSessionFake`, `DepotUtilisateurFake`, `DepotTentativeFake`. |

### 2.1 When to choose a fake

A **fake** is useful when the contract has state and several calls matter. A
session repository must be able to create a row, read it back and then delete it.
A simple stub is not enough: the test wants to check the state after several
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
TypeScript flags the fake for correction: this is a useful guarantee.

### 2.2 When to choose a stub

A **stub** returns a fixed value. It is enough when the test does not care about
the state, only about the response.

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

A **spy** observes an existing object without fully rewriting it. It is used to
check that a call took place, or to neutralize a side effect.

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

A **mock** is a double whose interactions are verified. It is the right choice at
a boundary: a controller must call its service with the right arguments and set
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

### 2.6 The selection rule

1. Prefer a **fake** when the state matters.
2. Prefer a **stub** when a fixed response is enough.
3. Use a **spy** to observe a real object.
4. Use a **mock** when the interaction itself is the behavior to prove.
5. Avoid useless doubles: a simple real object (a date, a string, a DTO) makes the
   test more readable.

## 3. Arrange / Act / Assert

A readable test reads in three steps:

1. **Arrange**: prepare the data and the doubles.
2. **Act**: run the tested action, only once if possible.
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

Three pieces of advice:

- **One test, one behavior.** If the name contains "and", often split it into two
  tests.
- **No logic in the test.** A loop or an `if` in a test hides an error. Explicit
  data is preferred.
- **Names that describe the behavior.** "rejects a missing token" is better than
  "test validerSession 2".

## 4. Edge cases and errors

A happy test is not enough. Bugs live at the edges:

- the fifth login attempt, just before the block;
- an email written with uppercase letters and spaces;
- an empty token;
- a session whose account has been deleted;
- an empty, malformed cookie, or one whose name resembles `session`;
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

Coverage measures the code executed by the tests. Vitest uses the `v8` provider by
default; `@vitest/coverage-v8` is already present in the project.

### 5.1 Reading the report

Four numbers appear:

- **Statements**: executed instructions;
- **Branches**: sides of `if`, ternaries, `??`, `||`;
- **Functions**: called functions;
- **Lines**: executed lines.

A file can be at 100% of lines and 50% of branches: the test executed the line,
but not both paths of an `if`.

### 5.2 The threshold

The `vitest.config.ts` file fixes a global threshold:

```ts
thresholds: {
  statements: 95,
  branches: 90,
  functions: 95,
  lines: 95,
},
```

If a measure falls below the threshold, `npm run test:cov` fails. The threshold is
not decoration: it prevents a silent drop.

### 5.3 What is included and what is excluded

The chapter measures the code that carries a rule: services, guards, pipes,
interceptors, the filter, DTOs, controllers, validation configuration.

It deliberately excludes:

- `main.ts` and `config/data-source.ts`, which start a process;
- the Nest modules, which only wire dependencies;
- the TypeORM entities, which describe the schema;
- the `infrastructure/depot-*.typeorm.ts` adapters, which speak SQL;
- `src/seed/**`, which fills a real database;
- the `domain/**` files, which contain only types and contracts.

These files are not "hidden": they are verified by the e2e tests of B05 and will be
by the integration tests of B07. A unit test must not simulate PostgreSQL to give
itself the impression of covering it.

### 5.4 The trap of the number

100% coverage does not mean 0 bugs. Coverage says what was executed, not what was
verified. A test without assertions executes code and catches nothing. So we write
strong assertions and edge cases.

## 6. Unit, integration, e2e

| Type | What it proves | Example |
|---|---|---|
| **Unit** | An isolated rule, with doubles. | `AuthService` rejects a suspended account. |
| **Integration** | The real code against a real database or a real adapter. | A migration creates the `session_utilisateur` table. |
| **e2e** | The full HTTP path, from the cookie to the database. | Log in, read `/sessions/moi`, log out. |

B06 goes deeper into the first. B05 keeps its e2e tests. B07 will add integration.
The three complement each other; none replaces the others.

## 7. What a unit test must not test

- **The framework.** We do not test that Nest injects a provider or that Express
  reads a header: that is the role of the framework and of the e2e tests.
- **The database.** We do not test a SQL query with a fake `Repository` hoping to
  prove that PostgreSQL accepts it. We test the adapter in integration.
- **Third-party libraries.** We do not rewrite the tests of Argon2id or SHA-256.
  We only verify that our code calls them correctly.
- **Private details.** A test must not break because a private function was
  renamed. It verifies the public result.
- **Startup.** `main.ts`, the seed and the real reading of environment variables
  are verified differently.
- **Coverage for its own sake.** Writing an empty test to reach 100% brings
  nothing.
- **Fragile snapshots.** A snapshot of a whole response breaks at the slightest
  added field. We verify the fields that carry a contract.

## 8. Common errors

| Symptom | Cause | Fix |
|---|---|---|
| `vi is not defined` | `globals` disabled and `vi` not imported. | Import `vi` from `vitest`, or enable `globals`. |
| A mock keeps its state from one test to the next | The mock is shared and not restored. | Create the doubles in the test or call `mockRestore`. |
| `Coverage threshold not met` | A branch or a line is not tested. | Read the HTML report and add the missing case. |
| The test passes alone but fails in the suite | `process.env` or a global state is not restored. | Save then restore in `afterEach`. |
| `toHaveBeenCalledWith` fails | The expected object is not the same reference. | Use `expect.objectContaining` or the same variable. |
| The test depends on the time | `Date.now()` makes the result variable. | Fix the data dates, or inject a clock. |
| Coverage includes an untested file | `include` is too broad. | Restrict the `include` or justify an exclusion. |
| `Cannot read properties of undefined` on `getResponse` | The captured error is not an `HttpException`. | Check `toBeInstanceOf` first. |

## 9. Sources

- Vitest — Coverage: <https://vitest.dev/guide/coverage>
- Vitest — Mocking: <https://vitest.dev/guide/mocking>
- NestJS — Testing: <https://docs.nestjs.com/fundamentals/testing>
- Martin Fowler — Test Double (January 17, 2006):
  <https://martinfowler.com/bliki/TestDouble.html>

These pages are free and were consulted for this chapter. No text from a paid
course is reproduced.
