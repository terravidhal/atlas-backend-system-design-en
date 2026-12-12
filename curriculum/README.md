# Programme

Le programme décrit **tout** le parcours, du niveau 0 au niveau 4. Il ne dépend
pas du niveau publié : il sert de carte et de contrat de couverture.

| Document | Contenu |
|---|---|
| [CURRICULUM.md](CURRICULUM.md) | Les niveaux N0 à N4, les étapes du fil rouge, les capstones, la matrice des patterns, les portes de sortie |
| [CATALOG.md](CATALOG.md) | Le catalogue des patterns d'architecture backend, avec le problème, la solution, les compromis et la mesure |
| [REAL-WORLD-CASES.md](REAL-WORLD-CASES.md) | Les cas d'entreprises réelles (e-commerce, streaming, chat, paiements, recherche…) et ce qu'on peut en reproduire |
| [LAB.md](LAB.md) | Les outils pour simuler et mesurer : charge, latence, pannes, files, bases, stockage objet, Kubernetes local, observabilité |
| [SOURCES.md](SOURCES.md) | Les sources vérifiées, datées, avec leurs limites |
| [METHOD.md](METHOD.md) | La méthode d'apprentissage : mesure, brique minimale, document de décision |

## Comment s'en servir

- Tu lis un chapitre de `level-0/` et tu veux la théorie d'un pattern :
  ouvre `CATALOG.md` à la famille correspondante.
- Tu veux savoir ce qui vient après : lis `CURRICULUM.md`, section par section.
- Tu veux reproduire un cas réel : pars de `REAL-WORLD-CASES.md`, puis choisis un
  outil dans `LAB.md`.
- Tu veux vérifier une affirmation : cherche le code de source dans
  `SOURCES.md`.

Le programme distingue toujours **mesuré**, **documenté** et **hypothèse**. Une
décision d'architecture cite au moins une mesure ou une source documentée.
