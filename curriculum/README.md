# Curriculum

The curriculum describes **the whole** path, from level 0 to level 4. It does not
depend on the published level: it serves as a map and a coverage contract.

| Document | Content |
|---|---|
| [CURRICULUM.md](CURRICULUM.md) | Levels N0 to N4, the steps of the golden thread, the capstones, the pattern matrix, the exit gates |
| [CATALOG.md](CATALOG.md) | The catalog of backend architecture patterns, with the problem, the solution, the trade-offs and the measurement |
| [REAL-WORLD-CASES.md](REAL-WORLD-CASES.md) | Real company cases (e-commerce, streaming, chat, payments, search…) and what can be reproduced from them |
| [LAB.md](LAB.md) | The tools to simulate and measure: load, latency, failures, queues, databases, object storage, local Kubernetes, observability |
| [SOURCES.md](SOURCES.md) | The verified, dated sources, with their limits |
| [METHOD.md](METHOD.md) | The learning method: measurement, smallest building block, decision document |

## How to use it

- You are reading a chapter of `level-0/` and you want the theory of a pattern:
  open `CATALOG.md` at the matching family.
- You want to know what comes next: read `CURRICULUM.md`, section by section.
- You want to reproduce a real case: start from `REAL-WORLD-CASES.md`, then pick a
  tool in `LAB.md`.
- You want to check a claim: look up the source code in
  `SOURCES.md`.

The curriculum always distinguishes **measured**, **documented** and **assumption**. A
design decision cites at least one measurement or one documented source.
