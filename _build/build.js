#!/usr/bin/env node
/* ============================================================
   FC Epalinges — Générateur de site statique
   node _build/build.js  → génère toutes les pages dans la racine
   ============================================================ */
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const club = JSON.parse(fs.readFileSync(path.join(__dirname, "data/club.json"), "utf8"));
const teamsData = JSON.parse(fs.readFileSync(path.join(__dirname, "data/teams.json"), "utf8"));
const teams = teamsData.teams;
const NB_TEAMS = teams.length;
const SITE = "https://fcepalinges.ch";
const YEAR = new Date().getFullYear();
const AGE = YEAR - club.founded;

/* ---------- Icônes SVG (Lucide-like, trait 2) ---------- */
const svg = (inner, vb = "0 0 24 24") =>
  `<svg viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const I = {
  arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  chevron: svg('<path d="m6 9 6 6 6-6"/>'),
  external: svg('<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'),
  pin: svg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
  phone: svg('<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.22a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>'),
  mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>'),
  download: svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'),
  menu: svg('<path d="M4 6h16M4 12h16M4 18h16"/>'),
  close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
  trophy: svg('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21 1.18.54 2.03 2.03 2.03 3.79M18 2H6v7a6 6 0 0 0 12 0V2Z"/>'),
  users: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
  calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
  shirt: svg('<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23Z"/>'),
  heart: svg('<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>'),
  star: svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'),
  target: svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'),
  whistle: svg('<circle cx="8.5" cy="14.5" r="5.5"/><path d="M14 13.7V9a2 2 0 0 1 2-2h5l1 3-8 4M8.5 14.5h.01"/>'),
  ball: svg('<circle cx="12" cy="12" r="10"/><path d="M12 7.5 16 10l-1.5 4.7h-5L8 10l4-2.5ZM12 2v5.5M16 10l5-1.5M15 22l-.5-7.3M9 22l.5-7.3M3 8.5 8 10"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  handshake: svg('<path d="m11 17 2 2a1 1 0 1 0 3-3M14 14l2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4M3 4l2.8 10.29a1 1 0 0 0 1.5.6l1.7-1"/>'),
  file: svg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>')
};

/* ---------- Helpers ---------- */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const initials = (name) => name.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();
const catColor = (cat) => cat === "actifs" ? "rouge" : "vert";
const teamPlayerCount = (t) => (typeof t.playerCount === "number" ? t.playerCount : t.players.length);
const teamCoachCount = (t) => (typeof t.coachCount === "number" ? t.coachCount : t.staff.length);

/* Fil d'ariane */
function breadcrumbs(rel, trail) {
  const items = [`<a href="${rel}">Accueil</a>`]
    .concat(trail.map((t, i) =>
      i === trail.length - 1
        ? `<span aria-current="page">${esc(t.label)}</span>`
        : `<a href="${rel}${t.href}">${esc(t.label)}</a>`));
  return `<nav class="breadcrumbs" aria-label="Fil d'ariane">${items.join('<span class="sep" aria-hidden="true">/</span>')}</nav>`;
}

/* ---------- Layout ---------- */
function layout(page) {
  const rel = "../".repeat(page.depth);
  const canonical = `${SITE}/${page.path ? page.path + "/" : ""}`;
  const ogImage = `${SITE}/assets/img/hero-ball-sunset.webp`;
  const isHome = page.path === "";

  const active = (key) => page.nav === key ? ' is-active' : '';

  const clubLinks = [
    ["club/histoire/", "Histoire"],
    ["comite/", "Comité"],
    ["club/entraineurs/", "Entraîneurs"],
    ["club/chartes/", "Chartes"],
    ["club/statuts/", "Statuts"],
    ["club/terrains/", "Terrains"],
    ["club/le-fc-epalinges-dans-la-presse/", "Presse & distinctions"],
    ["on-s-en-foot/", "On s'en foot"]
  ];
  const teamGroups = [
    ["Actifs", teams.filter(t => t.category === "actifs")],
    ["Juniors", teams.filter(t => t.category === "juniors")],
    ["École de foot", teams.filter(t => t.category === "ecole")]
  ].filter(([, group]) => group.length > 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsClub",
    "name": "FC Epalinges",
    "alternateName": "Football Club Epalinges",
    "url": SITE,
    "logo": `${SITE}/assets/img/logo-512.png`,
    "slogan": club.motto,
    "foundingDate": "1962",
    "sport": "Football",
    "award": "Club de l'année 2023 — Mérites Sportifs Vaudois",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": "Epalinges",
      "postalCode": "1066",
      "addressRegion": "Vaud",
      "addressCountry": "CH"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "Inscriptions",
      "email": club.contact.email,
      "telephone": club.contact.phoneIntl
    },
    "memberOf": ["ASF", "ACVF"]
  };

  return `<!DOCTYPE html>
<html lang="fr" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="FC Epalinges">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta property="og:locale" content="fr_CH">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0c0c0e">
<link rel="icon" type="image/png" href="${rel}assets/img/favicon-64.png">
<link rel="apple-touch-icon" href="${rel}assets/img/logo-192.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="${rel}assets/css/style.css">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
${page.head || ""}
</head>
<body>
<a class="skip-link" href="#contenu">Aller au contenu</a>

<header class="site-header">
  <div class="nav-bar">
    <a class="brand" href="${rel || "./"}" aria-label="FC Epalinges — Accueil">
      <span class="brand-chip"><img src="${rel}assets/img/logo-192.png" alt="" width="40" height="40"></span>
      <span class="brand-name">FC Epalinges<small>Depuis 1962</small></span>
    </a>
    <nav aria-label="Navigation principale">
      <ul class="nav-list">
        <li>
          <a class="nav-link${active("club")}" href="${rel}club/" data-dropdown aria-controls="dd-club" aria-expanded="false" aria-haspopup="true">Le club <span class="chev">${I.chevron}</span></a>
          <div class="dropdown" id="dd-club">
            <a href="${rel}club/">Découvrir le club</a>
            <hr>
            ${clubLinks.map(([href, label]) => `<a href="${rel}${href}">${label}</a>`).join("\n            ")}
          </div>
        </li>
        <li>
          <a class="nav-link${active("equipes")}" href="${rel}les-equipes/" data-dropdown aria-controls="dd-equipes" aria-expanded="false" aria-haspopup="true">Équipes <span class="chev">${I.chevron}</span></a>
          <div class="dropdown" id="dd-equipes">
            <a href="${rel}les-equipes/">Toutes les équipes</a>
            ${teamGroups.map(([label, group]) => `<div class="dd-group">${label}</div>\n            ` + group.map(t => `<a href="${rel}${t.path}/">${esc(t.shortName || t.name)}</a>`).join("\n            ")).join("\n            ")}
          </div>
        </li>
        <li><a class="nav-link nav-link-accent${active("onsenfoot")}" href="${rel}on-s-en-foot/">On s'en foot</a></li>
        <li><a class="nav-link${active("plan")}" href="${rel}plan-entrainement/">Entraînements</a></li>
        <li><a class="nav-link" href="${club.links.acvf}" target="_blank" rel="noopener">Résultats <span class="chev">${I.external}</span></a></li>
        <li><a class="nav-link" href="${club.links.shop}" target="_blank" rel="noopener">Boutique <span class="chev">${I.external}</span></a></li>
      </ul>
    </nav>
    <a class="btn btn-ghost nav-cta nav-cta-ghost${active("sponsoring")}" href="${rel}sponsoring/">Sponsoring</a>
    <a class="btn btn-primary nav-cta" href="${rel}inscription/">Rejoindre le club</a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="drawer" aria-label="Ouvrir le menu">${I.menu}</button>
  </div>
</header>

<div class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer-scrim"></div>
  <div class="drawer-panel" role="dialog" aria-modal="true" aria-label="Menu">
    <div class="drawer-head">
      <span class="brand-name" style="font-size:1.1rem">FC Epalinges</span>
      <button class="drawer-close" aria-label="Fermer le menu">${I.close}</button>
    </div>
    <nav aria-label="Menu mobile">
      <a href="${rel || "./"}">Accueil</a>
      <div class="dd-group">Le club</div>
      <a href="${rel}club/">Découvrir le club</a>
      ${clubLinks.map(([href, label]) => `<a class="sub" href="${rel}${href}">${label}</a>`).join("\n      ")}
      <div class="dd-group">Équipes</div>
      <a href="${rel}les-equipes/">Toutes les équipes</a>
      ${teams.map(t => `<a class="sub" href="${rel}${t.path}/">${esc(t.shortName || t.name)}</a>`).join("\n      ")}
      <div class="dd-group">Pratique</div>
      <a href="${rel}plan-entrainement/">Plan d'entraînement</a>
      <a href="${club.links.acvf}" target="_blank" rel="noopener">Résultats &amp; classements ↗</a>
      <a href="${club.links.shop}" target="_blank" rel="noopener">Boutique ↗</a>
    </nav>
    <a class="btn btn-primary" href="${rel}inscription/">Rejoindre le club ${I.arrow}</a>
  </div>
</div>

<main id="contenu">
${page.body}
</main>

