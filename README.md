# KORE Launcher — Site web & Documentation (GitHub Pages)

Site vitrine et documentation bilingue (**FR / EN**) de **[KORE Launcher](https://github.com/kaz-SH/KORE-launcher)**, hébergé sur **GitHub Pages** sans dépendance externe.

## Structure

- `content/` — Sources Markdown du wiki (FR + `content/en/` EN), copiées depuis `KORE-launcher/docs/`.
- `assets/images/` — Captures d'écran du launcher et d'Oracle Cloud (23 PNG).
- `assets/styles.css` & `assets/app.js` — Thème sombre indigo/slate, recherche `Ctrl+K`, copie de code et lightbox.
- `scripts/build.js` — Générateur statique Node.js (zéro dépendance npm).
- `index.html`, `en/index.html`, `docs/`, `en/docs/`, `404.html` — Pages HTML générées servies par GitHub Pages (`.nojekyll`).

## Regénérer le site

Après modification d'un fichier dans `content/` :

```bash
node scripts/build.js
```

Puis commitez et poussez sur `main`.
