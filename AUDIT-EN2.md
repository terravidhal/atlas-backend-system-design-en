# Audit — édition anglaise (EN2)

Rapport destiné à Vidhal. Audit statique de l'édition anglaise
(`atlas-backend-system-design-en`) avant publication publique, mené comme une
relecture exigeante. La source française (dépôt de référence) a été lue en lecture
seule et n'a jamais été modifiée.

## 1. Contexte et périmètre

- Source FR : dépôt local de référence, ouvert en lecture seule.
- Cible EN : dépôt de l'édition anglaise, branche `main`.
- Traduction EN1 : **284 documents sur 284**, statut `done`, aucune entrée `todo`.
- Vérifications **statiques uniquement** : aucun `npm install`, aucun build, aucun
  Docker, aucun test de charge, aucun push.
- Auteur des commits : `terravidhal <infiniterraetincelle@gmail.com>` (13 commits
  vérifiés dans `git log --all --format=%an%x09%ae`).

## 2. Synthèse des contrôles

| # | Contrôle | Commande principale | Résultat |
|---:|---|---|---|
| 1 | Secrets et jetons | `grep -rEn '(AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_|sk-[A-Za-z0-9_-]{20,}|-----BEGIN .*PRIVATE KEY-----)' .` | 0 secret réel |
| 2 | Adresses IP | `grep -rEon '\b([0-9]{1,3}\.){3}[0-9]{1,3}\b' --include=*.md .` | 0 IP réelle ; 52 boucles locales `127.0.0.1` |
| 3 | Adresses e-mail | `grep -rhoE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}' . \| sort -u` | 64 adresses hors auteur, toutes fictives `.test` |
| 4 | Villes et pays | scan Node de la prose (liste de villes/pays) | 0 occurrence |
| 5 | Ancres seules | `node scripts/check-links.mjs` (rejette explicitement les ancres pures) | 0 |
| 6 | Liens internes | `node scripts/check-links.mjs` | 328 liens, 0 cassé, 0 ancre pure |
| 7 | Restes de français | scan Node (prose hors code) | 31 mots témoins / 5 fichiers, tous légitimes ; 1 badge corrigé |
| 8 | Chiffres des tableaux | script Node, 20 paires tirées au hasard (graine 20261212) | 51 tableaux comparés, 0 écart |
| 9 | Badges et dépôt FR | `grep -rn 'atlas-backend-system-design' --include=*.md .` | 3 liens FR, tous corrects ; 0 nom de dossier interne |
| 10 | Mentions d'IA | scan des noms d'outils et de l'historique Git | 0 mention d'attribution ou de génération |
| 11 | Traces locales | scan des chemins absolus et noms d'utilisateur locaux (arbre + historique) | 0 |
| 12 | Marqueurs internes | `git status --ignored --short .vague` | `.vague/` ignoré, absent de `HEAD` |

## 3. Détail des contrôles

### 3.1 Secrets et jetons

Aucun jeton à haute signature (`gh*_`, `github_pat_`, `sk-`, `AKIA`, `xox*`,
`AIza`, bloc de clé privée, JWT) n'apparaît dans l'arbre courant ni dans
l'historique Git (`git log -p --all`).

Les 82 affectations de type `password=`, `secret=` ou `token=` détectées sont
toutes des déclarations de types, des variables de test ou des fixtures :

- `atlas-core/docs/security.md:185` : commande de génération
  `openssl rand -hex 32`, pas un secret ;
- `atlas-core/.env.example` : valeurs de développement explicites
  (`dev_only`, `dev_only_change_me_0123456789abcdef...`), documentées comme
  telles et jamais utilisées en production ;
- fixtures de tests : `PASSWORD`, `MOT_DE_PASSE`, `randomUUID()`, jetons générés
  à l'exécution.

Conclusion : **aucun secret réel versionné**.

### 3.2 Adresses IP

Aucune adresse IP publique ou privée (`10.*`, `172.16-31.*`, `192.168.*`) dans
les fichiers Markdown. Seules des adresses de boucle locale sont utilisées dans
les exemples : `127.0.0.1` (52 occurrences) et `0.0.0.0` lorsque nécessaire.
Aucune adresse de machine réelle.

### 3.3 Adresses e-mail

L'unique adresse réelle est celle de l'auteur, `infiniterraetincelle@gmail.com`.
Les 64 autres adresses uniques sont des exemples réservés au domaine `.test`
(`camille@exemple.test`, `proprietaire@exemple.test`, `alice@example.test`,
`owner@example.test`, etc.). Aucune adresse personnelle ou professionnelle
réelle n'est exposée.

### 3.4 Villes et pays

Le scan de la prose (hors blocs de code et hors titres bibliographiques) ne
trouve **aucun nom de ville ni de pays** : ni Paris, ni Lyon, ni France, ni
aucune autre localisation. Le document de seed le rappelle d'ailleurs
explicitement (« No city or country name is used »).

### 3.5 Ancres et liens internes