<footer class="site-footer">
  <img class="footer-watermark" src="${rel}assets/img/logo-512.png" alt="" aria-hidden="true" loading="lazy">
  <div class="container footer-content">
    <div class="footer-grid">
      <div class="footer-brand">
        <p class="motto">« Soyons fiers de<br>nos <em>couleurs</em> ! »</p>
        <p style="font-size:.92rem">Club de football amateur fondé en 1962 à Epalinges (VD). Formation, fair-play et intégration.</p>
      </div>
      <div>
        <h4>Le club</h4>
        <nav aria-label="Liens club">
          ${clubLinks.map(([href, label]) => `<a href="${rel}${href}">${label}</a>`).join("\n          ")}
        </nav>
      </div>
      <div>
        <h4>Jouer</h4>
        <nav aria-label="Liens équipes">
          <a href="${rel}les-equipes/">Toutes les équipes</a>
          <a href="${rel}plan-entrainement/">Plan d'entraînement</a>
          <a href="${rel}inscription/">S'inscrire au club</a>
          <a href="${club.links.acvf}" target="_blank" rel="noopener">Résultats ACVF ↗</a>
          <a href="${club.links.shop}" target="_blank" rel="noopener">Boutique Soccersport ↗</a>
        </nav>
      </div>
      <div>
        <h4>Contact</h4>
        <div class="flist">
          <a href="mailto:${club.contact.email}">${club.contact.email}</a>
          <a href="tel:${club.contact.phoneIntl}">${club.contact.phone}</a>
          <a href="${rel}club/terrains/">Croix-Blanche &amp; Bois de la Chapelle, 1066 Epalinges</a>
        </div>
        <h4 style="margin-top:1.5rem">Partenaires</h4>
        <p style="font-size:.88rem;line-height:1.8">${club.sponsors.map(s => esc(s.short)).join(" · ")}</p>
        <p style="margin-top:.75rem"><a class="arrow-link" href="${rel}sponsoring/" style="color:var(--vert-vif);font-size:.9rem">Devenir partenaire ${I.arrow}</a></p>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© ${YEAR} FC Epalinges, tous droits réservés</span>
      <span>Photos <a href="https://www.pexels.com" target="_blank" rel="noopener">Pexels</a> · <a href="${rel}club/statuts/">Statuts</a> · <a href="${rel}club/chartes/">Chartes</a></span>
    </div>
  </div>
</footer>

<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
<script defer src="${rel}assets/js/main.js"></script>
${isHome ? `<script type="module" src="${rel}assets/js/hero3d.js"></script>` : ""}
</body>
</html>`;
}

/* ---------- Composants réutilisables ---------- */
const ctaBanner = (rel) => `
<section class="cta-banner">
  <div class="container">
    <p class="eyebrow" style="color:#fff;justify-content:center">Saison ${YEAR}–${YEAR + 1}</p>
    <h2 class="display">Rejoins le FC Epalinges</h2>
    <p>De l'école de foot à la première équipe, il y a une place pour toi. Inscription simple, réponse rapide.</p>
    <a class="btn btn-blanc" href="${rel}inscription/">S'inscrire maintenant ${I.arrow}</a>
  </div>
</section>`;

const matchBox = (teamName) => `
<div class="match-box" data-reveal>
  <div>
    <h3>Résultats &amp; calendrier</h3>
    <p>${teamName ? `Les matchs de <strong>${esc(teamName)}</strong> sont` : "Les matchs du club sont"} gérés par l'Association Cantonale Vaudoise de Football. Consulte les résultats, classements et prochains matchs sur le Matchcenter officiel.</p>
    <p style="margin-top:.6rem;font-size:.85rem;color:#8b8b94">Pas de match à l'agenda ? La saison reprend en août — consulte le plan d'entraînement en attendant.</p>
  </div>
  <a class="btn btn-primary" href="${club.links.acvf}" target="_blank" rel="noopener">Matchcenter ACVF ${I.external}</a>
</div>`;

function pageHero(rel, opts) {
  return `
<section class="page-hero${opts.theme ? " " + opts.theme : ""}">
  ${opts.photo ? `<img class="page-hero-bg" src="${rel}assets/img/${opts.photo}" alt="" fetchpriority="high">` : ""}
  <div class="container">
    ${breadcrumbs(rel, opts.trail)}
    ${opts.eyebrow ? `<p class="eyebrow">${esc(opts.eyebrow)}</p>` : ""}
    <h1 class="display">${opts.title}</h1>
    ${opts.lead ? `<p class="lead">${opts.lead}</p>` : ""}
    ${opts.extra || ""}
  </div>
