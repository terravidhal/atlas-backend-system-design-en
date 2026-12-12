# Contributing

Thank you for wanting to improve Atlas. The repository teaches you to
**measure**: a fix that adds a numerical claim must say on which machine, under
which load and on which date it was obtained.

## Proposing a fix

1. Open an issue or a proposal describing the problem and the expected result.
2. If you change code, run at least:

   ```bash
   cd atlas-core
   npm ci
   npm run lint
   npm run typecheck
   npm test
   ```

3. If you change a number, attach the exact command that reproduces it and the
   measurement conditions (machine, load, versions).
4. If you add a page, keep the repository's tone: address the reader
   informally, explain the **why** of each building block, and always
   distinguish **measured**, **documented** and **assumption**.

## Writing rules

- No anchor-only internal links (`#...`): link the file directly.
- No secret, token, real address or personal data.
- Local test credentials live only in `.env.example`.
- Raw measurement logs are not published. Summarize the numbers: machine, load,
  date, results, decision.
- Commit messages are in English and describe the change.

## Contribution license

By contributing, you agree that:

- the code is published under the MIT license (`LICENSE`);
- the text is published under the CC BY 4.0 license (`LICENSE-docs`).

## Conduct

Be precise and kind. We fix mistakes with facts and measurements, not with
impressions.