- `node scripts/check-links.mjs` :
  `Checked 328 relative links across Markdown files. All relative links
  resolve; no pure anchor links.`
- Aucun lien Markdown dont la cible se réduit à une ancre, aucun attribut HTML
  `href` réduit à une ancre, aucune référence de lien pointant uniquement vers
  une ancre.
- Les liens internes cassés sont donc à **0**.

### 3.6 Restes de français

Scan de la prose après retrait des blocs de code et du code inline :

- Mots témoins `le`, `les`, `des`, `une`, `est` : **31 occurrences dans 5
  fichiers**, toutes justifiées :
  - titres et URL de la CNIL (`Les six grands principes du RGPD`,
    `Les durées de conservation des données`) ;
  - références bibliographiques Merise (`Ingénierie des systèmes
    d'information : Merise deuxième génération`) ;
  - identifiants SQL conservés (`debut_le`, `retour_prevu_le`, `retourne_le`) ;
  - fuseau horaire `EST` (faux positif).
- Accents : **142 lignes dans 16 fichiers**, dont **40 lignes dans 14 fichiers
  de cours** ; le reste correspond aux rapports internes (`BILAN-EN1.md`),
  au glossaire bilingue (`GLOSSARY.md`) et aux références ci-dessus.
- Les termes métier français (`Materiel`, `Emprunt`, `Prêteur`, `Emprunteur`,
  `Membre`) sont conservés volontairement : ils constituent le langage
  ubiquitaire du code et des diagrammes, comme l'explique C-5.
- Les données de démonstration françaises des seeds (`Perceuse`, `Échelle`,
  `Machine à raclette`, `Appareil à fondue`) sont des données d'exemple, pas de
  la prose.

Correction appliquée : le badge `Version française` du `README.md` est passé en
`French version` (URL du badge incluse), seul reste de français corrigeable.

### 3.7 Chiffres des tableaux

Comparaison de **20 paires source/cible tirées au hasard** parmi les 229 paires
qui contiennent des tableaux (graine fixe `20261212`) :

- **51 tableaux** comparés ;
- normalisation des nombres : virgule décimale française → point, séparateurs
  de milliers (espaces ou virgules) supprimés ;
- **0 tableau divergent** (`PAIRS WITH DIFF: 0/20`).

Les valeurs numériques des tableaux sont donc identiques à la source.

### 3.8 Badges et liens vers le dépôt FR

Les cinq badges du `README.md` sont cohérents. Les trois références au dépôt
français pointent toutes vers
`https://github.com/terravidhal/atlas-backend-system-design-fr`. Aucune
référence au nom de travail interne de la source, aucun lien qui confondrait le
dépôt FR et le dépôt EN. Les autres URL GitHub sont des dépendances ou des sources externes
légitimes.

### 3.9 Mentions d'IA et traces locales

- 15 occurrences de `LLM` / `vLLM` / `Anyscale` : contenu technique du cours sur
  l'inférence de modèles, aucune attribution de rédaction à une IA.
- Aucun nom d'outil génératif (`ChatGPT`, `Anthropic`, `Claude`, `Copilot`,
  `Mistral`) dans l'arbre courant ni dans l'historique Git.
- Aucun chemin absolu de machine ni nom d'utilisateur local n'est versionné.

### 3.10 Hygiène du dépôt

- Aucun `TODO`, `FIXME`, `XXX` ou `TBD` dans les Markdown.
- Les marqueurs internes `.vague/*.ok` existent localement mais sont **ignorés**
  par Git (`*.ok` dans `.gitignore`) et **absents de `HEAD`** : ils ne seront
  pas publiés.

## 4. Corrections appliquées

| Fichier | Correction |
|---|---|
| `README.md` | Badge `Version française` → `French version` ; URL du badge `version-fran%C3%A7aise` → `French%20version`, lien FR inchangé et correct. |

Aucune autre correction n'était nécessaire : pas de secret, pas d'IP réelle, pas
d'e-mail réel hors auteur, pas de ville/pays, pas d'ancre seule, pas de lien
interne cassé, pas d'écart numérique dans les tableaux, badges FR corrects.

## 5. Conclusion

L'édition anglaise est **prête pour la publication publique** au regard de cet
audit statique :

- 284/284 documents traduits ;
- 328/328 liens relatifs valides ;
- 0 secret, 0 IP réelle, 0 e-mail réel hors auteur, 0 ville/pays, 0 ancre seule ;
- 20 paires de tableaux contrôlées, 51 tableaux, 0 écart numérique ;
- badges et liens FR corrects ;
- aucune mention d'IA ni trace de machine.

Le seul correctif fonctionnel était le libellé du badge du `README.md`.

## 6. Traçabilité

- Commit d'audit : auteur `terravidhal <infiniterraetincelle@gmail.com>`.
- Aucun push effectué.
- Aucun fichier de la source française modifié.
- Scripts d'analyse temporaires utilisés en local puis supprimés ; l'arbre
  versionné ne contient que `AUDIT-EN2.md` et le correctif du `README.md`.