</section>`;
}

/* ============================================================
   PAGES
   ============================================================ */
const pages = [];

/* ---------- Accueil ---------- */
pages.push({
  path: "",
  depth: 0,
  nav: "home",
  title: "FC Epalinges — Club de football à Epalinges (VD) | Depuis 1962",
  description: `Le FC Epalinges, club de football amateur fondé en 1962 : ${NB_TEAMS} équipes, plus de 300 joueuses et joueurs, école de foot dès 5 ans. Club de l'année 2023 aux Mérites Sportifs Vaudois. Rejoins-nous !`,
  body: (() => {
    const rel = "";
    return `
<section class="hero">
  <img class="hero-photo" src="assets/img/hero-ball-sunset.webp" alt="" fetchpriority="high">
  <div class="hero-bg"></div>
  <canvas id="hero-canvas" aria-hidden="true"></canvas>
  <div class="container hero-inner">
    <p class="hero-kicker"><span class="dot" aria-hidden="true"></span> Club de l'année 2023 · Mérites Sportifs Vaudois</p>
    <h1 class="hero-title display">
      <span class="line"><span>Soyons fiers</span></span>
      <span class="line"><span>de nos <span class="rouge">couleurs</span></span></span>
    </h1>
    <p class="hero-sub">Le football pour toutes et tous à Epalinges depuis 1962. De l'école de foot dès 5 ans à la première équipe, ${NB_TEAMS} équipes vivent la même passion.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="inscription/">Rejoindre le club ${I.arrow}</a>
      <a class="btn btn-ghost" href="les-equipes/">Découvrir les équipes</a>
    </div>
  </div>
</section>

<div class="marquee" aria-hidden="true">
  <div class="marquee-track">
    ${Array(2).fill(`<span>Soyons fiers de nos couleurs <span class="star">★</span> FC Epalinges <span class="star">★</span> Depuis 1962 <span class="star">★</span> Formation · Fair-play · Intégration <span class="star">★</span></span>`).join("")}
  </div>
</div>

<section class="section" id="chiffres">
  <div class="container">
    <div class="stats">
      <div class="stat" data-reveal><b><span data-count="${NB_TEAMS}">${NB_TEAMS}</span></b><span>équipes, des juniors G à la Une</span></div>
      <div class="stat" data-reveal data-reveal-delay=".08"><b><span data-count="${club.stats.players}">${club.stats.players}</span><sup>+</sup></b><span>joueuses et joueurs licenciés</span></div>
      <div class="stat" data-reveal data-reveal-delay=".16"><b><span data-count="${club.stats.coaches}">${club.stats.coaches}</span></b><span>entraîneurs et coachs formés</span></div>
      <div class="stat" data-reveal data-reveal-delay=".24"><b><span data-count="${AGE}">${AGE}</span></b><span>ans d'histoire palinzarde</span></div>
    </div>
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">Que cherches-tu&nbsp;?</h2>
    </div>
    <div class="grid grid-3" data-stagger>
      <a class="card" href="inscription/">
        <div class="card-media"><img src="assets/img/juniors-match-800.webp" alt="Des juniors disputent un match de football" loading="lazy" width="800" height="533"></div>
        <div class="card-body">
          <span class="badge rouge">Inscription</span>
          <h3>Rejoindre le club</h3>
          <p>Ton enfant veut jouer ? Toi aussi ? L'inscription se fait en 2 minutes, pour tous les âges et tous les niveaux.</p>
          <span class="arrow-link">S'inscrire ${I.arrow}</span>
        </div>
      </a>
      <a class="card" href="${club.links.acvf}" target="_blank" rel="noopener">
        <div class="card-media"><img src="assets/img/match-referee-800.webp" alt="Match de football amateur avec arbitre" loading="lazy" width="800" height="533"></div>
        <div class="card-body">
          <span class="badge noir" style="background:var(--noir)">Compétition</span>
          <h3>Résultats &amp; classements</h3>
          <p>Scores du week-end, classements et calendriers de toutes nos équipes sur le Matchcenter ACVF.</p>
          <span class="arrow-link">Voir les résultats ${I.external}</span>
        </div>
      </a>
      <a class="card" href="les-equipes/">
        <div class="card-media"><img src="assets/img/pitch-aerial-800.webp" alt="Vue aérienne d'un terrain de football" loading="lazy" width="800" height="1199"></div>
        <div class="card-body">
          <span class="badge vert">Équipes</span>
          <h3>Trouver son équipe</h3>
          <p>${NB_TEAMS} équipes des juniors G (5 ans) à la première équipe. Trouve celle qui correspond à ton âge et ton envie.</p>
          <span class="arrow-link">Voir les équipes ${I.arrow}</span>
        </div>
      </a>
    </div>
  </div>
</section>

<div class="diag to-vert" aria-hidden="true"></div>
<section class="section on-vert">
  <div class="container grid grid-2" style="align-items:center">
    <div data-reveal="left">
      <p class="eyebrow">Fierté du club</p>
      <h2 class="display">Club de l'année 2023</h2>
      <p class="lead" style="margin-top:1rem">Le FC Epalinges a été désigné club de l'année aux Mérites Sportifs Vaudois : une reconnaissance de son travail de formation, de son fair-play et de son projet d'intégration «&nbsp;On s'en foot&nbsp;».</p>
      <div style="display:flex;flex-wrap:wrap;gap:.75rem;margin-top:1.75rem">
        <a class="btn btn-primary" href="club/le-fc-epalinges-dans-la-presse/">Presse &amp; distinctions ${I.arrow}</a>
        <a class="btn btn-ghost" href="club/histoire/">Notre histoire</a>
      </div>
    </div>
    <figure data-reveal="right" style="position:relative">
      <img src="assets/img/junior-goalkeeper-night.webp" alt="Jeune gardien de but sous les projecteurs" loading="lazy" width="1600" height="1087" style="border-radius:var(--radius)">
      <figcaption class="award-band" style="position:absolute;left:1rem;bottom:1rem;background:var(--blanc);color:var(--encre);border:0">
        ${I.trophy} Mérites Sportifs Vaudois 2023
      </figcaption>
    </figure>
  </div>
</section>
<div class="diag from-vert" aria-hidden="true"></div>

<section class="section">
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">Un club de village,<br>des ambitions de grand</h2>
    </div>
    <div class="grid grid-3" data-stagger>
      <div class="card">
        <div class="card-body">
          <div class="doc-tile" style="padding:0;border:0;background:none;box-shadow:none;transform:none"><span class="ic">${I.target}</span></div>
          <h3>Formation des jeunes</h3>
          <p>Dix équipes juniors et une école de foot dès 5 ans, encadrées par une trentaine d'entraîneurs diplômés Jeunesse et Sport.</p>
        </div>
      </div>
      <div class="card">
        <div class="card-body">
          <div class="doc-tile" style="padding:0;border:0;background:none;box-shadow:none;transform:none"><span class="ic" style="background:rgba(27,110,65,.12);color:var(--vert)">${I.whistle}</span></div>
          <h3>Fair-play</h3>
          <p>Vainqueur du prix du fair-play Graines de foot 2023. Nos chartes engagent joueurs, parents et entraîneurs.</p>
        </div>
      </div>
      <div class="card">
        <div class="card-body">
          <div class="doc-tile" style="padding:0;border:0;background:none;box-shadow:none;transform:none"><span class="ic">${I.heart}</span></div>
          <h3>Intégration</h3>
          <p>Avec «&nbsp;On s'en foot&nbsp;», le club ouvre le football aux personnes en situation de handicap. Le sport pour toutes et tous.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="feature-band" aria-labelledby="osf-title">
  <img class="feature-band-bg" src="assets/img/press/diversite.webp" alt="" loading="lazy">
  <div class="container feature-band-inner">
    <div data-reveal="left">
      <p class="eyebrow" style="color:#fff">Le projet qui nous rend fiers</p>
      <h2 class="display" id="osf-title">« On s'en foot »<br>des différences</h2>
      <p class="lead" style="color:#eafaf1;max-width:44ch">Le football inclusif du FC Epalinges : ouvrir le jeu à toutes et tous, quelles que soient les différences. Le projet à l'origine de notre titre de Club de l'année 2023.</p>
      <div style="display:flex;flex-wrap:wrap;gap:.9rem;margin-top:1.9rem">
        <a class="btn btn-blanc" href="on-s-en-foot/">Découvrir le projet ${I.arrow}</a>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">Une équipe pour chaque âge</h2>
      <p class="lead">Des premiers dribbles à 5 ans à la première équipe, chacun trouve sa place sous nos couleurs.</p>
    </div>
    <div class="grid grid-3" data-stagger>
      <a class="card" href="les-equipes/la-une/">
        <div class="card-media"><img src="assets/img/pitch-night-floodlights-800.webp" alt="Terrain de football de nuit sous les projecteurs" loading="lazy" width="800" height="450"></div>
        <div class="card-body">
          <span class="badge rouge">Actifs</span>
          <h3>La Une &amp; La Deux</h3>
          <p>Nos deux équipes actives portent haut les couleurs du club dans le championnat vaudois.</p>
          <span class="arrow-link">Découvrir ${I.arrow}</span>
        </div>
      </a>
      <a class="card" href="les-equipes/#juniors">
        <div class="card-media"><img src="assets/img/junior-dribble-800.webp" alt="Jeune joueur qui dribble avec un ballon" loading="lazy" width="800" height="533"></div>
        <div class="card-body">
          <span class="badge vert">Juniors</span>
          <h3>Juniors B à F</h3>
          <p>Dix équipes de formation, des B1 en football à 11 aux tout premiers matchs des plus jeunes.</p>
          <span class="arrow-link">Découvrir ${I.arrow}</span>
        </div>
      </a>
      <a class="card" href="les-equipes/juniors/ecole-des-oisons/">
        <div class="card-media"><img src="assets/img/ball-red-grass-800.webp" alt="Ballon rouge et blanc sur la pelouse" loading="lazy" width="800" height="533"></div>
        <div class="card-body">
          <span class="badge blanc">Juniors G · dès 5 ans</span>
          <h3>L'école de foot</h3>
          <p>Les Juniors G : tout premiers pas ballon au pied, jeux et bonne humeur pour les 5-6 ans.</p>
          <span class="arrow-link">Découvrir ${I.arrow}</span>
        </div>
      </a>
    </div>
  </div>
</section>

<section class="section sponsors-strip" style="padding-top:0">
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">Nos partenaires</h2>
      <p class="lead">Ils soutiennent le club et sa formation, saison après saison. Merci à eux&nbsp;!</p>
    </div>
  </div>
  <div class="sponsor-marquee" data-reveal aria-label="Nos partenaires">
    <div class="sponsor-track">
      ${[0, 1].map(dup => club.sponsors.map(s => {
        const img = `<img class="sponsor-logo" src="assets/img/${s.logo}" alt="${dup ? "" : esc(s.name)}" loading="lazy" width="160" height="80">`;
        return s.url
          ? `<a class="sponsor-item" href="${s.url}" target="_blank" rel="noopener"${dup ? ' aria-hidden="true" tabindex="-1"' : ""}>${img}</a>`
          : `<span class="sponsor-item"${dup ? ' aria-hidden="true"' : ""}>${img}</span>`;
      }).join("\n      ")).join("\n      ")}
    </div>
  </div>
  <div class="container" style="text-align:center;margin-top:2.5rem" data-reveal>
    <a class="arrow-link" href="sponsoring/" style="font-size:1.05rem">Votre entreprise ici&nbsp;? Devenez partenaire ${I.arrow}</a>
  </div>
</section>

${ctaBanner(rel)}`;
  })()
});

