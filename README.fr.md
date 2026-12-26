# MIT minus — `MITNC-1.0` pour n'importe quelle entreprise (Tableau périodique de licences)

[![Générateur interactif](https://img.shields.io/badge/Builder-ctannh.github.io%2Fmit--minus-d9291c?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/)
[![Exemple : MIT minus AGMO](https://img.shields.io/badge/MIT%20minus-AGMO-d9291c?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/?ban=anthropic,google,microsoft,openai)
[![No-AI global : MIT minus AI](https://img.shields.io/badge/MIT%20minus-AI-141413?style=flat-square&labelColor=141413)](https://ctannh.github.io/mit-minus/?noai=1)
[![Licence de l'outil : MIT pur](https://img.shields.io/badge/Tool%20License-Pure%20MIT-147a42?style=flat-square&labelColor=141413)](./LICENSE)

[English](./README.md) · [简体中文](./README.zh-CN.md) · **Français**

[![MIT minus — Tableau périodique des entreprises exclues](./assets/og-card.png)](https://ctannh.github.io/mit-minus/)

**[`MITNC-1.0`](https://github.com/the-shop/mitnc) généralisé à n'importe quelle entreprise et à 9 licences de base (`MIT`, `Apache-2.0` → `Permissive-P`, `BSD-3`, `BSD-2`, `ISC`, `Unlicense`, `MPL-2.0`, `Net-Copyleft` → `Affero-Derived`, `CC-BY-4.0`) — avec menus déroulants de permissions par entreprise, option globale anti-entraînement IA et déploiement en un clic.**

*(Note : pour préserver la cohérence juridique et la compatibilité SPDX, le texte du fichier `LICENSE` généré reste rédigé en anglais.)*

`mit-minus` classe **40 grands laboratoires IA, fournisseurs cloud, fabricants de puces, robots d'indexation et plateformes médias** sous forme d'un véritable **tableau périodique en 2D** :

- **Les colonnes (`I`–`X`)** regroupent les entités par secteur (`AI·US`, `AI·OPEN`, `CN·MEGA`, `CN·CLOUD`, `AI·DATA`, `B2B·SaaS`, `IP·GOV`, `SILICON`, `CLOUD`, `CONSUMER`), complétées par une rangée inférieure `31–40` (outils dev, IA émergentes et médias).
- **Les lignes (`P1`–`P4`)** classent les sociétés par valorisation décroissante (affichée en bas à droite façon masse atomique : `3.5T`, `300B`, `62B`).
- **Symboles chimiques sans collision + formules compactes (`3AO`, `2A`) :** Chaque initiale unique conserve son symbole exact de 1 à 2 caractères (`O` OpenAI, `A` Anthropic, `Ap` Apple, `Am` Amazon, `G` Google, `M` Microsoft → **`MIT minus AGMO`** / `LicenseRef-MIT-minus-A-G-M-O`). Dès que 2 entreprises sélectionnées ou plus partagent la même initiale, elles se regroupent en notation chimique à multiplicateur frontal sans indice (ex. Anthropic + Alibaba + Apple + OpenAI → **`MIT minus 3AO`**, les 40 sociétés → **`MIT minus 6A2B3C2DG2H2I5M3N2O2PRd4S2TWnXZ`**), accompagnée d'une empreinte SPDX hexadécimale de 4 caractères sans jamais émettre d'alias `ALL` trompeur.

**[Ouvrir le générateur interactif → ctannh.github.io/mit-minus](https://ctannh.github.io/mit-minus/)**

---

## Fonctionnalités principales

- **Interdiction globale d'entraînement IA (`No AI (Any)` / `--no-ai`) :** Interdit l'entraînement de modèles IA/ML, les corpus candidats ou intermédiaires, le scraping et la distillation à **tout acteur dans le monde** — entreprise, projet académique ou modèle open-weight (`MIT minus AI` / `LicenseRef-MIT-minus-AI`) — tout en protégeant explicitement le développement logiciel humain, la compilation, la recherche de code et les usages commerciaux hors IA. Utilisable seul ou cumulé avec des exclusions nominatives (`MIT minus AI + AGMO`).
- **9 licences de base (respect des marques & copyleft réseau indépendant) :** Commence neutre en `MIT` pur (OSI). Prend en charge **MIT**, **Apache-2.0** (renommée proprement **`Permissive-P`** dès qu'une exclusion est active, conformément aux règles de marque de l'ASF, avec licence de brevets, clause de rétorsion et conservation du fichier `NOTICE`), **BSD-3**, **BSD-2**, **ISC**, **Unlicense**, **MPL-2.0**, **Net-Copyleft** (**`Affero-Derived`**, copyleft réseau/SaaS indépendant hors FSF qui ferme la faille de suppression de l'AGPLv3 §7) et **CC-BY-4.0** (textes, visuels, articles, jeux de données, poids).
- **Menus déroulants de permissions par entreprise :** Cliquez sur le badge (`− ▾`) d'une tuile exclue, sur un jeton de la formule ou faites un clic droit pour combiner préréglages rapides (`Ban All`, `No AI`, `Non-Comm`, `Custom`) et **4 menus déroulants** (`AI & Data Restrictions`, `Usage & Endpoints`, `Permitted Carve-Outs`, `Custom Clause`) avec cases individuelles et boutons `Block all` / `Allow all` / `Clear`. Tout se met à jour en direct dans la section 2(d) de `LICENSE`, `AGENTS.md`, le simulateur `Test It`, la CLI `--rule id:g:<10bits>`, `mit-minus.json` et l'URL `?rules=`.
- **Synchronisation automatique (`mit-minus sync`) :** Déposez un fichier déclaratif [`mit-minus.json`](./schemas/mit-minus.schema.json) abonné aux listes auditables de [`feeds/`](./feeds/index.json) (`frontier-ai`, `ai-scrapers`, `big-tech`, `china-ai`, `ai-coders`, `community-top-5` en direct, ou **votre propre flux JSON HTTPS**), gardez une liste blanche `allow` prioritaire sur tout flux, et laissez le workflow GitHub Actions ouvrir automatiquement une Pull Request dès qu'une liste évolue.
- **Déploiement en un clic (`⚡ Deploy`) :** Commit direct dans l'éditeur web GitHub avec `LICENSE` prérempli, téléchargement instantané d'une archive `.zip` prête à l'emploi (`LICENSE`, `AGENTS.md`, `.well-known/tdmrep.json`, `robots.txt`, `SETUP.md` + config Auto-Sync optionnelle), ou commande CLI en une ligne.
- **Simulateur de conformité (`Test It`) :** Teste en direct 6 scénarios concrets (développeur indépendant, pipeline d'entraînement IA, ingénieur hors IA, agent de code / API IA, évaluation sponsorisée par un tiers et hébergement GitHub).
- **Moteur juridique (`Concise` / `Hardened`) :** En-tête explicite `Status: Source-Available License`, blocage des corpus d'entraînement candidats ou intermédiaires (même filtrés ou supprimés par la suite), délimitation claire de l'usage privé hors travail des employés, frontière stricte de transmission de contenu vers des endpoints restreints (sans exception ZDR, avec exemption de la télémétrie sans code et des modèles locaux), résiliation automatique en cas de rachat/fusion (M&A), rattrapage de 30 jours limité à une première violation involontaire d'un licencié non exclu, et clause de non-cession de marque. Le mode **Hardened** ajoute une section `0. DEFINITIONS.` et les clauses TDM internationales (Directive UE 2019/790 art. 4(3), loi japonaise art. 30-4, Singapour ss. 243–244, États-Unis `17 U.S.C. § 107(4)`, droit sui generis des bases de données et `17 U.S.C. § 1202`).
- **Statistiques communautaires & promotion automatique :** [`scripts/aggregate-stats.mjs`](./scripts/aggregate-stats.mjs) comptabilise toutes les 6 heures les choix uniques (1 vote par compte GitHub) et promeut automatiquement toute entité personnalisée choisie par **3 utilisateurs distincts** dans [`data/community-entities.json`](./data/community-entities.json).

---

## Application à un dépôt

### 1. Générer `LICENSE` via le web ou la CLI

Utilisez **⚡ Deploy** dans le [générateur web](https://ctannh.github.io/mit-minus/), ou lancez la CLI sans dépendance (Node 18+) :

```bash
# interdiction globale d'entrainement IA -> MIT minus AI
npx github:CTanNH/mit-minus --no-ai --holder "YOUR NAME" --write

# anthropic uniquement (style MITNC-1.0)
npx github:CTanNH/mit-minus --preset mitnc --holder "YOUR NAME" --write

# big 4 IA -> MIT minus AGMO
npx github:CTanNH/mit-minus --preset agmo --holder "YOUR NAME" --write

# net-copyleft (affero-derived hors FSF) + mode hardened
npx github:CTanNH/mit-minus --base agpl-derived --preset agmo --hardened --holder "YOUR NAME" --write

# apache-2.0 -> Permissive-P, modeles fermes, entrainement IA uniquement
npx github:CTanNH/mit-minus --base apache-2.0 --preset closed-ai --scope ai-only --holder "YOUR NAME" --write

# les 14 entites avec robots d'indexation IA documentes + robots.txt
npx github:CTanNH/mit-minus --preset scrapers --robots --holder "YOUR NAME" --write

# regles differentes par entreprise
npx github:CTanNH/mit-minus --preset agmo --rule google:ai --rule microsoft:nc --rule "openai:custom:No Codex ingestion" --write

# fusion automatique des initiales identiques -> 4A
npx github:CTanNH/mit-minus --ban anthropic,apple,amazon,alibaba --holder "YOUR NAME" --write
```

### 2. Métadonnées des gestionnaires de paquets

Utilisez l'identifiant SPDX personnalisé généré (ex. `LicenseRef-MIT-minus-A-G-M-O`) :

- **`package.json` (npm / Node / TypeScript) :**
  ```json
  "license": "SEE LICENSE IN LICENSE"
  ```
- **`Cargo.toml` (Rust) :**
  ```toml
  license-file = "LICENSE"
  ```
  *(Supprimez toute clé `license = "..."` existante : Cargo n'autorise pas les deux simultanément.)*
- **`pyproject.toml` (Python, PEP 639) :**
  ```toml
  license = "LicenseRef-MIT-minus-A-G-M-O"
  license-files = ["LICENSE"]
  ```

### 3. Synchronisation automatique multi-dépôts

Abonnez-vous à un flux intégré ou hébergez votre propre flux JSON pour synchroniser vos dépôts par Pull Request :

```bash
# creer mit-minus.json + workflow PR hebdomadaire
npx github:CTanNH/mit-minus init --subscribe frontier-ai --allow microsoft --holder "YOUR NAME" --workflow

# verifier les differences ou ecrire localement
npx github:CTanNH/mit-minus sync
npx github:CTanNH/mit-minus sync --write

# lister les flux officiels
npx github:CTanNH/mit-minus feeds
```

Par défaut, le workflow ouvre une **Pull Request** au lieu de pousser directement sur `main`, ce qui vous laisse relire chaque changement avant fusion. Ajoutez `"allow": ["company-id"]` dans `mit-minus.json` pour empêcher toute exclusion d'une entité donnée.

---

## Feuille de route

- **Fait — Tableau de 40 entreprises, 9 bases, `No AI (Any)` et menus de règles déroulants :** 9 licences de base (`Permissive-P` et `Affero-Derived` inclus), cases à cocher par entreprise, clauses juridiques durcies, simulateur et déploiement en un clic.
- **Fait — `mit-minus sync` v1 (flux abonnables + bot PR) :** `mit-minus.json` avec schéma JSON, 6 flux auditables, liste blanche `allow`, URL HTTPS personnalisées et workflow PR sans action tierce.
- **À venir — Flux signés / épinglés et lockfile (`mit-minus.lock`) :** Épinglage par SHA de commit ou manifeste signé pour vérifier l'intégrité des flux en CI avant d'ouvrir une PR.
- **À venir — Studio de flux personnel et synchronisation d'organisation :** Éditeur web pour publier votre propre liste JSON et synchroniser tous vos projets depuis une source unique.
- **Prévu — Gouvernance communautaire et flux RSS des changements :** Critères publics par PR pour l'ajout/retrait d'entités avec sources datées.

---

## Remarques importantes

- **Source-Available, pas Open Source (OSI) ni Logiciel Libre (FSF) :** Exclure des entités ou restreindre un domaine d'usage contrevient aux [sections 5 et 6 de l'Open Source Definition](https://opensource.org/osd). GitHub affiche ces licences comme `Other`. Cliquez sur **Clear** pour revenir à une licence OSI pure.
- **Compatibilité GPLv3 :** La clause de transmission de la section 1 ajoute une restriction incompatible avec la section 7 de la GPLv3.
- **Code tiers et amont :** N'appliquez ces licences qu'au code dont vous détenez les droits ; le changement de licence vaut pour l'avenir et ne supprime jamais les mentions des dépendances amont.
- **Ne constitue pas un conseil juridique :** Outil fourni en l'état ; consultez un juriste qualifié pour tout besoin formel.

## Communauté

Partagé avec et soutenu par la communauté open-source [LINUX DO](https://linux.do/).

## Licence

Ce générateur, la CLI, le module ZIP et le moteur de statistiques sont publiés sous la licence OSI standard [**MIT License**](./LICENSE).
