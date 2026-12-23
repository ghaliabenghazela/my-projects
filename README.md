# Travaux Pratiques Programmation Web — ESEN La Manouba (2026-2027)

Dépôt contenant les **5 mini-projets HTML5 / CSS3 / JavaScript** réalisés sans framework ni bibliothèque externe.

## À personnaliser avant le dépôt

1. Renommez le dossier principal (et le dépôt GitHub) sous la forme `prenom-nom-tp-web` (minuscules, sans espaces ni accents).
2. Remplacez les mentions `Prénom Nom`, `Filière` et les coordonnées d'exemple dans :
   - `index.html`
   - `cv-portfolio/index.html`
3. Vous pouvez remplacer `cv-portfolio/images/photo-profil.svg` par votre propre photo (ou conserver l'illustration SVG créée pour le projet).

## Structure du dépôt

```text
prenom-nom-tp-web/
├── index.html
├── css/style.css
├── cv-portfolio/
│   ├── index.html
│   ├── css/style.css
│   ├── js/script.js
│   └── images/
├── restaurant/
│   ├── index.html
│   ├── css/style.css
│   ├── js/script.js
│   └── images/
├── todo-list/
│   ├── index.html
│   ├── css/style.css
│   └── js/script.js
├── convertisseur/
│   ├── index.html
│   ├── css/style.css
│   └── js/script.js
└── pierre-feuille-ciseaux/
    ├── index.html
    ├── css/style.css
    ├── js/script.js
    └── images/
```

## Déploiement sur GitHub Pages

1. Créez un dépôt **public** sur GitHub nommé `prenom-nom-tp-web`.
2. Initialisez Git et envoyez vos fichiers (avec des commits réguliers) :
   ```bash
   git init
   git add .
   git commit -m "Ajout de la structure initiale et des 5 mini-projets"
   git branch -M main
   git remote add origin https://github.com/votre-pseudo/prenom-nom-tp-web.git
   git push -u origin main
   ```
3. Sur GitHub : **Settings → Pages → Source : branche `main`, dossier `/ (root)` → Save**.
4. Vérifiez l'accès en ligne à :
   - `https://votre-pseudo.github.io/prenom-nom-tp-web/`
   - `https://votre-pseudo.github.io/prenom-nom-tp-web/cv-portfolio/`
   - `https://votre-pseudo.github.io/prenom-nom-tp-web/restaurant/`
   - `https://votre-pseudo.github.io/prenom-nom-tp-web/todo-list/`
   - `https://votre-pseudo.github.io/prenom-nom-tp-web/convertisseur/`
   - `https://votre-pseudo.github.io/prenom-nom-tp-web/pierre-feuille-ciseaux/`

## Vérification avant remise

- Validez chaque page HTML sur le validateur W3C (`https://validator.w3.org/`).
- Vérifiez la casse exacte de tous les noms de fichiers (`style.css`, `script.js`, dossiers en minuscules).
- Testez l'affichage responsive (mobile, tablette, ordinateur) dans les outils développeur (touche `F12`).
- Remettez uniquement le lien du dépôt GitHub dans la feuille partagée par l'enseignant.