/* ---------- Le club (sommaire) ---------- */
pages.push({
  path: "club",
  depth: 1,
  nav: "club",
  title: "Le club — FC Epalinges | Histoire, comité, valeurs",
  description: "Découvre le FC Epalinges : son histoire depuis 1962, son comité, ses entraîneurs, ses chartes, ses statuts, ses terrains et ses distinctions.",
  body: (() => {
    const rel = "../";
    const tiles = [
      ["club/histoire/", "Histoire", "Depuis 1962, l'histoire d'une bande de copains devenue un club de 300 joueurs.", "stadium-dusk-800.webp"],
      ["comite/", "Comité", "Celles et ceux qui font vivre le club au quotidien.", "match-referee-800.webp"],
      ["club/entraineurs/", "Entraîneurs", "Une trentaine d'entraîneurs et coachs diplômés Jeunesse et Sport.", "junior-dribble-800.webp"],
      ["club/chartes/", "Chartes", "Nos engagements : joueurs, parents, entraîneurs, éthique.", "juniors-match-800.webp"],
      ["club/statuts/", "Statuts", "Les statuts officiels de l'association (2015).", "ball-closeup-800.webp"],
      ["club/terrains/", "Terrains", "Croix-Blanche et Bois de la Chapelle : nos deux sites.", "pitch-goal-dusk-800.webp"],
      ["club/le-fc-epalinges-dans-la-presse/", "Presse & distinctions", "Club de l'année 2023 et autres reconnaissances.", "pitch-night-floodlights-800.webp"]
    ];
    return `
${pageHero(rel, {
      trail: [{ label: "Le club" }],
      eyebrow: "Le club",
      title: "Bien plus qu'un club<br>de football",
      lead: `Fondé en 1962 par une bande de copains, le FC Epalinges fait vivre le football à ${club.stats.players}+ joueuses et joueurs. Formation, fair-play, intégration : voilà ce qui nous rend fiers de nos couleurs.`,
      photo: "stadium-dusk.webp"
    })}
<section class="section">
  <div class="container">
    <div class="grid grid-3" data-stagger>
      ${tiles.map(([href, title, text, img]) => `
      <a class="card" href="${rel}${href}">
        <div class="card-media"><img src="${rel}assets/img/${img}" alt="" loading="lazy"></div>
        <div class="card-body">
          <h3>${title}</h3>
          <p>${text}</p>
          <span class="arrow-link">Explorer ${I.arrow}</span>
        </div>
      </a>`).join("")}
    </div>
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

/* ---------- Histoire ---------- */
pages.push({
  path: "club/histoire",
  depth: 2,
  nav: "club",
  title: "Histoire du FC Epalinges — Depuis 1962",
  description: "L'histoire du FC Epalinges : créé en 1962 par une bande de copains, le club fait vivre le football villageois avec amitié et esprit sportif. Liste des présidents successifs.",
  body: (() => {
    const rel = "../../";
    return `
${pageHero(rel, {
      trail: [{ label: "Le club", href: "club/" }, { label: "Histoire" }],
      eyebrow: "Depuis 1962",
      title: "L'histoire d'une<br>bande de copains",
      photo: "hero-ball-sunset.webp",
      theme: "rouge-theme"
    })}
<section class="section">
  <div class="container grid grid-2" style="align-items:start">
    <div data-reveal="left">
      <p class="eyebrow">Nos racines</p>
      <h2 class="display" style="margin:.35em 0 .5em">${AGE} ans de football villageois</h2>
      <p style="margin-bottom:1rem">${esc(club.history.intro)}</p>
      <p style="color:var(--encre-2)">${esc(club.history.continuation)} C'est de cette lutte permanente que l'historique du club veut se faire l'écho.</p>
      <div class="award-band" style="margin-top:1.75rem">${I.trophy} Club de l'année 2023 — Mérites Sportifs Vaudois</div>
      <figure style="margin-top:2rem" data-reveal>
        <img src="${rel}assets/img/juniors-match.webp" alt="Des juniors disputent un match, comme aux débuts du club" loading="lazy" style="border-radius:var(--radius)">
      </figure>
    </div>
    <div data-reveal="right">
      <h3 style="margin-bottom:1.5rem">Les présidents successifs</h3>
      <ol class="timeline">
        ${club.presidents.map(p => `
        <li>
          <span class="when">${esc(p.period)}</span><br>
          <b>${esc(p.name)}</b>${p.honor ? `<span class="honor">${esc(p.honor)}</span>` : ""}
        </li>`).join("")}
      </ol>
    </div>
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

/* ---------- Comité ---------- */
pages.push({
  path: "comite",
  depth: 1,
  nav: "club",
  title: "Comité — FC Epalinges",
  description: "Le comité du FC Epalinges : Jean-Marie Perret (président), Bryan Martins et Fabio Stefanelli (responsables juniors), Sandrine Botti (secrétariat et inscriptions), Henning Meyer (trésorier).",
  body: (() => {
    const rel = "../";
    return `
${pageHero(rel, {
      trail: [{ label: "Le club", href: "club/" }, { label: "Comité" }],
      eyebrow: "Le club",
      title: "Le comité",
      theme: "vert-theme",
      lead: "Le comité central est un pilier essentiel du FC Epalinges. Il veille au développement du club, à sa promotion, et fait le lien avec le football vaudois et suisse."
    })}
<section class="section">
  <div class="container">
    <div class="staff-grid" data-stagger>
      ${club.committee.map(m => `
      <div class="staff-card">
        <div class="avatar" aria-hidden="true">${initials(m.name)}</div>
        <div>
          <span>${esc(m.role)}</span>
          <b>${esc(m.name)}</b>
          ${m.creds ? `<small>${esc(m.creds)}</small>` : ""}
        </div>
      </div>`).join("")}
    </div>
    <div class="grid grid-2" style="margin-top:3rem">
      <div class="card" data-reveal>
        <div class="card-body">
          <h3>Les commissions</h3>
          <p>Les commissions spécialisées sont des groupes de travail dédiés à des thèmes spécifiques : elles contribuent à la croissance et à la réussite globale du club.</p>
        </div>
      </div>
      <a class="doc-tile" href="mailto:${club.contact.email}?subject=${encodeURIComponent("Demande d'organigramme — FC Epalinges")}" data-reveal>
        <span class="ic">${I.file}</span>
        <span>Organigramme complet du club<small>Sur demande auprès du secrétariat</small></span>
      </a>
    </div>
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

/* ---------- Entraîneurs ---------- */
pages.push({
  path: "club/entraineurs",
  depth: 2,
  nav: "club",
  title: "Entraîneurs — FC Epalinges | Une trentaine de coachs formés",
  description: "Les entraîneurs, assistants et coachs du FC Epalinges, diplômés Jeunesse et Sport, dont l'entraîneur vaudois de l'année 2023, Noé Largey.",
  body: (() => {
    const rel = "../../";
    return `
${pageHero(rel, {
      trail: [{ label: "Le club", href: "club/" }, { label: "Entraîneurs" }],
      eyebrow: "Le staff",
      title: `${club.coaches.length} entraîneurs,<br>une même passion`,
      lead: "Diplômés Jeunesse et Sport, joueurs actifs du club ou passionnés : ils transmettent chaque semaine le goût du jeu et le respect.",
      photo: "junior-dribble.webp"
    })}
<section class="section">
  <div class="container">
    <div class="award-band" data-reveal style="margin-bottom:2.5rem">${I.trophy} Noé Largey — Entraîneur Vaudois de l'année 2023 (ACVF)</div>
    <div class="staff-grid" data-stagger>
      ${club.coaches.map((c, i) => `
      <div class="staff-card${i % 2 ? " vert" : ""}">
        <div class="avatar" aria-hidden="true">${initials(c.name)}</div>
        <div>
          <span>${esc(c.role)}</span>
          <b>${esc(c.name)}</b>
          ${c.creds ? `<small>${esc(c.creds)}</small>` : ""}
        </div>
      </div>`).join("")}
    </div>
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

/* ---------- Chartes (sommaire + 3 sous-pages) ---------- */
function charteList(items) {
  return `<ol>${items.map(li => `<li>${esc(li)}</li>`).join("")}</ol>`;
}
pages.push({
  path: "club/chartes",
  depth: 2,
  nav: "club",
  title: "Chartes — FC Epalinges | Junior, entraîneur, parents, éthique",
  description: "Depuis 1962, le FC Epalinges a le souci du fair-play. Les quatre chartes du club : charte du junior, charte de l'entraîneur, charte des parents et charte éthique (PDF).",
  body: (() => {
    const rel = "../../";
    return `
${pageHero(rel, {
      trail: [{ label: "Le club", href: "club/" }, { label: "Chartes" }],
      eyebrow: "Nos engagements",
      title: "Les chartes du club",
      theme: "vert-theme",
      lead: esc(club.charters.intro)
    })}
<section class="section">
  <div class="container" style="max-width:56rem">
    <details class="accordion" open data-reveal>
      <summary>Charte du junior <span class="plus">${I.plus}</span></summary>
      <div class="acc-body">
        ${charteList(club.charters.junior)}
        <p style="margin-top:1rem"><a class="arrow-link" href="${rel}club/chartes/charte-du-junior/">Page dédiée ${I.arrow}</a></p>
      </div>
    </details>
    <details class="accordion" data-reveal>
      <summary>Charte de l'entraîneur <span class="plus">${I.plus}</span></summary>
      <div class="acc-body">
        ${charteList(club.charters.coach)}
        <p style="margin-top:1rem"><a class="arrow-link" href="${rel}club/chartes/charte-de-lentraineur/">Page dédiée ${I.arrow}</a></p>
      </div>
    </details>
    <details class="accordion" data-reveal>
      <summary>Charte des parents <span class="plus">${I.plus}</span></summary>
      <div class="acc-body">
        ${charteList(club.charters.parents)}
        <p style="margin-top:1rem"><a class="arrow-link" href="${rel}club/chartes/charte-des-parents/">Page dédiée ${I.arrow}</a></p>
      </div>
    </details>
    <a class="doc-tile" href="${rel}assets/docs/charte-ethique.pdf" download data-reveal style="margin-top:1.5rem">
      <span class="ic">${I.download}</span>
      <span>Charte éthique du FC Epalinges<small>Document officiel — PDF</small></span>
    </a>
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

[
  ["charte-du-junior", "Charte du junior", "junior", "Les 17 engagements du joueur junior du FC Epalinges : assiduité, respect, ponctualité, discipline et fierté du maillot."],
  ["charte-de-lentraineur", "Charte de l'entraîneur", "coach", "Les 15 engagements de l'entraîneur du FC Epalinges : exemplarité, pédagogie, respect des joueurs et communication avec les parents."],
  ["charte-des-parents", "Charte des parents", "parents", "Les engagements des parents de juniors du FC Epalinges : soutien, respect du rôle de l'entraîneur et participation à la vie du club."]
].forEach(([slug, title, key, desc]) => {
  pages.push({
    path: `club/chartes/${slug}`,
    depth: 3,
    nav: "club",
    title: `${title} — FC Epalinges`,
    description: desc,
    body: (() => {
      const rel = "../../../";
      return `
${pageHero(rel, {
        trail: [{ label: "Le club", href: "club/" }, { label: "Chartes", href: "club/chartes/" }, { label: title }],
        eyebrow: "Nos engagements",
        title: esc(title),
        theme: "vert-theme"
      })}
<section class="section">
  <div class="container" style="max-width:52rem">
    <div class="card" data-reveal><div class="card-body">
      <div class="acc-body" style="padding:0">${charteList(club.charters[key])}</div>
    </div></div>
    <div class="pill-list" style="margin-top:2rem" data-reveal>
      <a href="${rel}club/chartes/charte-du-junior/"${key === "junior" ? ' aria-current="page"' : ""}>Junior</a>
      <a href="${rel}club/chartes/charte-de-lentraineur/"${key === "coach" ? ' aria-current="page"' : ""}>Entraîneur</a>
      <a href="${rel}club/chartes/charte-des-parents/"${key === "parents" ? ' aria-current="page"' : ""}>Parents</a>
      <a href="${rel}assets/docs/charte-ethique.pdf" download>Charte éthique (PDF)</a>
    </div>
  </div>
</section>
${ctaBanner(rel)}`;
    })()
  });
});

/* ---------- Statuts ---------- */
pages.push({
  path: "club/statuts",
  depth: 2,
  nav: "club",
  title: "Statuts — FC Epalinges | Association depuis 1962",
  description: "Les statuts officiels du Football-Club Epalinges, association au sens des art. 60ss du Code Civil Suisse, adoptés en assemblée générale le 14 septembre 2015. PDF téléchargeable.",
  body: (() => {
    const rel = "../../";
    return `
${pageHero(rel, {
      trail: [{ label: "Le club", href: "club/" }, { label: "Statuts" }],
      eyebrow: "Documents officiels",
      title: "Statuts de l'association",
      lead: esc(club.statutes.adopted)
    })}
<section class="section">
  <div class="container" style="max-width:56rem">
    <a class="doc-tile" href="${rel}assets/docs/FCE-Statuts.pdf" download data-reveal style="margin-bottom:2.5rem">
      <span class="ic">${I.download}</span>
      <span>Télécharger les statuts officiels<small>Version PDF signée — 14 septembre 2015</small></span>
    </a>
    ${club.statutes.sections.map((s, i) => `
    <details class="accordion"${i === 0 ? " open" : ""} data-reveal>
      <summary>${esc(s.title)} <span class="plus">${I.plus}</span></summary>
      <div class="acc-body">
        <div class="articles">
          ${s.articles.map(a => `<div class="article-card"><b>${esc(a.num)}</b><p>${esc(a.text)}</p></div>`).join("")}
        </div>
      </div>
    </details>`).join("")}
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

/* ---------- Terrains ---------- */
pages.push({
  path: "club/terrains",
  depth: 2,
  nav: "club",
  title: "Terrains — FC Epalinges | Croix-Blanche & Bois de la Chapelle",
  description: "Les deux terrains du FC Epalinges : la Croix-Blanche (Place de la Croix-Blanche) et le Bois de la Chapelle (Ch. du Bois-de-la-Chapelle 3), à Epalinges. Plans d'accès.",
  body: (() => {
    const rel = "../../";
    return `
${pageHero(rel, {
      trail: [{ label: "Le club", href: "club/" }, { label: "Terrains" }],
      eyebrow: "Nos installations",
      title: "Deux terrains,<br>une même maison",
      lead: "Répartis sur deux sites, nos terrains offrent des espaces de jeu à tous les passionnés de football d'Epalinges.",
      photo: "pitch-goal-dusk.webp",
      theme: "vert-theme"
    })}
<section class="section">
  <div class="container grid grid-2" data-stagger>
    ${club.grounds.map(g => `
    <div class="ground-card">
      <iframe src="https://www.google.com/maps?q=${g.mapQuery}&output=embed" title="Plan d'accès — ${esc(g.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
      <div class="ground-info">
        <div>
          <h3>${esc(g.name)}</h3>
          <p>${I.pin} ${esc(g.address)}</p>
        </div>
        <a class="btn btn-dark" href="https://www.google.com/maps/dir/?api=1&destination=${g.mapQuery}" target="_blank" rel="noopener">Itinéraire ${I.external}</a>
      </div>
    </div>`).join("")}
  </div>
  <div class="container" style="margin-top:2.5rem">
    <div class="empty-state" data-reveal>
      <b>Où s'entraîne ton équipe ?</b><br>
      Consulte le <a class="arrow-link" href="${rel}plan-entrainement/" style="display:inline-flex">plan d'entraînement ${I.arrow}</a>
    </div>
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

/* ---------- Presse ---------- */
pages.push({
  path: "club/le-fc-epalinges-dans-la-presse",
  depth: 2,
  nav: "club",
  title: "Presse & distinctions — FC Epalinges | Club de l'année 2023",
  description: "Le FC Epalinges dans la presse : club de l'année 2023 aux Mérites Sportifs Vaudois, entraîneur vaudois de l'année, prix du fair-play et projets d'intégration salués par 24 Heures et La Télé.",
  body: (() => {
    const rel = "../../";
    return `
${pageHero(rel, {
      trail: [{ label: "Le club", href: "club/" }, { label: "Presse & distinctions" }],
      eyebrow: "On parle de nous",
      title: "La presse en parle",
      lead: "Formation, fair-play, intégration : quand le FC Epalinges fait l'actualité, c'est pour les bonnes raisons.",
      photo: "pitch-night-floodlights.webp",
      theme: "rouge-theme"
    })}
<section class="section">
  <div class="container">
    <div class="grid grid-2" data-stagger>
      ${club.press.map(p => `
      <a class="press-card" href="${p.url}" target="_blank" rel="noopener">
        ${p.image ? `<div class="press-media"><img src="${rel}assets/img/${p.image}" alt="Illustration de l'article : ${esc(p.title)}" loading="lazy"></div>` : ""}
        <div class="press-body">
          <span class="source">${esc(p.source)}</span>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.text)}</p>
          <span class="arrow-link">Lire l'article ${I.external}</span>
        </div>
      </a>`).join("")}
    </div>
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

/* ---------- Les équipes (sommaire) ---------- */
function teamCards(list, rel) {
  return list.map(t => {
    const pc = teamPlayerCount(t), cc = teamCoachCount(t);
    const meta = `${pc} joueurs · ${cc} coach${cc > 1 ? "s" : ""}`;
    return `
      <a class="team-card ${catColor(t.category)}" href="${rel}${t.path}/">
        <span class="count" aria-hidden="true">${String(pc).padStart(2, "0")}</span>
        <span class="badge ${catColor(t.category)}">${esc(t.categoryLabel)}</span>
        <h3>${esc(t.name)}</h3>
        <span class="meta">${meta}</span>
        <span class="arrow-link">Voir l'équipe ${I.arrow}</span>
      </a>`;
  }).join("");
}
pages.push({
  path: "les-equipes",
  depth: 1,
  nav: "equipes",
  title: `Les équipes — FC Epalinges | ${NB_TEAMS} équipes dès 5 ans`,
  description: `Les ${NB_TEAMS} équipes du FC Epalinges : La Une, La Deux, 10 équipes juniors de B1 à F et l'école de foot (dès 5 ans).`,
  body: (() => {
    const rel = "../";
    const actifs = teams.filter(t => t.category === "actifs");
    const juniors = teams.filter(t => t.category === "juniors");
    const ecole = teams.filter(t => t.category === "ecole");
    return `
${pageHero(rel, {
      trail: [{ label: "Les équipes" }],
      eyebrow: `${NB_TEAMS} équipes · ${club.stats.players}+ joueurs`,
      title: "Nos équipes",
      lead: "Des premiers pas à 5 ans jusqu'à la première équipe, chaque équipe du FC Epalinges partage le même maillot et la même fierté.",
      photo: "pitch-aerial.webp",
      theme: "rouge-theme"
    })}
<section class="section" id="actifs">
  <div class="container">
    <div class="section-head" data-reveal>
      <p class="eyebrow">Actifs</p>
      <h2 class="display">Les équipes fanions</h2>
    </div>
    <div class="grid grid-2" data-stagger>${teamCards(actifs, rel)}</div>
  </div>
</section>
<section class="section" id="juniors" style="padding-top:0">
  <div class="container">
    <div class="section-head" data-reveal>
      <p class="eyebrow">Juniors — formation</p>
      <h2 class="display">Grandir ballon au pied</h2>
      <p class="lead">Dix équipes de formation, des B1 en football à 11 aux tout-petits, encadrées par des entraîneurs diplômés Jeunesse et Sport sur nos deux sites.</p>
    </div>
    <div class="grid grid-3" data-stagger>${teamCards(juniors, rel)}</div>
  </div>
</section>
<div class="diag to-vert" aria-hidden="true"></div>
<section class="section on-vert" id="ecole">
  <div class="container grid grid-2" style="align-items:center">
    <div data-reveal="left">
      <p class="eyebrow">Dès 5 ans · Juniors G</p>
      <h2 class="display">L'école de foot</h2>
      <p class="lead" style="margin-top:1rem">L'École des oisons, ce sont les Juniors G : les tout-petits font leurs premiers ballons dans le jeu et la découverte, sans esprit de compétition.</p>
      <a class="btn btn-primary" href="${rel}les-equipes/juniors/ecole-des-oisons/" style="margin-top:1.5rem">Découvrir l'école de foot ${I.arrow}</a>
    </div>
    <div class="grid" data-stagger>${teamCards(ecole, rel)}</div>
  </div>
</section>
<div class="diag from-vert" aria-hidden="true"></div>
${ctaBanner(rel)}`;
  })()
});

/* ---------- Sommaire Juniors (URL existante) ---------- */
[
  ["les-equipes/juniors", "Juniors", "juniors", "Les 10 équipes juniors du FC Epalinges et l'école de foot, dédiées à la formation des jeunes footballeurs : des Juniors B1 à l'École des oisons (dès 5 ans).", 2]
].forEach(([p, label, cat, desc, depth]) => {
  const list = teams.filter(t => t.category === "juniors" || t.category === "ecole");
  pages.push({
    path: p,
    depth,
    nav: "equipes",
    title: `${label} — FC Epalinges`,
    description: desc,
    body: `
${pageHero("../../", {
      trail: [{ label: "Les équipes", href: "les-equipes/" }, { label }],
      eyebrow: "Les équipes",
      title: label === "Juniors" ? "La formation,<br>notre fierté" : "La passion<br>n'a pas d'âge",
      lead: esc(desc),
      photo: cat === "juniors" ? "juniors-match.webp" : "ball-red-grass.webp",
      theme: cat === "juniors" ? "vert-theme" : ""
    })}
<section class="section">
  <div class="container">
    <div class="grid ${list.length > 4 ? "grid-3" : "grid-2"}" data-stagger>${teamCards(list, "../../")}</div>
  </div>
</section>
${ctaBanner("../../")}`
  });
});

/* ---------- Pages équipes ---------- */
teams.forEach(t => {
  const depth = t.path.split("/").length;
  const rel = "../".repeat(depth);
  const trail = [{ label: "Les équipes", href: "les-equipes/" }];
  if (t.category === "juniors" || t.category === "ecole") trail.push({ label: "Juniors", href: "les-equipes/juniors/" });
  trail.push({ label: t.shortName || t.name });

  const themes = { actifs: "rouge-theme", juniors: "vert-theme", ecole: "vert-theme" };
  const photos = {
    actifs: "pitch-night-floodlights.webp",
    juniors: "juniors-match.webp",
    ecole: "junior-dribble.webp"
  };
  const pc = teamPlayerCount(t);
  const cc = teamCoachCount(t);
  const showStaff = t.staff.length > 0 && t.staff.length === cc;
  const showPlayers = t.players.length > 0 && t.players.length === pc;

  const staffSection = showStaff ? `
<section class="section">
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">Encadrement</h2>
    </div>
    <div class="staff-grid" data-stagger>
      ${t.staff.map((s, i) => `
      <div class="staff-card${t.category !== "actifs" && i % 2 ? " vert" : ""}">
        <div class="avatar" aria-hidden="true">${initials(s.name)}</div>
        <div>
          <span>${esc(s.role)}</span>
          <b>${esc(s.name)}</b>
          ${s.creds ? `<small>${esc(s.creds)}</small>` : ""}
        </div>
      </div>`).join("")}
    </div>
  </div>
</section>` : "";

  const rosterSection = showPlayers ? `
<section class="section"${showStaff ? ' style="padding-top:0"' : ""}>
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">${pc} joueurs<span class="text-rouge">.</span></h2>
    </div>
    <ol class="roster" data-stagger>
      ${t.players.map(p => `<li>${esc(p)}</li>`).join("\n      ")}
    </ol>
  </div>
</section>` : `
<section class="section"${showStaff ? ' style="padding-top:0"' : ""}>
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">${pc} joueurs<span class="text-rouge">.</span> ${cc} coach${cc > 1 ? "s" : ""}<span class="text-vert">.</span></h2>
    </div>
    <div class="empty-state" data-reveal>
      <b>La liste nominative de l'équipe est en cours de mise à jour</b> pour la saison ${YEAR}-${YEAR + 1}.<br>
      Une question, une envie de rejoindre l'équipe&nbsp;?
      <a class="arrow-link" href="${rel}inscription/" style="display:inline-flex">Contacte le secrétariat ${I.arrow}</a>
    </div>
  </div>
</section>`;

  pages.push({
    path: t.path,
    depth,
    nav: "equipes",
    title: `${t.name} — FC Epalinges | Effectif & staff`,
    description: `${t.name} du FC Epalinges (${t.categoryLabel.toLowerCase()}) : ${t.tagline.toLowerCase()}. ${pc} joueurs, ${cc} coach${cc > 1 ? "s" : ""}, résultats ACVF et horaires d'entraînement.`,
    body: `
${pageHero(rel, {
      trail,
      eyebrow: t.categoryLabel,
      title: esc(t.name),
      lead: `<strong style="color:#fff">${esc(t.tagline)}.</strong> ${esc(t.description)}`,
      photo: photos[t.category],
      theme: themes[t.category],
      extra: `<div style="display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.6rem">
      <span class="badge blanc">${I.users} ${pc} joueurs</span>
      <span class="badge blanc">${I.shirt} ${cc} coach${cc > 1 ? "s" : ""}</span>
    </div>`
    })}
${staffSection}
${rosterSection}
<section class="section" style="padding-top:0">
  <div class="container">
    ${matchBox(t.name)}
    <div class="grid grid-2" style="margin-top:1.5rem" data-stagger>
      <a class="doc-tile" href="${rel}plan-entrainement/">
        <span class="ic">${I.calendar}</span>
        <span>Horaires d'entraînement<small>Consulter le plan de la saison</small></span>
      </a>
      <a class="doc-tile" href="${rel}inscription/">
        <span class="ic">${I.shirt}</span>
        <span>Rejoindre cette équipe<small>Inscription en 2 minutes</small></span>
      </a>
    </div>
  </div>
</section>
<section class="section" style="padding-top:0">
  <div class="container">
    <h3 style="margin-bottom:1.25rem">Les autres équipes</h3>
    <div class="pill-list" data-reveal>
      ${teams.map(o => `<a href="${rel}${o.path}/"${o.slug === t.slug ? ' aria-current="page"' : ""}>${esc(o.shortName || o.name)}</a>`).join("\n      ")}
    </div>
  </div>
</section>
${ctaBanner(rel)}`
  });
});

/* ---------- Plan d'entraînement ---------- */
pages.push({
  path: "plan-entrainement",
  depth: 1,
  nav: "plan",
  title: "Entraînements — FC Epalinges | Horaires de la saison",
  description: "Les horaires d'entraînement de toutes les équipes du FC Epalinges (saison 2026-2027), sur les terrains de la Croix-Blanche et du Bois de la Chapelle. Plan complet à télécharger.",
  body: (() => {
    const rel = "../";
    const tr = club.training;
    return `
${pageHero(rel, {
      trail: [{ label: "Entraînements" }],
      eyebrow: `Saison ${tr.season} · ${tr.tour}`,
      title: "Plan d'entraînement",
      theme: "vert-theme",
      lead: "Chaque équipe s'entraîne une à trois fois par semaine sur nos deux terrains. Retrouve ci-dessous les horaires par équipe."
    })}
<section class="section">
  <div class="container">
    <div style="display:flex;flex-wrap:wrap;gap:1rem;justify-content:space-between;align-items:center;margin-bottom:2.5rem" data-reveal>
      <p class="lead" style="margin:0">${esc(tr.note)}</p>
      <a class="btn btn-primary" href="${rel}assets/docs/plan-entrainement.pdf" download>${I.download} Plan complet (PDF)</a>
    </div>
    <div class="schedule" data-stagger>
      ${tr.schedule.map(row => `
      <div class="schedule-row">
        <a class="schedule-team" href="${rel}${teams.find(t => t.slug === row.slug) ? teams.find(t => t.slug === row.slug).path + "/" : "les-equipes/"}">${esc(row.team)}</a>
        <div class="schedule-sessions">
          ${row.sessions.map(([day, time]) => `<span class="session"><b>${esc(day)}</b>${esc(time)}</span>`).join("")}
        </div>
      </div>`).join("")}
    </div>
  </div>
</section>
<section class="section section-tint">
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">Une question sur les horaires&nbsp;?</h2>
      <p class="lead">Contacte le responsable de ta catégorie, il te renseignera sur l'équipe et les entraînements.</p>
    </div>
    <div class="grid grid-2" data-stagger>
      ${tr.contacts.map(c => `
      <div class="contact-card">
        <h3>${esc(c.name)}</h3>
        <p class="role">${esc(c.scope)}</p>
        ${c.phone ? `<a class="line" href="tel:${c.phoneIntl}">${I.phone} ${esc(c.phone)}</a>` : ""}
        <a class="line" href="mailto:${c.email}">${I.mail} ${esc(c.email)}</a>
      </div>`).join("")}
    </div>
    <div class="grid grid-2" style="margin-top:1.5rem" data-stagger>
      <a class="doc-tile" href="${rel}assets/docs/plan-entrainement.pdf" download>
        <span class="ic">${I.download}</span>
        <span>Télécharger le plan complet<small>PDF · terrains et horaires · ${esc(tr.tour)}</small></span>
      </a>
      <a class="doc-tile" href="${rel}club/terrains/">
        <span class="ic">${I.pin}</span>
        <span>Où sont les terrains&nbsp;?<small>Croix-Blanche &amp; Bois de la Chapelle</small></span>
      </a>
    </div>
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

/* ---------- Inscription ---------- */
pages.push({
  path: "inscription",
  depth: 1,
  nav: "inscription",
  title: "Inscription — FC Epalinges | Rejoins le club",
  description: "Inscris-toi au FC Epalinges : école de foot dès 5 ans, juniors et actifs. Formulaire simple et contact direct avec Sandrine Botti (secrétariat).",
  body: (() => {
    const rel = "../";
    return `
${pageHero(rel, {
      trail: [{ label: "Inscription" }],
      eyebrow: "Rejoins-nous",
      title: "Deviens l'un<br>des nôtres",
      lead: "Remplis le formulaire : ton message part directement au secrétariat, qui te répond rapidement avec les infos de ton équipe.",
      photo: "juniors-match.webp",
      theme: "rouge-theme"
    })}
<section class="section">
  <div class="container grid" style="grid-template-columns:1fr;gap:3rem;align-items:start">
    <div class="grid grid-2" style="align-items:start">
      <form id="inscription-form" novalidate data-reveal="left" aria-describedby="form-note">
        <p id="form-note" style="color:var(--encre-2);font-size:.92rem;margin-bottom:1.5rem">Les champs marqués d'un <span class="req" style="color:var(--rouge)">*</span> sont obligatoires. L'envoi ouvre ton application e-mail avec le message pré-rempli — il ne te reste qu'à appuyer sur «&nbsp;Envoyer&nbsp;».</p>
        <div class="form-grid">
          <div class="field">
            <label for="f-prenom">Prénom du joueur <span class="req">*</span></label>
            <input id="f-prenom" name="prenom" type="text" required autocomplete="given-name">
            <p class="error">Indique le prénom.</p>
          </div>
          <div class="field">
            <label for="f-nom">Nom du joueur <span class="req">*</span></label>
            <input id="f-nom" name="nom" type="text" required autocomplete="family-name">
            <p class="error">Indique le nom.</p>
          </div>
          <div class="field">
            <label for="f-naissance">Date de naissance <span class="req">*</span></label>
            <input id="f-naissance" name="naissance" type="date" required>
            <p class="error">Indique la date de naissance.</p>
          </div>
          <div class="field">
            <label for="f-email">E-mail de contact <span class="req">*</span></label>
            <input id="f-email" name="email" type="email" required autocomplete="email" inputmode="email">
            <p class="error">Indique un e-mail valide.</p>
          </div>
          <div class="field">
            <label for="f-telephone">Téléphone <span class="req">*</span></label>
            <input id="f-telephone" name="telephone" type="tel" required autocomplete="tel" inputmode="tel" placeholder="079 …">
            <p class="error">Indique un numéro de téléphone.</p>
          </div>
          <div class="field full">
            <label for="f-experience">Le joueur a-t-il déjà joué en club&nbsp;?</label>
            <select id="f-experience" name="experience">
              <option>Non, c'est une première</option>
              <option>Oui, dans un autre club</option>
              <option>Oui, au FC Epalinges (retour)</option>
            </select>
          </div>
          <div class="field full">
            <label for="f-message">Message (facultatif)</label>
            <textarea id="f-message" name="message" placeholder="Questions, disponibilités, frères/sœurs à inscrire…"></textarea>
          </div>
          <div class="full">
            <button class="btn btn-primary" type="submit" style="width:100%">Envoyer ma demande ${I.arrow}</button>
            <p id="form-success" hidden tabindex="-1" style="margin-top:1rem;padding:1rem 1.25rem;border-radius:var(--radius-sm);background:rgba(27,110,65,.1);border:1px solid var(--vert);color:var(--vert);font-weight:600">Ton application e-mail vient de s'ouvrir avec le message pré-rempli. Si rien ne s'est passé, écris-nous directement à ${esc(club.contact.email)}.</p>
          </div>
        </div>
      </form>
      <aside data-reveal="right">
        <div class="contact-card">
          <h3>${esc(club.contact.name)}</h3>
          <p class="role">${esc(club.contact.role)}</p>
          <a class="line" href="mailto:${club.contact.email}">${I.mail} ${esc(club.contact.email)}</a>
          <a class="line" href="tel:${club.contact.phoneIntl}">${I.phone} ${esc(club.contact.phone)}</a>
          <p style="color:#a7a7b0;font-size:.9rem;margin-top:1.25rem">Réponse en général sous quelques jours. Les inscriptions se font pour une saison complète (août → juillet).</p>
        </div>
        <div class="card" style="margin-top:1.25rem"><div class="card-body">
          <h3>Bon à savoir</h3>
          <ul style="padding-left:1.1rem;color:var(--encre-2);display:grid;gap:.5rem;font-size:.95rem">
            <li>L'inscription engage au respect des <a href="${rel}club/chartes/">chartes du club</a>.</li>
            <li>Pour les juniors, la signature d'un parent est requise.</li>
            <li>La cotisation est fixée chaque année par l'assemblée générale.</li>
            <li>Équipement aux couleurs du club disponible à la <a href="${club.links.shop}" target="_blank" rel="noopener">boutique Soccersport</a>.</li>
          </ul>
        </div></div>
      </aside>
    </div>
  </div>
</section>`;
  })()
});

/* ---------- On s'en foot ---------- */
pages.push({
  path: "on-s-en-foot",
  depth: 1,
  nav: "onsenfoot",
  title: "On s'en foot — FC Epalinges | Le football inclusif",
  description: "« On s'en foot » : le projet de football inclusif du FC Epalinges, qui ouvre le jeu aux personnes en situation de handicap. À l'origine du FC Espérance et de LS4ALL, il a valu au club le titre de Club de l'année 2023.",
  body: (() => {
    const rel = "../";
    return `
${pageHero(rel, {
      trail: [{ label: "Le club", href: "club/" }, { label: "On s'en foot" }],
      eyebrow: "Le projet du club",
      title: "« On s'en foot »<br>des différences",
      lead: "Le football est une magnifique machine à intégration. Avec « On s'en foot », le FC Epalinges ouvre le jeu à toutes et tous, quelles que soient les différences.",
      photo: "press/diversite.webp",
      theme: "vert-theme"
    })}
<section class="section">
  <div class="container grid grid-2" style="align-items:center">
    <div data-reveal="left">
      <p class="eyebrow">L'idée</p>
      <h2 class="display" style="margin:.35em 0 .5em">Le sport qui rassemble</h2>
      <p style="margin-bottom:1rem">« On s'en foot » (des différences) est né de la conviction qu'un ballon peut réunir tout le monde sur un même terrain. Le projet ouvre la pratique du football aux personnes en situation de handicap, encadrées par les bénévoles et les juniors du club.</p>
      <p style="color:var(--encre-2)">De cette idée est né le <strong>FC Espérance</strong>, une équipe qui réunit joueuses et joueurs en situation de handicap et jeunes du FC Epalinges, et qui dispute des tournois partout en Suisse.</p>
    </div>
    <figure data-reveal="right">
      <img src="${rel}assets/img/press/la-tele.webp" alt="Reportage de La Télé sur le FC Espérance" loading="lazy" style="border-radius:var(--radius);border:1px solid var(--ligne)">
      <figcaption style="font-size:.85rem;color:var(--encre-2);margin-top:.6rem">Le FC Espérance à l'écran de La Télé.</figcaption>
    </figure>
  </div>
</section>

<div class="diag to-vert" aria-hidden="true"></div>
<section class="section on-vert">
  <div class="container" style="max-width:52rem;text-align:center">
    <p class="quote-mark" aria-hidden="true" style="font-size:4rem;color:#fff;opacity:.4">«</p>
    <blockquote style="font-family:var(--font-display);text-transform:uppercase;font-size:clamp(1.6rem,3.4vw,2.4rem);line-height:1.15;color:#fff" data-reveal>
      Le football est une magnifique machine à intégration et à valorisation.
    </blockquote>
    <p style="margin-top:1.5rem;color:#b9e8cd;font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:.85rem" data-reveal>Jean-Marie Perret · Président et fondateur du projet</p>
  </div>
</section>
<div class="diag from-vert" aria-hidden="true"></div>

<section class="section">
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">Un projet qui grandit</h2>
    </div>
    <div class="grid grid-2" style="align-items:start">
      <ol class="timeline" data-reveal="left">
        <li><span class="when">2019</span><br><b>Naissance du projet</b><p style="color:var(--encre-2);margin-top:.25rem">En partenariat avec la fondation L'Espérance, le club crée le FC Espérance : le football inclusif entre à Epalinges.</p></li>
        <li><span class="when">Depuis</span><br><b>Des tournois dans toute la Suisse</b><p style="color:var(--encre-2);margin-top:.25rem">L'équipe participe à plusieurs tournois nationaux par an, portée par ses bénévoles et ses juniors.</p></li>
        <li><span class="when">2023</span><br><b>Club de l'année</b><p style="color:var(--encre-2);margin-top:.25rem">Le projet vaut au FC Epalinges le titre de Club de l'année aux Mérites Sportifs Vaudois.</p></li>
        <li><span class="when">2025</span><br><b>Naissance de LS4ALL</b><p style="color:var(--encre-2);margin-top:.25rem">L'aventure inspire la création de LS4ALL, l'équipe inclusive officielle du Lausanne-Sport.</p></li>
      </ol>
      <div data-reveal="right">
        <div class="award-band" style="margin-bottom:1.25rem">${I.trophy} Reconnu comme projet d'intégration par l'ASF</div>
        <div class="card"><div class="card-body">
          <h3>Envie de soutenir « On s'en foot »&nbsp;?</h3>
          <p>Bénévolat, dons, partenariats : chaque coup de main fait grandir le projet. Parles-en avec Jean-Marie Perret.</p>
          <div style="display:flex;flex-wrap:wrap;gap:.7rem;margin-top:1.25rem">
            <a class="btn btn-vert" href="mailto:jm@fcepalinges.ch?subject=${encodeURIComponent("On s'en foot — je souhaite soutenir le projet")}">${I.mail} Contacter le club</a>
            <a class="btn btn-ghost" href="${rel}sponsoring/">Devenir partenaire</a>
          </div>
        </div></div>
      </div>
    </div>
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

/* ---------- Sponsoring ---------- */
pages.push({
  path: "sponsoring",
  depth: 1,
  nav: "sponsoring",
  title: "Devenir partenaire — FC Epalinges | Sponsoring",
  description: "Associez votre entreprise au FC Epalinges, Club de l'année 2023 : visibilité sur les maillots, panneaux de terrain, buvette, événements et site web. Plus de 300 joueurs et leurs familles, ancrés à Epalinges depuis 1962.",
  body: (() => {
    const rel = "../";
    const options = [
      [I.shirt, "Maillots & équipements", "Votre logo sur les maillots, survêtements ou sacs d'une ou plusieurs équipes, portés à chaque match et entraînement.", "juniors-match-800.webp"],
      [I.pin, "Panneaux de terrain", "Un panneau publicitaire au bord du terrain, à la Croix-Blanche ou au Bois de la Chapelle, vu à chaque rencontre.", "pitch-night-floodlights-800.webp"],
      [I.heart, "Buvette & événements", "Votre marque présente à la buvette et lors de nos tournois et manifestations qui rassemblent tout le village.", "match-referee-800.webp"],
      [I.external, "Site web & réseaux", "Votre logo et un lien sur fcepalinges.ch et une visibilité sur nos réseaux sociaux.", "pitch-aerial-800.webp"]
    ];
    const args = [
      ["Club de l'année 2023", "Une image positive et reconnue, primée aux Mérites Sportifs Vaudois."],
      ["300+ joueurs & familles", "Une communauté locale nombreuse et fidèle, présente chaque semaine."],
      ["Depuis 1962", "Un ancrage fort à Epalinges et dans toute la région lausannoise."],
      ["2 terrains, chaque week-end", "Des matchs et des entraînements toute l'année sur nos deux sites."]
    ];
    return `
${pageHero(rel, {
      trail: [{ label: "Sponsoring" }],
      eyebrow: "Devenir partenaire",
      title: "Votre marque<br>sous nos couleurs",
      lead: "Associez votre entreprise à un club primé, ancré dans sa région et porté par plus de 300 joueuses et joueurs. Une visibilité locale forte, au service d'un projet qui a du sens.",
      photo: "pitch-night-floodlights.webp",
      theme: "rouge-theme",
      extra: `<div class="hero-actions" style="margin-top:1.6rem"><a class="btn btn-primary" href="#devenir-partenaire">Demander un dossier ${I.arrow}</a></div>`
    })}
<section class="section">
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">Pourquoi nous soutenir</h2>
    </div>
    <div class="stats" data-stagger>
      ${args.map(([b, t]) => `<div class="stat"><b style="font-size:clamp(1.6rem,3vw,2.1rem);line-height:1.1">${esc(b)}</b><span>${esc(t)}</span></div>`).join("")}
    </div>
  </div>
</section>

<section class="section" style="padding-top:0">
  <div class="container">
    <div class="section-head" data-reveal>
      <p class="eyebrow">Les formules</p>
      <h2 class="display">Votre visibilité, sur mesure</h2>
      <p class="lead">Chaque partenariat s'adapte à vos objectifs et à votre budget. Voici les principales options — combinables entre elles.</p>
    </div>
    <div class="grid grid-4" data-stagger>
      ${options.map(([ic, t, d, img]) => `
      <div class="card">
        <div class="card-media" style="aspect-ratio:16/11"><img src="${rel}assets/img/${img}" alt="" loading="lazy"><span class="card-media-ic">${ic}</span></div>
        <div class="card-body">
          <h3>${esc(t)}</h3>
          <p>${esc(d)}</p>
        </div>
      </div>`).join("")}
    </div>
  </div>
</section>

<section class="section sponsors-strip" style="padding-top:0">
  <div class="container">
    <div class="section-head" data-reveal>
      <h2 class="display">Ils nous font déjà confiance</h2>
      <p class="lead">Rejoignez des entreprises locales qui partagent nos valeurs.</p>
    </div>
  </div>
  <div class="sponsor-marquee" data-reveal aria-label="Nos partenaires actuels">
    <div class="sponsor-track">
      ${[0, 1].map(dup => club.sponsors.map(s => {
        const img = `<img class="sponsor-logo" src="${rel}assets/img/${s.logo}" alt="${dup ? "" : esc(s.name)}" loading="lazy" width="160" height="80">`;
        return s.url
          ? `<a class="sponsor-item" href="${s.url}" target="_blank" rel="noopener"${dup ? ' aria-hidden="true" tabindex="-1"' : ""}>${img}</a>`
          : `<span class="sponsor-item"${dup ? ' aria-hidden="true"' : ""}>${img}</span>`;
      }).join("")).join("")}
    </div>
  </div>
</section>

<section class="section section-tint" id="devenir-partenaire">
  <div class="container grid grid-2" style="align-items:start;gap:3rem">
    <div data-reveal="left">
      <p class="eyebrow">Parlons-en</p>
      <h2 class="display" style="margin:.35em 0 .5em">Demandez votre dossier de partenariat</h2>
      <p class="lead">Remplissez le formulaire : votre demande part directement au président du club, qui vous recontacte avec un dossier adapté à votre entreprise.</p>
      <div class="contact-card" style="margin-top:1.75rem">
        <h3>Jean-Marie Perret</h3>
        <p class="role">Président du FC Epalinges</p>
        <a class="line" href="mailto:jm@fcepalinges.ch">${I.mail} jm@fcepalinges.ch</a>
        <a class="line" href="tel:+41792210517">${I.phone} 079 221 05 17</a>
      </div>
    </div>
    <form id="sponsoring-form" data-mailto="jm@fcepalinges.ch" data-subject="Sponsoring FC Epalinges" novalidate data-reveal="right">
      <div class="form-grid">
        <div class="field full">
          <label for="s-entreprise">Entreprise <span class="req">*</span></label>
          <input id="s-entreprise" name="Entreprise" type="text" required autocomplete="organization">
          <p class="error">Indique le nom de ton entreprise.</p>
        </div>
        <div class="field">
          <label for="s-nom">Nom du contact <span class="req">*</span></label>
          <input id="s-nom" name="Contact" type="text" required autocomplete="name">
          <p class="error">Indique un nom de contact.</p>
        </div>
        <div class="field">
          <label for="s-email">E-mail <span class="req">*</span></label>
          <input id="s-email" name="E-mail" type="email" required autocomplete="email" inputmode="email">
          <p class="error">Indique un e-mail valide.</p>
        </div>
        <div class="field">
          <label for="s-tel">Téléphone</label>
          <input id="s-tel" name="Téléphone" type="tel" autocomplete="tel" inputmode="tel">
        </div>
        <div class="field">
          <label for="s-type">Type de partenariat</label>
          <select id="s-type" name="Type de partenariat">
            <option>Je ne sais pas encore</option>
            <option>Maillots &amp; équipements</option>
            <option>Panneau de terrain</option>
            <option>Buvette &amp; événements</option>
            <option>Site web &amp; réseaux</option>
            <option>Formule sur mesure</option>
          </select>
        </div>
        <div class="field full">
          <label for="s-message">Message</label>
          <textarea id="s-message" name="Message" placeholder="Votre projet, vos objectifs, votre budget indicatif…"></textarea>
        </div>
        <div class="full">
          <button class="btn btn-primary" type="submit" style="width:100%">Envoyer ma demande ${I.arrow}</button>
          <p id="form-success" hidden tabindex="-1" style="margin-top:1rem;padding:1rem 1.25rem;border-radius:var(--radius-sm);background:rgba(27,110,65,.1);border:1px solid var(--vert);color:var(--vert);font-weight:600">Votre application e-mail vient de s'ouvrir avec le message pré-rempli. Si rien ne s'est passé, écrivez-nous à jm@fcepalinges.ch.</p>
        </div>
      </div>
    </form>
  </div>
</section>
${ctaBanner(rel)}`;
  })()
});

/* ---------- 404 ---------- */
pages.push({
  path: "404",
  depth: 0,
  file: "404.html",
  nav: "",
  title: "Page introuvable — FC Epalinges",
  description: "Cette page n'existe pas ou plus. Retrouve les équipes, le club et l'inscription sur le site du FC Epalinges.",
  body: `
<section class="section on-dark" style="min-height:70svh;display:flex;align-items:center">
  <div class="container" style="text-align:center">
    <p class="display" style="font-size:clamp(6rem,20vw,12rem);color:transparent;-webkit-text-stroke:2px rgba(230,46,77,.6)" aria-hidden="true">404</p>
    <h1 class="display" style="font-size:var(--fs-h2)">Hors-jeu !</h1>
    <p class="lead" style="margin:1rem auto 2rem">Cette page n'existe pas ou a changé d'adresse. Reviens sur le terrain :</p>
    <div style="display:flex;gap:.9rem;justify-content:center;flex-wrap:wrap">
      <a class="btn btn-primary" href="/">Retour à l'accueil ${I.arrow}</a>
      <a class="btn btn-ghost" href="/les-equipes/">Voir les équipes</a>
    </div>
  </div>
</section>`
});

/* ============================================================
   ÉCRITURE
   ============================================================ */
let count = 0;
pages.forEach(p => {
  const outPath = p.file
    ? path.join(ROOT, p.file)
    : path.join(ROOT, p.path, "index.html");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, layout(p));
  count++;
});

/* sitemap.xml */
const urls = pages.filter(p => !p.file).map(p => {
  const loc = `${SITE}/${p.path ? p.path + "/" : ""}`;
  const priority = p.path === "" ? "1.0" : (p.depth === 1 ? "0.8" : "0.6");
  return `  <url><loc>${loc}</loc><changefreq>monthly</changefreq><priority>${priority}</priority></url>`;
});
fs.writeFileSync(path.join(ROOT, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);

/* robots.txt */
fs.writeFileSync(path.join(ROOT, "robots.txt"),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`✔ ${count} pages générées + sitemap.xml + robots.txt`);
