# Bilan — édition anglaise (EN1)

Rapport destiné à Vidhal. Il décrit l'état de la traduction anglaise du cours
public Atlas (`atlas-backend-system-design-en`) par rapport à la source
française (`atlas-backend-system-design-fr`), qui reste en lecture seule.

## 1. Résumé

La première édition anglaise (**EN1**) couvre **l'intégralité** du dépôt
français : **284 documents Markdown sur 284**. Il ne reste aucun document à
traduire. La structure des dossiers et des fichiers a été anglicisée selon les
règles demandées, tous les liens internes ont été réécrits et vérifiés, et le
glossaire de référence est tenu à la racine.

- Documents source (FR) : **284**
- Documents traduits (EN) : **284**
- En attente : **0**
- Volume anglais : **≈ 452 000 mots** (source française : ≈ 467 000 mots)
- Liens relatifs vérifiés : **328**, tous résolus, aucune ancre pure
- Termes de glossaire arrêtés : **120** (`GLOSSARY.md`)

## 2. Ce qui est traduit

| Section | Dossier source | Dossier anglais | Fichiers | Mots (EN) |
|---|---|---|---:|---:|
| Racine | `*.md` | `*.md` | 3 | 1 241 |
| Structure | `docs/STRUCTURE.md` | `docs/STRUCTURE.md` | 1 | 586 |
| Programme | `programme/` | `curriculum/` | 7 | 68 655 |
| Chapitres du niveau 0 | `niveau-0/*.md` | `level-0/*.md` | 7 | 9 937 |
| Méthode de conception | `niveau-0/conception/` | `level-0/design/` | 22 | 59 486 |
| Cours NestJS + exercices + capstone | `niveau-0/fondations-nestjs/` | `level-0/nestjs-foundations/` | 232 | 305 843 |
| Code du fil rouge (docs) | `atlas-core/` | `atlas-core/` | 12 | 6 678 |
| **Total** | | | **284** | **≈ 452 000** |

Renommages structurants appliqués (avec mise à jour des liens) :

- `programme/` → `curriculum/` ;
- `niveau-0/` → `level-0/` ;
- `conception/` → `design/` ;
- `fondations-nestjs/` → `nestjs-foundations/` ;
- noms de fichiers traduits, par exemple
  `01-fondations-nestjs.md` → `01-nestjs-foundations.md`,
  `03-mesurer-par-paliers.md` → `03-measuring-by-load-steps.md`,
  `C-2-cahier-des-charges.md` → `C-2-specifications.md`,
  `13-mise-en-production.md` → `13-going-to-production.md`.

Le glossaire `GLOSSARY.md` fixe les choix de vocabulaire (par exemple
`goulot` → *bottleneck*, `brique` → *building block*, `palier` → *load step*,
`genou` → *knee*) et ces termes sont utilisés partout. `TRANSLATION-STATUS.md`
tient la correspondance fichier source → fichier anglais avec le statut.

## 3. Ce qui reste

**Aucune traduction restante.** Les seuls fragments français présents dans
l'édition anglaise sont volontaires et relèvent de l'identité du contenu :

- les **titres d'ouvrages et de règlements** cités en source (par exemple
  *La méthode Merise*, *Ingénierie des systèmes d'information : Merise deuxième
  génération*, le *Règlement (UE) 2016/679*, les pages CNIL) : ce sont des
  références bibliographiques, laissées dans leur langue d'origine ;
- les **blocs de code** exécutables (identifiants SQL comme `url_originale`,
  `expire_le`, messages de validation de l'API, noms de tests, libellés de
  diagrammes Mermaid) : la règle est de garder les blocs à l'identique, seuls
  les commentaires en français ayant été traduits. Les commentaires de code
  sont désormais tous en anglais ;
- les **noms de dossiers-projets du cours** non listés dans la consigne
  (`nestjs-de-zero`, `A1-premier-controleur`, `projet-01`, `mesures/`…) : ce
  sont des noms de projets/chemins réels du cours, conservés pour ne pas
  casser les références de code.

## 4. Vagues suivantes (découpage cible)

Le découpage de référence reste : d'abord `design/`, puis
`nestjs-foundations/` par lots d'environ 25 000 mots. Ces vagues sont **déjà
couvertes par EN1** ; elles sont listées ici comme plan de reprise si une
relecture devait être refaite par lots.

| Vague | Périmètre | Mots | Lots ~25 k |
|---|---|---:|---:|
| D1 | `level-0/design/` (C-1 à C-4, modèles) | ≈ 20 000 | 1 |
| D2 | `level-0/design/` (C-5 à C-7, modèles) | ≈ 20 000 | 1 |
| D3 | `level-0/design/` (C-8 à C-10, README, SOURCES, modèles) | ≈ 20 000 | 1 |
| N1–N13 | `level-0/nestjs-foundations/` (séries A, B, C, exercices, capstone) | 305 843 | 13 |

Prochaine étape recommandée : **relecture humaine** de l'édition anglaise par
section (design puis nestjs-foundations), sans nouvelle traduction.

## 5. Vérifications effectuées

- **Liens internes** : `node scripts/check-links.mjs` → 328 liens relatifs
  résolus, 0 lien cassé, 0 ancre pure.
- **Chiffres** : pour chacune des 284 paires source/cible, les valeurs
  numériques sont identiques ; seule change la présentation (virgule décimale
  française → point anglais, séparateurs de milliers). Les tableaux, titres et
  blocs de code conservent le même nombre de lignes et de blocs.
- **Reste de français** : aucun texte de prose en français hors blocs de code ;
  les seules occurrences sont les références bibliographiques, le vocabulaire
  métier des exemples et le code conservé à l'identique (voir §3).
- **Code** : `atlas-core/` est repris à l'identique de la source (fichiers et
  commentaires déjà en anglais). Seul le `Dockerfile` diffère : la version
  française contient une modification locale non répercutée ici — à arbitrer
  séparément, hors périmètre traduction.
- **Mentions d'IA** : aucune.
- **Secrets** : aucun secret réel ; seules les valeurs de test locales de
  `.env.example` sont versionnées.

## 6. Divers

- Auteur des commits : `terravidhal <infiniterraetincelle@gmail.com>`.
- Aucun push effectué (dépôt local seulement).
- Fichiers de suivi ajoutés : `GLOSSARY.md`, `TRANSLATION-STATUS.md`,
  `BILAN-EN1.md`.
