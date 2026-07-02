# Site FC Epalinges

Site statique moderne du FC Epalinges — « Soyons fiers de nos couleurs ! »
31 pages générées, hero 3D (Three.js), animations au défilement (GSAP), 100 % autonome (aucune base de données).

## Voir le site en local

```bash
node _build/serve.js
# → http://localhost:4173
```

## Structure

```
fcepalinges-site/
├── index.html               ← accueil (hero 3D)
├── club/…                   ← histoire, entraîneurs, chartes, statuts, terrains, presse
├── comite/
├── les-equipes/…            ← 13 pages équipes + sommaires actifs/seniors/juniors
├── plan-entrainement/
├── inscription/             ← formulaire (ouvre l'e-mail pré-rempli vers le secrétariat)
├── 404.html · sitemap.xml · robots.txt
├── assets/
│   ├── css/style.css        ← design system complet (tokens en :root)
│   ├── js/main.js           ← nav, révélations, compteurs, formulaire
│   ├── js/hero3d.js         ← ballon 3D de l'accueil
│   ├── img/                 ← photos WebP (libres de droits, voir CREDITS.md) + écusson SVG
│   └── docs/                ← PDF (statuts, charte éthique)
└── _build/
    ├── build.js             ← générateur : node _build/build.js
    ├── serve.js             ← serveur local
    └── data/                ← club.json + teams.json (TOUT le contenu est ici)
```

## Modifier le contenu

1. Édite `_build/data/teams.json` (effectifs, staff) ou `_build/data/club.json` (comité, sponsors, presse, chartes…).
2. Régénère : `node _build/build.js`
3. C'est tout — les 31 pages sont réécrites.

## Remplacer les visuels

- **Logo officiel** : remplace `assets/img/crest.svg` (et `favicon.svg`) par le vrai écusson.
- **Photos du club** : remplace les fichiers `assets/img/*.webp` en gardant les mêmes noms
  (ex. `juniors-match.webp` + sa version `-800.webp` pour mobile).
- **PDF manquants** : dépose `organigramme.pdf` et `plan-entrainement.pdf` dans `assets/docs/`
  puis ajoute les liens (pages Comité et Plan d'entraînement).

## Mise en ligne

Le dossier se déploie tel quel sur n'importe quel hébergement statique :

- **Netlify / Vercel / Cloudflare Pages** (gratuit) : glisser-déposer le dossier, ou repo Git.
- **Hébergement classique (Infomaniak, etc.)** : téléverser le contenu du dossier par FTP.
- Domaine : pointer `fcepalinges.ch` vers l'hébergeur. Les URL sont identiques à l'ancien
  site WordPress → **aucune redirection 301 nécessaire**.

Après mise en ligne :
1. Soumettre `https://fcepalinges.ch/sitemap.xml` dans Google Search Console.
2. Mettre à jour la fiche Google Business Profile (lien du site).

## Notes techniques

- SEO : 1 seul `h1`/page, meta descriptions locales, canonical, Open Graph, JSON-LD `SportsClub`.
- Accessibilité : contrastes AA, focus visible, navigation clavier, `prefers-reduced-motion`
  respecté (le 3D et les animations se désactivent).
- Performance : images WebP responsive, lazy-loading, fonts en `swap`. Three.js et GSAP se
  chargent en CDN — sans réseau, le site reste 100 % fonctionnel (photo de secours dans le hero).
- Résultats/classements : liens vers le Matchcenter ACVF (le site ne gère pas les scores).
