# Bilan — édition anglaise (EN2)

Rapport destiné à Vidhal. État de l'édition anglaise
(`atlas-backend-system-design-en`) après la nuit de travail, avant toute
publication. La source française (`atlas-backend-system-design`) a été lue en
lecture seule et n'a jamais été modifiée.

## 1. En résumé

La traduction est **terminée** et l'audit statique est **passé**. Rien n'est
publié : aucun `remote` n'est configuré et aucun push n'a été fait.

- Traduction EN1 : **284 / 284** documents (`done`), 0 `todo`.
- Liens internes : **328 / 328** valides, aucune ancre pure.
- Secrets réels : **0**. IP réelles : **0**. E-mails réels hors auteur : **0**.
- Villes/pays dans la prose : **0**. Mentions d'IA : **0**.
- Auteur des commits : `terravidhal <infiniterraetincelle@gmail.com>`.

## 2. Ce qui est prêt

- Toute la structure anglicisée (`curriculum/`, `level-0/`, `design/`,
  `nestjs-foundations/`) avec liens réécrits et vérifiés.
- `GLOSSARY.md` (choix de vocabulaire) et `TRANSLATION-STATUS.md`
  (correspondance FR → EN, 284 lignes `done`).
- Audit pré-publication complet dans `AUDIT-EN2.md`.
- Badges et liens vers le dépôt FR corrects ; README avec logo et section
  « run the project » traduits.
- Image de production alignée sur la source FR (mises à jour Debian, retrait de
  `npm` / `npx` / `corepack`).

## 3. Ce qui reste avant de publier

1. **Dockerfile corrigé (fait dans ce commit).** Le commit de synchronisation de
   la nuit avait laissé des `\n` littéraux dans la ligne `RUN npm ci ...`, ce qui
   cassait `docker build`. Ils sont remplacés par de vrais retours à la ligne
   (continuation `\`). À confirmer par un build complet (voir §4).
2. **Créer le dépôt distant** `terravidhal/atlas-backend-system-design-en` puis
   pousser `main` (non fait ici : push interdit dans cette session).
3. **Décider du sort des rapports internes en français** déjà versionnés :
   `BILAN-EN1.md`, `AUDIT-EN2.md`, `BILAN-EN2.md` (et
   `TRANSLATION-STATUS.md`). Ils sont utiles en interne mais en français dans un
   dépôt anglais. Les garder, ou les retirer avant la mise en public.
4. **Relancer la chaîne CI complète** (lint, typecheck, `openapi:check`, tests,
   build, image, compose) sur une machine disponible : elle n'a pas été exécutée
   cette nuit à cause de la charge machine.
5. **Relecture humaine recommandée** par section (`design/` puis
   `nestjs-foundations/`), sans nouvelle traduction (cf. `BILAN-EN1.md`).

## 4. Commandes de vérification à relancer

### 4.1 Contrôles statiques (légers, sans installation ni build)

```bash
# Liens internes
node scripts/check-links.mjs

# Secrets et jetons
grep -rEn 'AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_|sk-[A-Za-z0-9_-]{20,}|-----BEGIN .*PRIVATE KEY-----' . --exclude-dir=.git

# Adresses IP dans les Markdown
grep -rEon '\b([0-9]{1,3}\.){3}[0-9]{1,3}\b' --include=*.md .

# Adresses e-mail uniques
grep -rhoE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}' . | sort -u

# Marqueurs internes ignorés (doit rester hors de HEAD)
git status --ignored --short .vague

# Auteur unique des commits
git log --format='%an <%ae>' | sort -u
```

### 4.2 Chaîne complète (lourde : à lancer plus tard, hors mesure de charge)

```bash
cd atlas-core
npm ci
npm run lint
npm run typecheck
npm run openapi:check
npm run test:unit
npm run test:integration   # nécessite TEST_DATABASE_URL / PostgreSQL
npm run test:e2e           # nécessite TEST_DATABASE_URL / PostgreSQL
npm run test:contract      # nécessite TEST_DATABASE_URL / PostgreSQL
npm run build
docker build --target production -t atlas-core:check .
```

La CI (`.github/workflows/ci.yml`) exécute déjà ces étapes (matrices Node 24 et
26, PostgreSQL 18.7, scan d'image Trivy, smoke compose, liens Markdown) : un
push sur `main` les rejoue automatiquement.

## 5. Remarques mineures (non bloquantes)

- `ADR-XXXX` dans `curriculum/METHOD.md` et
  `.../docs/adr/README.md` est un gabarit de modèle ADR, pas un `TODO` réel.
- Les noms d'assets `atlas-logo-blanc.svg` / `atlas-symbole*.svg` et certains
  termes métier français (`Materiel`, `Emprunt`, `Preteur`…) sont conservés
  volontairement (identité du cours et du code).
- Les références bibliographiques et certains identifiants SQL restent en
  français d'origine (voir `AUDIT-EN2.md`, §3.6).

## 6. Traçabilité

- Auteur des commits : `terravidhal <infiniterraetincelle@gmail.com>`.
- Aucun push, aucun `remote` configuré, rien n'est publié.
- Aucun fichier de la source française modifié.
- Correction de cette passe : `atlas-core/Dockerfile` (continuations de ligne).
