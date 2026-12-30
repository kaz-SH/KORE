#!/usr/bin/env node
/**
 * KORE Launcher — Zero-dependency static site generator for GitHub Pages.
 * Minimalist obsidian design inspired by h1ve.online with interactive 3D hero logo,
 * mouse-reactive ambient FX, autonomous closed 6-step session cycle graph + SSH relay
 * firewall simulation, autonomous 3-step automatic mods synchronization graph,
 * punchy micro-interactions, real KORE UI live demo, and GitHub Releases download page.
 * Reads Markdown sources from ./content/ and emits HTML into ./, ./docs/, ./en/, ./en/docs/,
 * plus ./assets/search-index.js.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REPO_URL = 'https://github.com/kaz-SH/KORE-launcher';
const RELEASES_URL = `${REPO_URL}/releases/latest`;
const JAVA21_URL = 'https://www.oracle.com/java/technologies/downloads/#java21';
const COMPOSE_URL = `${REPO_URL}/blob/main/docker/docker-compose.yml`;

/* ==================== PAGE MANIFEST ==================== */

const DOC_PAGES = [
  // French
  {
    lang: 'fr',
    group: 'start',
    src: 'content/README.md',
    out: 'docs/index.html',
    altOut: 'en/docs/index.html',
    navTitle: 'Sommaire du wiki',
    pageTitle: 'Wiki — KORE Launcher',
    description: 'Sommaire complet de la documentation KORE Launcher (installation, hébergement gratuit Oracle ou serveur perso, panel admin, dépannage).'
  },
  {
    lang: 'fr',
    group: 'start',
    src: 'content/installation-utilisateur.md',
    out: 'docs/installation-utilisateur.html',
    altOut: 'en/docs/user-installation.html',
    navTitle: 'Guide joueur',
    pageTitle: 'Installation Utilisateur — KORE Launcher',
    description: 'Installer Java, KORE Launcher, importer le fichier .kore, se connecter, jouer et héberger une partie.'
  },
  {
    lang: 'fr',
    group: 'admin',
    src: 'content/installation-administrateur.md',
    out: 'docs/installation-administrateur.html',
    altOut: 'en/docs/admin-installation.html',
    navTitle: 'Guide admin',
    pageTitle: 'Installation Administrateur — KORE Launcher',
    description: 'Déployer gratuitement (0 €/mois) le serveur de stockage KORE sur Oracle Cloud Always Free ou sur votre propre serveur avec Docker.'
  },
  {
    lang: 'fr',
    group: 'admin',
    src: 'content/panel-administrateur.md',
    out: 'docs/panel-administrateur.html',
    altOut: 'en/docs/admin-panel.html',
    navTitle: 'Panel Administrateur',
    pageTitle: 'Panel Administrateur — KORE Launcher',
    description: 'Gérer mods, sauvegardes, server.properties, modpacks, sécurité (.kore), mises à jour, console et stockage.'
  },
  {
    lang: 'fr',
    group: 'admin',
    src: 'content/arborescence-stockage.md',
    out: 'docs/arborescence-stockage.html',
    altOut: 'en/docs/storage-structure.html',
    navTitle: 'Organisation du stockage',
    pageTitle: 'Architecture & Arborescence — KORE Launcher',
    description: 'Organisation exacte du stockage distant /serveur, rôle de chaque fichier et volumes Docker.'
  },
  {
    lang: 'fr',
    group: 'help',
    src: 'content/troubleshooting.md',
    out: 'docs/troubleshooting.html',
    altOut: 'en/docs/troubleshooting.html',
    navTitle: 'Dépannage',
    pageTitle: 'Dépannage / Troubleshooting — KORE Launcher',
    description: 'Solutions rapides : session bloquée (start.txt), crash Forge/NeoForge, Java, erreurs SSH, P2P, Docker.'
  },
  // English
  {
    lang: 'en',
    group: 'start',
    src: 'content/en/README.md',
    out: 'en/docs/index.html',
    altOut: 'docs/index.html',
    navTitle: 'Wiki Overview',
    pageTitle: 'Wiki — KORE Launcher',
    description: 'Complete KORE Launcher documentation overview (setup, free Oracle or home hosting, admin panel, troubleshooting).'
  },
  {
    lang: 'en',
    group: 'start',
    src: 'content/en/user-installation.md',
    out: 'en/docs/user-installation.html',
    altOut: 'docs/installation-utilisateur.html',
    navTitle: 'Player Guide',
    pageTitle: 'Player Installation Guide — KORE Launcher',
    description: 'Install Java, KORE Launcher, import your .kore config file, sign in, play, and host sessions.'
  },
  {
    lang: 'en',
    group: 'admin',
    src: 'content/en/admin-installation.md',
    out: 'en/docs/admin-installation.html',
    altOut: 'docs/installation-administrateur.html',
    navTitle: 'Admin Guide',
    pageTitle: 'Administrator Installation Guide — KORE Launcher',
    description: 'Deploy a free (€0/month) KORE storage server on Oracle Cloud Always Free or your own machine with Docker.'
  },
  {
    lang: 'en',
    group: 'admin',
    src: 'content/en/admin-panel.md',
    out: 'en/docs/admin-panel.html',
    altOut: 'docs/panel-administrateur.html',
    navTitle: 'Admin Panel',
    pageTitle: 'Admin Panel — KORE Launcher',
    description: 'Manage mods, saves, server.properties, modpacks, security (.kore), updates, live console, and storage disk space.'
  },
  {
    lang: 'en',
    group: 'admin',
    src: 'content/en/storage-structure.md',
    out: 'en/docs/storage-structure.html',
    altOut: 'docs/arborescence-stockage.html',
    navTitle: 'Storage Structure',
    pageTitle: 'Storage Structure — KORE Launcher',
    description: 'Exact /serveur remote directory layout, file roles, and Docker volumes.'
  },
  {
    lang: 'en',
    group: 'help',
    src: 'content/en/troubleshooting.md',
    out: 'en/docs/troubleshooting.html',
    altOut: 'docs/troubleshooting.html',
    navTitle: 'Troubleshooting',
    pageTitle: 'Troubleshooting — KORE Launcher',
    description: 'Quick fixes: stuck session (start.txt), Forge/NeoForge crash, Java versions, SSH errors, P2P, Docker.'
  }
];

const SRC_TO_OUT = new Map();
DOC_PAGES.forEach((p) => SRC_TO_OUT.set(p.src, p.out));

const GROUPS = {
  fr: [
    { id: 'start', title: 'Démarrer' },
    { id: 'admin', title: 'Administration' },
    { id: 'help', title: 'Aide' }
  ],
  en: [
    { id: 'start', title: 'Getting started' },
    { id: 'admin', title: 'Administration' },
    { id: 'help', title: 'Help' }
  ]
};

const UI = {
  fr: {
    home: 'Accueil',
    docs: 'Documentation',
    player: 'Guide joueur',
    admin: 'Guide admin',
    trouble: 'Dépannage',
    download: 'Télécharger',
    search: 'Rechercher',
    searchPlaceholder: 'Rechercher dans la documentation…',
    navHint: 'Entrée pour ouvrir · Échap pour fermer',
    onThisPage: 'Sur cette page',
    prev: 'Précédent',
    next: 'Suivant',
    copy: 'Copier',
    close: 'Fermer',
    openMenu: 'Ouvrir la navigation',
    githubTitle: 'Code source sur GitHub',
    codeLabel: 'code'
  },
  en: {
    home: 'Home',
    docs: 'Documentation',
    player: 'Player Guide',
    admin: 'Admin Guide',
    trouble: 'Troubleshooting',
    download: 'Download',
    search: 'Search',
    searchPlaceholder: 'Search documentation…',
    navHint: 'Enter to open · Esc to close',
    onThisPage: 'On this page',
    prev: 'Previous',
    next: 'Next',
    copy: 'Copy',
    close: 'Close',
    openMenu: 'Open navigation',
    githubTitle: 'Source code on GitHub',
    codeLabel: 'code'
  }
};

/* ==================== SVG ICONS ==================== */

const SEARCH_ICON =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
const DOWNLOAD_ICON_SM =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
const DOWNLOAD_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
const GITHUB_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>';
const MENU_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>';
const CLOSE_ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
const COPY_ICON =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
const CHECK_ICON =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
const CODE_ICON =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
const EXTERNAL_ICON =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>';
const SHIELD_ICON =
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/></svg>';
const PAUSE_ICON =
  '<svg id="arch-loop-icon" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
const MODS_PAUSE_ICON =
  '<svg id="mods-loop-icon" width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
const UPLOAD_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';
const CHECK_MOD_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';

/* ==================== HELPERS ==================== */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s/g, '-');
}

function relPrefix(outFile) {
  const depth = outFile.split('/').length - 1;
  return depth === 0 ? '' : '../'.repeat(depth);
}

function resolveDocLink(page, rawHref) {
  const href = rawHref.trim();
  if (/^(https?:\/\/|mailto:)/i.test(href)) return { href, external: true };
  if (href.startsWith('#')) return { href, external: false };

  const [filePart, hash] = href.split('#');
  const normalizedHash = hash ? '#' + hash : '';

  if (filePart.includes('docker-compose.yml')) {
    return { href: COMPOSE_URL, external: true };
  }

  const resolvedSrc = path.posix.normalize(path.posix.join(path.posix.dirname(page.src), filePart));
  if (SRC_TO_OUT.has(resolvedSrc)) {
    const targetOut = SRC_TO_OUT.get(resolvedSrc);
    const rel = path.posix.relative(path.posix.dirname(page.out), targetOut);
    return { href: rel + normalizedHash, external: false };
  }

  if (filePart.endsWith('README.en.md')) {
    const rel = path.posix.relative(path.posix.dirname(page.out), 'en/index.html');
    return { href: rel + normalizedHash, external: false };
  }
  if (filePart.endsWith('README.md') && !resolvedSrc.startsWith('content/')) {
    const target = page.lang === 'en' ? 'en/index.html' : 'index.html';
    const rel = path.posix.relative(path.posix.dirname(page.out), target);
    return { href: rel + normalizedHash, external: false };
  }

  return { href, external: false };
}

function resolveImageSrc(page, rawSrc) {
  const src = rawSrc.trim();
  if (/^https?:\/\//i.test(src)) return src;
  const idx = src.indexOf('images/');
  if (idx !== -1) {
    return relPrefix(page.out) + 'assets/' + src.slice(idx);
  }
  return src;
}

function badgeFromShields(alt, url) {
  if (!url.includes('img.shields.io/badge/')) return null;
  const m = url.match(/img\.shields\.io\/badge\/([^?]+)/);
  const rawLabel = m ? decodeURIComponent(m[1]).replace(/-[0-9a-fA-F]{6}$/, '').replace(/_/g, ' ') : alt;
  const isAdmin = /admin/i.test(rawLabel) || /admin/i.test(alt);
  const cls = isAdmin ? 'badge badge-admin' : 'badge badge-all';
  return `<span class="${cls}">${escapeHtml(rawLabel)}</span>`;
}

function renderInlineFormattingOnly(str) {
  let s = escapeHtml(str);
  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  s = s.replace(/\*\*([^*]+(?:\*(?!\*)[^*]*)*)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^*\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
  return s;
}

function renderInline(text, page) {
  const placeholders = [];
  const stash = (html) => {
    const key = `\u0000${placeholders.length}\u0000`;
    placeholders.push(html);
    return key;
  };

  let s = String(text);
  s = s.replace(/`([^`]+)`/g, (_, code) => stash(`<code>${escapeHtml(code)}</code>`));
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, url) => {
    const badge = badgeFromShields(alt, url);
    if (badge) return stash(badge);
    const resolved = resolveImageSrc(page, url);
    return stash(
      `<button type="button" class="doc-figure-btn" data-lightbox aria-label="${escapeHtml(alt)}">` +
      `<img src="${escapeHtml(resolved)}" alt="${escapeHtml(alt)}">` +
      `</button>`
    );
  });
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, rawHref) => {
    const { href, external } = resolveDocLink(page, rawHref);
    const renderedLabel = renderInlineFormattingOnly(label);
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return stash(`<a href="${escapeHtml(href)}"${attrs}>${renderedLabel}</a>`);
  });
  s = renderInlineFormattingOnly(s);
  return s.replace(/\u0000(\d+)\u0000/g, (_, idx) => placeholders[Number(idx)]);
}

function countLeadingSpaces(line) {
  let n = 0;
  while (n < line.length && (line[n] === ' ' || line[n] === '\t')) {
    n += line[n] === '\t' ? 2 : 1;
  }
  return n;
}

function dedent(lines, spaces) {
  return lines.map((line) => {
    if (!line.trim()) return '';
    let removed = 0;
    let i = 0;
    while (i < line.length && removed < spaces) {
      if (line[i] === ' ') {
        removed += 1;
        i += 1;
      } else if (line[i] === '\t') {
        removed += 2;
        i += 1;
      } else {
        break;
      }
    }
    return line.slice(i);
  });
}

function parseTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((c) => c.trim());
}

function isTableSeparator(line) {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?\s*$/.test(line.trim());
}

function renderCodeBlock(lang, lines, page) {
  const cleanLang = (lang || '').trim();
  const label = cleanLang || UI[page.lang].codeLabel;
  const copyLabel = UI[page.lang].copy;
  const code = escapeHtml(lines.join('\n'));
  return (
    `<div class="code-block">` +
    `<div class="code-header"><span class="code-lang">${escapeHtml(label)}</span>` +
    `<button type="button" class="copy-btn">${COPY_ICON}<span class="copy-label">${escapeHtml(copyLabel)}</span></button></div>` +
    `<pre><code${cleanLang ? ` class="language-${escapeHtml(cleanLang)}"` : ''}>${code}</code></pre>` +
    `</div>`
  );
}

function renderFigure(alt, rawSrc, page) {
  const badge = badgeFromShields(alt, rawSrc);
  if (badge) return `<p>${badge}</p>`;
  const src = resolveImageSrc(page, rawSrc);
  const cap = alt ? `<figcaption>${escapeHtml(alt)}</figcaption>` : '';
  return (
    `<figure class="doc-figure">` +
    `<button type="button" class="doc-figure-btn" data-lightbox aria-label="${escapeHtml(alt)}">` +
    `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">` +
    `</button>${cap}</figure>`
  );
}

function parseMarkdown(raw, page) {
  const allLines = raw.replace(/\r\n/g, '\n').split('\n');
  const cleanedLines = allLines.filter((line) => {
    const t = line.trim();
    if (/^←\s*(Retour|Back to)\b/i.test(t)) return false;
    if ((page.src === 'content/README.md' || page.src === 'content/en/README.md') && /🇫🇷/.test(t) && /🇬🇧/.test(t)) {
      return false;
    }
    return true;
  });

  while (cleanedLines.length > 0 && !cleanedLines[cleanedLines.length - 1].trim()) cleanedLines.pop();
  if (cleanedLines.length > 0 && /^-{3,}\s*$/.test(cleanedLines[cleanedLines.length - 1].trim())) {
    cleanedLines.pop();
  }

  const slugCounts = new Map();
  const headings = [];
  const sections = [];
  let currentSection = { title: '', id: '', textParts: [] };
  sections.push(currentSection);

  function uniqueSlug(rawText) {
    const clean = rawText.replace(/[`*_]/g, '');
    const base = slugify(clean) || 'section';
    const count = slugCounts.get(base) || 0;
    slugCounts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  }

  function recordSearchText(html) {
    const txt = stripTags(html);
    if (txt) currentSection.textParts.push(txt);
  }

  function isBlockStart(lines, idx) {
    const line = lines[idx];
    const t = line.trim();
    if (!t) return true;
    if (/^```/.test(t)) return true;
    if (/^#{1,6}\s+/.test(t)) return true;
    if (/^>\s?/.test(t)) return true;
    if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(t)) return true;
    if (/^\d+\.\s+/.test(line) || /^[*-]\s+/.test(line)) return true;
    if (/^!\[[^\]]*\]\([^)]+\)\s*$/.test(t) && !t.includes('img.shields.io/badge/')) return true;
    if (t.includes('|') && idx + 1 < lines.length && isTableSeparator(lines[idx + 1])) return true;
    return false;
  }

  function parseBlocks(lines, inListItem = false) {
    const out = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) { i += 1; continue; }
      if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(trimmed)) { out.push('<hr>'); i += 1; continue; }

      const fenceMatch = line.match(/^\s*```(\S*)\s*$/);
      if (fenceMatch) {
        const lang = fenceMatch[1];
        const codeLines = [];
        i += 1;
        while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) {
          codeLines.push(lines[i]);
          i += 1;
        }
        if (i < lines.length) i += 1;
        out.push(renderCodeBlock(lang, codeLines, page));
        continue;
      }

      const hMatch = trimmed.match(/^(#{1,6})\s+(.+?)\s*$/);
      if (hMatch) {
        const level = Math.min(hMatch[1].length, 4);
        const text = hMatch[2];
        const id = uniqueSlug(text);
        const inner = renderInline(text, page);
        const anchor = level >= 2 ? `<a class="heading-anchor" href="#${escapeHtml(id)}" aria-label="Lien direct">#</a>` : '';
        out.push(`<h${level} id="${escapeHtml(id)}">${inner}${anchor}</h${level}>`);
        if (level === 2 || level === 3) {
          headings.push({ level, id, text: stripTags(inner) });
          currentSection = { title: stripTags(inner), id, textParts: [] };
          sections.push(currentSection);
        }
        i += 1;
        continue;
      }

      if (/^>\s?/.test(trimmed)) {
        const quoteLines = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          quoteLines.push(lines[i].replace(/^\s*>\s?/, ''));
          i += 1;
        }
        const quoteHtml = parseBlocks(quoteLines, true).join('\n');
        const isWarn = /⚠|warning|obligatoire|mandatory|éviter/i.test(stripTags(quoteHtml));
        out.push(`<div class="callout${isWarn ? ' callout-warn' : ''}">${quoteHtml}</div>`);
        if (!inListItem) recordSearchText(quoteHtml);
        continue;
      }

      if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
        const headers = parseTableRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim() && lines[i].trim().includes('|')) {
          rows.push(parseTableRow(lines[i]));
          i += 1;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h, page)}</th>`).join('')}</tr></thead>`;
        const tbody =
          '<tbody>' +
          rows.map((r) => `<tr>${headers.map((_, ci) => `<td>${renderInline(r[ci] || '', page)}</td>`).join('')}</tr>`).join('') +
          '</tbody>';
        const tblHtml = `<div class="table-wrap"><table>${thead}${tbody}</table></div>`;
        out.push(tblHtml);
        if (!inListItem) recordSearchText(tblHtml);
        continue;
      }

      const listMatch = line.match(/^(\s*)(\d+\.|[*-])\s+(.*)$/);
      if (listMatch) {
        const baseIndent = countLeadingSpaces(listMatch[1]);
        const listType = /^\d+\.$/.test(listMatch[2]) ? 'ol' : 'ul';
        const itemRe = listType === 'ol' ? /^(\s*)(\d+)\.\s+(.*)$/ : /^(\s*)([*-])\s+(.*)$/;
        const itemsHtml = [];

        while (i < lines.length) {
          const cur = lines[i];
          const m = cur.match(itemRe);
          if (!m || countLeadingSpaces(m[1]) !== baseIndent) break;

          const itemLines = [m[3]];
          i += 1;
          let inFence = false;

          while (i < lines.length) {
            const next = lines[i];
            if (!next.trim()) {
              if (inFence) { itemLines.push(''); i += 1; continue; }
              let p = i + 1;
              while (p < lines.length && !lines[p].trim()) p += 1;
              if (p >= lines.length) break;
              const peekLine = lines[p];
              const peekIndent = countLeadingSpaces(peekLine);
              if (peekIndent === baseIndent && peekLine.match(itemRe)) {
                i = p;
                break;
              }
              if (peekIndent <= baseIndent) break;
              itemLines.push('');
              i += 1;
              continue;
            }
            const nextIndent = countLeadingSpaces(next);
            if (!inFence && nextIndent <= baseIndent) break;
            if (/^\s*```/.test(next)) inFence = !inFence;
            itemLines.push(next);
            i += 1;
          }

          const contLines = itemLines.slice(1);
          const nonBlankCont = contLines.filter((l) => l.trim().length > 0);
          let dedentedCont = contLines;
          if (nonBlankCont.length > 0) {
            const minIndent = Math.min(...nonBlankCont.map(countLeadingSpaces));
            dedentedCont = dedent(contLines, minIndent);
          }

          const innerBlocks = parseBlocks([itemLines[0], ...dedentedCont], true);
          let liContent;
          if (innerBlocks.length === 1 && innerBlocks[0].startsWith('<p>') && innerBlocks[0].endsWith('</p>')) {
            liContent = innerBlocks[0].slice(3, -4);
          } else {
            liContent = innerBlocks.join('\n');
          }
          itemsHtml.push(`<li>${liContent}</li>`);
        }

        const listHtml = `<${listType}>${itemsHtml.join('\n')}</${listType}>`;
        out.push(listHtml);
        if (!inListItem) recordSearchText(listHtml);
        continue;
      }

      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
      if (imgMatch && !imgMatch[2].includes('img.shields.io/badge/')) {
        out.push(renderFigure(imgMatch[1], imgMatch[2], page));
        i += 1;
        continue;
      }

      const pLines = [trimmed];
      i += 1;
      while (i < lines.length && lines[i].trim() && !isBlockStart(lines, i)) {
        pLines.push(lines[i].trim());
        i += 1;
      }
      const pHtml = `<p>${pLines.map((pl) => renderInline(pl, page)).join('<br>')}</p>`;
      out.push(pHtml);
      if (!inListItem) recordSearchText(pHtml);
    }

    return out;
  }

  const html = parseBlocks(cleanedLines).join('\n');
  const firstH1 = cleanedLines.find((l) => /^#\s+/.test(l.trim()));
  const h1Text = firstH1 ? stripTags(renderInline(firstH1.trim().replace(/^#\s+/, ''), page)) : page.navTitle;
  return { html, headings, sections, h1Text };
}

/* ==================== SHARED CHROME ==================== */

function renderShell({ lang, title, description, outFile, altOut, activeNav, showMenuBtn, isDocs, bodyContent, is404 }) {
  const t = UI[lang];
  const prefix = is404 ? '/' : relPrefix(outFile);
  const homeUrl = lang === 'fr' ? `${prefix}index.html` : `${prefix}en/index.html`;
  const docsIndex = lang === 'fr' ? `${prefix}docs/index.html` : `${prefix}en/docs/index.html`;
  const playerUrl = lang === 'fr' ? `${prefix}docs/installation-utilisateur.html` : `${prefix}en/docs/user-installation.html`;
  const adminUrl = lang === 'fr' ? `${prefix}docs/installation-administrateur.html` : `${prefix}en/docs/admin-installation.html`;
  const troubleUrl = lang === 'fr' ? `${prefix}docs/troubleshooting.html` : `${prefix}en/docs/troubleshooting.html`;
  const downloadUrl = lang === 'fr' ? `${prefix}download.html` : `${prefix}en/download.html`;

  const altHref = is404
    ? lang === 'fr' ? '/en/index.html' : '/index.html'
    : path.posix.relative(path.posix.dirname(outFile), altOut);

  const frHref = lang === 'fr' ? '#' : altHref;
  const enHref = lang === 'en' ? '#' : altHref;
  const navLink = (key, href, label) =>
    `<a href="${href}"${activeNav === key ? ' aria-current="page"' : ''}>${escapeHtml(label)}</a>`;

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="icon" href="${prefix}favicon.ico">
  <link rel="stylesheet" href="${prefix}assets/styles.css">
</head>
<body data-base="${prefix}"${isDocs ? ' class="docs-body"' : ''}>
  <header class="topbar">
    <div class="topbar-inner">
      <div class="topbar-left">
        ${showMenuBtn ? `<button type="button" class="icon-btn menu-toggle" id="menu-toggle" aria-label="${escapeHtml(t.openMenu)}" aria-expanded="false" aria-controls="docs-sidebar">${MENU_ICON}</button>` : ''}
        <a class="brand" href="${homeUrl}">
          <span class="brand-mark" aria-hidden="true"><span class="brand-k">K</span></span>
          <span class="brand-label">KORE<span class="brand-suffix">.</span></span>
        </a>
        <span class="brand-pill">Open source</span>
        <nav class="top-nav" aria-label="Navigation principale">
          ${navLink('docs', docsIndex, t.docs)}
          ${navLink('player', playerUrl, t.player)}
          ${navLink('admin', adminUrl, t.admin)}
          ${navLink('trouble', troubleUrl, t.trouble)}
        </nav>
      </div>
      <div class="topbar-right">
        <button type="button" class="search-trigger" data-search-open aria-label="${escapeHtml(t.search)}">
          ${SEARCH_ICON}
          <span class="search-label">${escapeHtml(t.search)}</span>
          <kbd>Ctrl+K</kbd>
        </button>
        <div class="lang-switch" role="group" aria-label="Language">
          <a href="${frHref}" class="${lang === 'fr' ? 'active' : ''}" hreflang="fr">FR</a>
          <a href="${enHref}" class="${lang === 'en' ? 'active' : ''}" hreflang="en">EN</a>
        </div>
        <a class="nav-cta" href="${downloadUrl}"${activeNav === 'download' ? ' aria-current="page"' : ''} aria-label="${escapeHtml(t.download)}">
          ${DOWNLOAD_ICON_SM}
          <span class="nav-cta-label">${escapeHtml(t.download)}</span>
        </a>
        <a class="icon-btn" href="${REPO_URL}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(t.githubTitle)}" aria-label="${escapeHtml(t.githubTitle)}">
          ${GITHUB_ICON}
        </a>
      </div>
    </div>
  </header>

  ${bodyContent}

  <div class="modal-backdrop" id="search-modal" hidden>
    <div class="search-dialog" role="dialog" aria-modal="true" aria-label="${escapeHtml(t.search)}">
      <div class="search-input-row">
        ${SEARCH_ICON}
        <input id="search-input" type="search" placeholder="${escapeHtml(t.searchPlaceholder)}" autocomplete="off">
      </div>
      <div class="search-results" id="search-results"></div>
      <div class="search-hint">
        <span>${escapeHtml(t.navHint)}</span>
        <span>KORE Wiki</span>
      </div>
    </div>
  </div>

  <div class="lightbox" id="lightbox" hidden role="dialog" aria-modal="true">
    <button type="button" class="lightbox-close" id="lightbox-close" aria-label="${escapeHtml(t.close)}">${CLOSE_ICON}</button>
    <img id="lightbox-img" src="" alt="">
    <div class="lightbox-caption" id="lightbox-caption"></div>
  </div>

  <script src="${prefix}assets/search-index.js"></script>
  <script src="${prefix}assets/app.js"></script>
</body>
</html>
`;
}

function renderFooter(lang, outFile, altOut) {
  const isFr = lang === 'fr';
  const p = relPrefix(outFile);
  const docsBase = isFr ? `${p}docs/` : `${p}en/docs/`;
  const dlUrl = isFr ? `${p}download.html` : `${p}en/download.html`;
  const homeUrl = isFr ? `${p}index.html` : `${p}en/index.html`;
  const altHref = path.posix.relative(path.posix.dirname(outFile), altOut);

  return `
  <footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <a class="brand" href="${homeUrl}">
            <span class="brand-mark" aria-hidden="true"><span class="brand-k">K</span></span>
            <span class="brand-label">KORE.</span>
          </a>
          <p class="footer-sig">${isFr ? 'Gratuit, et sans hôte fixe.' : 'Free, and anyone can host.'}</p>
          <div class="footer-tag">${isFr ? '0 €/mois · Oracle gratuit ou votre serveur · Open source' : '€0/month · Free Oracle or your server · Open source'}</div>
          <p class="footer-desc">${isFr ? 'Un launcher Minecraft moddé pensé pour jouer entre amis sans jamais payer d’abonnement ni bloquer le PC d’un seul joueur.' : 'A modded Minecraft launcher built for playing with friends without ever paying a subscription or locking the world to one PC.'}</p>
        </div>
        <div class="footer-cols">
          <div class="footer-col">
            <h4>${isFr ? 'Démarrer' : 'Start'}</h4>
            <ul>
              <li><a href="${dlUrl}">${isFr ? 'Télécharger' : 'Download'}</a></li>
              <li><a href="${docsBase}index.html">${isFr ? 'Sommaire du wiki' : 'Wiki Overview'}</a></li>
              <li><a href="${docsBase}${isFr ? 'installation-utilisateur.html' : 'user-installation.html'}">${isFr ? 'Guide joueur' : 'Player Guide'}</a></li>
              <li><a href="${docsBase}troubleshooting.html">${isFr ? 'Dépannage' : 'Troubleshooting'}</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>${isFr ? 'Administration' : 'Admin'}</h4>
            <ul>
              <li><a href="${docsBase}${isFr ? 'installation-administrateur.html' : 'admin-installation.html'}">${isFr ? 'Guide admin' : 'Admin Guide'}</a></li>
              <li><a href="${docsBase}${isFr ? 'panel-administrateur.html' : 'admin-panel.html'}">${isFr ? 'Panel Administrateur' : 'Admin Panel'}</a></li>
              <li><a href="${docsBase}${isFr ? 'arborescence-stockage.html' : 'storage-structure.html'}">${isFr ? 'Organisation du stockage' : 'How storage is organized'}</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>${isFr ? 'Projet' : 'Project'}</h4>
            <ul>
              <li><a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${isFr ? 'Dépôt GitHub' : 'GitHub repo'}</a></li>
              <li><a href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">Releases</a></li>
              <li><a href="${JAVA21_URL}" target="_blank" rel="noopener noreferrer">Oracle Java 21</a></li>
              <li><a href="${REPO_URL}/issues" target="_blank" rel="noopener noreferrer">${isFr ? 'Contribuer / Bugs' : 'Contribute / Issues'}</a></li>
            </ul>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <span>${isFr ? 'KORE Launcher · 100 % open source · Code généré par IA' : 'KORE Launcher · 100% open source · AI-generated codebase'}</span>
        <div class="footer-checks">
          <span>${CHECK_ICON}${isFr ? '0 €/mois sans serveur loué' : '€0/month, no rented server'}</span>
          <span>${CHECK_ICON}${isFr ? 'Tout se fait dans l’interface' : 'Everything inside the app'}</span>
          <span><a href="${isFr ? '#' : altHref}">FR</a> · <a href="${isFr ? altHref : '#'}">EN</a></span>
        </div>
      </div>
    </div>
  </footer>`;
}

/* ==================== DOC PAGE RENDERER ==================== */

function renderDocPage(page, parsed) {
  const t = UI[page.lang];
  const langPages = DOC_PAGES.filter((p) => p.lang === page.lang);
  const idx = langPages.findIndex((p) => p.out === page.out);
  const prevPage = idx > 0 ? langPages[idx - 1] : null;
  const nextPage = idx < langPages.length - 1 ? langPages[idx + 1] : null;

  const sidebarHtml = GROUPS[page.lang]
    .map((group) => {
      const items = langPages
        .filter((p) => p.group === group.id)
        .map((p) => {
          const href = path.posix.relative(path.posix.dirname(page.out), p.out);
          const cur = p.out === page.out ? ' aria-current="page"' : '';
          return `<li><a href="${href}"${cur}>${escapeHtml(p.navTitle)}</a></li>`;
        })
        .join('');
      return `<div class="sidebar-group"><h2 class="sidebar-group-title">${escapeHtml(group.title)}</h2><ul class="sidebar-nav">${items}</ul></div>`;
    })
    .join('');

  const tocItems = parsed.headings
    .map((h) => `<li><a href="#${escapeHtml(h.id)}" class="toc-h${h.level}">${escapeHtml(h.text)}</a></li>`)
    .join('');

  const homeRel = path.posix.relative(path.posix.dirname(page.out), page.lang === 'fr' ? 'index.html' : 'en/index.html');
  const wikiRel = path.posix.relative(path.posix.dirname(page.out), page.lang === 'fr' ? 'docs/index.html' : 'en/docs/index.html');
  const isIndex = page.out.endsWith('/index.html');

  const breadcrumb = isIndex
    ? `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="${homeRel}">${escapeHtml(t.home)}</a><span class="sep">/</span><span class="current">${escapeHtml(t.docs)}</span></nav>`
    : `<nav class="breadcrumb" aria-label="Breadcrumb"><a href="${homeRel}">${escapeHtml(t.home)}</a><span class="sep">/</span><a href="${wikiRel}">${escapeHtml(t.docs)}</a><span class="sep">/</span><span class="current">${escapeHtml(page.navTitle)}</span></nav>`;

  const pager =
    prevPage || nextPage
      ? `<nav class="doc-pager" aria-label="Pagination">` +
        (prevPage
          ? `<a class="pager-link prev" href="${path.posix.relative(path.posix.dirname(page.out), prevPage.out)}"><span class="pager-dir">← ${escapeHtml(t.prev)}</span><span class="pager-title">${escapeHtml(prevPage.navTitle)}</span></a>`
          : '') +
        (nextPage
          ? `<a class="pager-link next" href="${path.posix.relative(path.posix.dirname(page.out), nextPage.out)}"><span class="pager-dir">${escapeHtml(t.next)} →</span><span class="pager-title">${escapeHtml(nextPage.navTitle)}</span></a>`
          : '') +
        `</nav>`
      : '';

  const activeNav = isIndex
    ? 'docs'
    : page.out.includes('installation-utilisateur') || page.out.includes('user-installation')
      ? 'player'
      : page.out.includes('installation-administrateur') || page.out.includes('admin-installation')
        ? 'admin'
        : page.out.includes('troubleshooting')
          ? 'trouble'
          : 'docs';

  const bodyContent = `
  <div class="sidebar-backdrop" id="sidebar-backdrop" hidden></div>
  <div class="docs-shell">
    <aside class="sidebar" id="docs-sidebar" aria-label="${escapeHtml(t.docs)}">${sidebarHtml}</aside>
    <main class="docs-main">
      <article class="docs-article">
        ${breadcrumb}
        <div class="prose">${parsed.html}</div>
        ${pager}
      </article>
    </main>
    <aside class="toc" aria-label="${escapeHtml(t.onThisPage)}">
      ${tocItems ? `<h2 class="toc-title">${escapeHtml(t.onThisPage)}</h2><ul class="toc-list">${tocItems}</ul>` : ''}
    </aside>
  </div>`;

  return renderShell({
    lang: page.lang,
    title: page.pageTitle,
    description: page.description,
    outFile: page.out,
    altOut: page.altOut,
    activeNav,
    showMenuBtn: true,
    isDocs: true,
    bodyContent,
    is404: false
  });
}

/* ==================== DOWNLOAD PAGE RENDERER ==================== */

function renderDownload(lang) {
  const isFr = lang === 'fr';
  const outFile = isFr ? 'download.html' : 'en/download.html';
  const altOut = isFr ? 'en/download.html' : 'download.html';
  const p = relPrefix(outFile);
  const docsBase = isFr ? `${p}docs/` : `${p}en/docs/`;

  const bodyContent = `
  <main>
    <div class="wrap">
      <section class="download-hero">
        <div class="pill-row" style="justify-content:center;">
          <span class="mono-pill indigo">${isFr ? 'Windows 10/11 (64 bits)' : 'Windows 10/11 (64-bit)'}</span>
          <span class="mono-pill accent">${isFr ? '100 % gratuit & open source' : '100% free & open source'}</span>
        </div>
        <h1>${isFr ? 'Télécharger' : 'Download'} <span class="grad">KORE Launcher.</span></h1>
        <p>${isFr ? 'Installez Java 21 puis récupérez la dernière version Windows (<code>.exe</code>) sur la page officielle des releases GitHub.' : 'Install Java 21, then grab the latest Windows installer (<code>.exe</code>) from the official GitHub Releases page.'}</p>
      </section>

      <section class="download-grid">
        <div class="download-card featured">
          <div class="download-card-head">
            <span class="download-card-icon">${DOWNLOAD_ICON}</span>
            <span class="mono-pill indigo">${isFr ? 'Recommandé' : 'Recommended'}</span>
          </div>
          <h2>KORE Launcher</h2>
          <p>${isFr ? 'Installateur Windows officiel (<code>KORE-Setup-X.X.X.exe</code>) publié sur la page des releases GitHub du projet.' : 'Official Windows installer (<code>KORE-Setup-X.X.X.exe</code>) published on the project’s GitHub Releases page.'}</p>
          <ul>
            <li>${isFr ? '<strong>Compatible Windows 10 et 11</strong> (64 bits).' : '<strong>Supports Windows 10 and 11</strong> (64-bit).'}</li>
            <li>${isFr ? '<strong>Toujours à jour</strong> : redirige directement vers la dernière version publiée sur GitHub.' : '<strong>Always up to date</strong>: points straight to the latest release published on GitHub.'}</li>
            <li>${isFr ? '<strong>Simple à utiliser</strong> : glissez le fichier d’invitation <code>.kore</code> reçu de votre admin et jouez.' : '<strong>Simple to use</strong>: load the <code>.kore</code> invite file from your admin and play.'}</li>
          </ul>
          <div class="download-card-actions">
            <a class="btn btn-primary" href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">${DOWNLOAD_ICON}${isFr ? 'Télécharger sur GitHub Releases' : 'Download on GitHub Releases'}</a>
            <a class="btn btn-ghost" href="${docsBase}${isFr ? 'installation-utilisateur.html' : 'user-installation.html'}">${isFr ? 'Guide joueur' : 'Player Guide'}</a>
          </div>
        </div>

        <div class="download-card oracle">
          <div class="download-card-head">
            <span class="download-card-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8Z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg></span>
            <span class="mono-pill">${isFr ? 'Prérequis' : 'Required'}</span>
          </div>
          <h2>Java 21 (Oracle)</h2>
          <p>${isFr ? 'Indispensable pour lancer Minecraft et héberger une partie depuis votre PC. Téléchargez la version officielle directement chez Oracle.' : 'Required to launch Minecraft and host a session from your PC. Download the official release directly from Oracle.'}</p>
          <ul>
            <li>${isFr ? '<strong>Minecraft 1.20.5 / 1.21+</strong> et la majorité des modpacks récents.' : '<strong>Minecraft 1.20.5 / 1.21+</strong> and most modern modpacks.'}</li>
            <li>${isFr ? '<strong>Détecté tout seul</strong> par KORE Launcher une fois installé.' : '<strong>Detected automatically</strong> by KORE Launcher once installed.'}</li>
            <li>${isFr ? 'Anciens modpacks <strong>1.18 – 1.20.4</strong> : prenez Java 17 si votre admin vous le demande.' : 'Older <strong>1.18 – 1.20.4</strong> modpacks: install Java 17 if your admin asks for it.'}</li>
          </ul>
          <div class="download-card-actions">
            <a class="btn btn-ghost" href="${JAVA21_URL}" target="_blank" rel="noopener noreferrer">${isFr ? 'Télécharger Java 21 sur Oracle' : 'Download Java 21 on Oracle'}${EXTERNAL_ICON}</a>
          </div>
        </div>
      </section>

      <section class="steps-mini">
        <div class="step-mini">
          <div class="step-mini-num">${isFr ? 'ÉTAPE 01' : 'STEP 01'}</div>
          <h3>${isFr ? 'Installer Java 21' : 'Install Java 21'}</h3>
          <p>${isFr ? `Lancez l’installateur Windows récupéré sur la <a href="${JAVA21_URL}" target="_blank" rel="noopener noreferrer">page officielle Oracle Java 21</a>.` : `Run the Windows installer from the <a href="${JAVA21_URL}" target="_blank" rel="noopener noreferrer">official Oracle Java 21 page</a>.`}</p>
        </div>
        <div class="step-mini">
          <div class="step-mini-num">${isFr ? 'ÉTAPE 02' : 'STEP 02'}</div>
          <h3>${isFr ? 'Installer KORE Launcher' : 'Install KORE Launcher'}</h3>
          <p>${isFr ? 'Ouvrez le fichier <code>.exe</code> récupéré sur GitHub Releases (ou transmis par votre administrateur) et suivez l’installation classique.' : 'Open the <code>.exe</code> downloaded from GitHub Releases (or sent by your admin) and follow the standard setup wizard.'}</p>
        </div>
        <div class="step-mini">
          <div class="step-mini-num">${isFr ? 'ÉTAPE 03' : 'STEP 03'}</div>
          <h3>${isFr ? 'Importer votre .kore' : 'Import your .kore'}</h3>
          <p>${isFr ? 'Au premier lancement, chargez le fichier d’invitation reçu de votre admin puis connectez votre compte Microsoft.' : 'On first launch, load the invite file from your admin and sign in with your Microsoft account.'}</p>
        </div>
      </section>

      <section class="opensource-banner">
        <div class="opensource-copy">
          <div class="opensource-badge">${CODE_ICON}${isFr ? '100 % open source' : '100% open source'}</div>
          <h3>${isFr ? 'Code source public, gratuit et transparent.' : 'Public, free, and transparent source code.'}</h3>
          <p>${isFr ? 'Tout l’écosystème KORE — launcher, image serveur <code>ghcr.io/kaz-sh/kore-server:latest</code> et documentation — est intégralement <strong>open source</strong>. Le code a été généré par IA : vous pouvez l’auditer, signaler un bug ou proposer une amélioration sur GitHub.' : 'The entire KORE ecosystem — launcher, server image <code>ghcr.io/kaz-sh/kore-server:latest</code>, and documentation — is completely <strong>open source</strong>. The codebase was generated by AI: inspect it, report bugs, or contribute on GitHub.'}</p>
        </div>
        <a class="btn btn-ghost" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${GITHUB_ICON}github.com/kaz-SH/KORE-launcher</a>
      </section>
    </div>
  </main>
  ${renderFooter(lang, outFile, altOut)}`;

  return renderShell({
    lang,
    title: isFr ? 'Télécharger — KORE Launcher' : 'Download — KORE Launcher',
    description: isFr
      ? 'Téléchargez KORE Launcher (.exe) pour Windows 10/11 depuis les releases GitHub officielles et installez Java 21 (Oracle). 100 % gratuit et open source.'
      : 'Download KORE Launcher (.exe) for Windows 10/11 from the official GitHub Releases page and install Oracle Java 21. 100% free and open source.',
    outFile,
    altOut,
    activeNav: 'download',
    showMenuBtn: false,
    isDocs: true,
    bodyContent,
    is404: false
  });
}

/* ==================== LANDING PAGE RENDERERS ==================== */

function renderArchGraph(isFr) {
  return `
        <div class="arch-graph-panel" id="arch-graph-panel" data-phase="0" data-firewall="off">
          <div class="arch-graph-head">
            <h3>${isFr ? 'Le cycle d’une partie' : 'Life of a session'}</h3>
            <div class="graph-legend">
              <span class="graph-legend-item"><span class="legend-swatch amber"></span>${isFr ? 'Téléchargement du monde' : 'World download'}</span>
              <span class="graph-legend-item"><span class="legend-swatch emerald"></span>${isFr ? 'Partie en direct' : 'Live game'}</span>
              <span class="graph-legend-item"><span class="legend-swatch indigo"></span>${isFr ? 'Sauvegarde des modifs' : 'Changed files only'}</span>
              <span class="graph-legend-item"><span class="legend-swatch cyan"></span>${isFr ? 'Relais SSH (0 réglage box)' : 'SSH relay (no router setup)'}</span>
              <span class="graph-legend-item"><span class="legend-swatch rose"></span>${isFr ? 'Bloqué par pare-feu' : 'Blocked by firewall'}</span>
            </div>
          </div>

          <svg class="arch-graph-svg" viewBox="0 0 960 310" fill="none" role="img" aria-label="${isFr ? 'Graphe animé en boucle fermée en 6 étapes montrant le téléchargement du monde, l’hébergement, la sauvegarde et le relais SSH en cas de blocage pare-feu' : 'Closed 6-step looping animated graph showing world download, hosting, auto-save, and SSH relay fallback when blocked by a firewall'}">
            <defs>
              <filter id="ag-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            <g class="ag-edge" data-edge="alex-play">
              <path id="ag-alex-play" class="ag-direct-base" d="M 260 80 L 368 80" stroke="rgba(52,211,153,0.45)" stroke-width="2.4"/>
              <path d="M 260 80 L 368 80" stroke="#34d399" stroke-width="2.4" class="graph-edge-flow"/>
              <circle class="ag-direct-dot" r="4.5" fill="#34d399" filter="url(#ag-glow)">
                <animateMotion dur="1.8s" repeatCount="indefinite"><mpath href="#ag-alex-play"/></animateMotion>
              </circle>
              <g class="ag-live-pill">
                <rect x="272" y="42" width="84" height="22" rx="11" fill="#0d121f" stroke="rgba(52,211,153,0.4)"/>
                <text x="314" y="57" text-anchor="middle" fill="#6ee7b7" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'En direct' : 'Live game'}</text>
              </g>
              <g class="ag-blocked-badge">
                <circle cx="314" cy="80" r="12" fill="#2a0f14" stroke="#f87171" stroke-width="1.8"/>
                <path d="M 309 75 L 319 85 M 319 75 L 309 85" stroke="#fca5a5" stroke-width="2" stroke-linecap="round"/>
                <rect x="274" y="42" width="80" height="22" rx="11" fill="#2a0f14" stroke="rgba(248,113,113,0.65)"/>
                <text x="314" y="57" text-anchor="middle" fill="#fca5a5" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Bloqué' : 'Blocked'}</text>
              </g>
            </g>

            <g class="ag-edge" data-edge="lea-play">
              <path id="ag-lea-play" class="ag-direct-base" d="M 700 80 L 592 80" stroke="rgba(52,211,153,0.45)" stroke-width="2.4"/>
              <path d="M 700 80 L 592 80" stroke="#34d399" stroke-width="2.4" class="graph-edge-flow"/>
              <circle class="ag-direct-dot" r="4.5" fill="#34d399" filter="url(#ag-glow)">
                <animateMotion dur="1.8s" repeatCount="indefinite"><mpath href="#ag-lea-play"/></animateMotion>
              </circle>
              <g class="ag-live-pill">
                <rect x="604" y="42" width="84" height="22" rx="11" fill="#0d121f" stroke="rgba(52,211,153,0.4)"/>
                <text x="646" y="57" text-anchor="middle" fill="#6ee7b7" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'En direct' : 'Live game'}</text>
              </g>
              <g class="ag-blocked-badge">
                <circle cx="646" cy="80" r="12" fill="#2a0f14" stroke="#f87171" stroke-width="1.8"/>
                <path d="M 641 75 L 651 85 M 651 75 L 641 85" stroke="#fca5a5" stroke-width="2" stroke-linecap="round"/>
                <rect x="606" y="42" width="80" height="22" rx="11" fill="#2a0f14" stroke="rgba(248,113,113,0.65)"/>
                <text x="646" y="57" text-anchor="middle" fill="#fca5a5" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Bloqué' : 'Blocked'}</text>
              </g>
            </g>

            <g class="ag-edge" data-edge="alex-save">
              <path id="ag-alex-save" d="M 148 126 Q 168 236 348 236" stroke="rgba(129,140,248,0.45)" stroke-width="2.2"/>
              <path d="M 148 126 Q 168 236 348 236" stroke="#818cf8" stroke-width="2.2" class="graph-edge-flow slow"/>
              <circle r="4.5" fill="#818cf8" filter="url(#ag-glow)">
                <animateMotion dur="2.5s" repeatCount="indefinite"><mpath href="#ag-alex-save"/></animateMotion>
              </circle>
              <rect x="122" y="188" width="142" height="24" rx="12" fill="#0d121f" stroke="rgba(129,140,248,0.42)"/>
              <text x="193" y="204" text-anchor="middle" fill="#c7d2fe" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Sauvegarde auto' : 'Auto save'}</text>
            </g>

            <g class="ag-edge" data-edge="storage-alex">
              <path id="ag-storage-alex" d="M 348 236 Q 168 236 148 126" stroke="rgba(251,191,36,0.5)" stroke-width="2.4"/>
              <path d="M 348 236 Q 168 236 148 126" stroke="#fbbf24" stroke-width="2.4" class="graph-edge-flow slow"/>
              <circle r="4.5" fill="#fde68a" filter="url(#ag-glow)">
                <animateMotion dur="2.2s" repeatCount="indefinite"><mpath href="#ag-storage-alex"/></animateMotion>
              </circle>
              <rect x="116" y="188" width="146" height="24" rx="12" fill="#231a09" stroke="rgba(251,191,36,0.55)"/>
              <text x="189" y="204" text-anchor="middle" fill="#fde68a" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Télécharge le monde' : 'Downloads world'}</text>
            </g>

            <g class="ag-edge" data-edge="storage-lea">
              <path id="ag-storage-lea" d="M 612 236 Q 792 236 812 126" stroke="rgba(251,191,36,0.5)" stroke-width="2.4"/>
              <path d="M 612 236 Q 792 236 812 126" stroke="#fbbf24" stroke-width="2.4" class="graph-edge-flow slow"/>
              <circle r="4.5" fill="#fde68a" filter="url(#ag-glow)">
                <animateMotion dur="2.2s" repeatCount="indefinite"><mpath href="#ag-storage-lea"/></animateMotion>
              </circle>
              <rect x="698" y="188" width="146" height="24" rx="12" fill="#231a09" stroke="rgba(251,191,36,0.55)"/>
              <text x="771" y="204" text-anchor="middle" fill="#fde68a" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Télécharge le monde' : 'Downloads world'}</text>
            </g>

            <g class="ag-edge" data-edge="lea-save">
              <path id="ag-lea-save" d="M 812 126 Q 792 236 612 236" stroke="rgba(129,140,248,0.45)" stroke-width="2.2"/>
              <path d="M 812 126 Q 792 236 612 236" stroke="#818cf8" stroke-width="2.2" class="graph-edge-flow slow"/>
              <circle r="4.5" fill="#818cf8" filter="url(#ag-glow)">
                <animateMotion dur="2.5s" repeatCount="indefinite"><mpath href="#ag-lea-save"/></animateMotion>
              </circle>
              <rect x="692" y="188" width="142" height="24" rx="12" fill="#0d121f" stroke="rgba(129,140,248,0.42)"/>
              <text x="763" y="204" text-anchor="middle" fill="#c7d2fe" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Sauvegarde auto' : 'Auto save'}</text>
            </g>

            <g class="ag-edge" data-edge="fw-alex-relay">
              <path id="ag-fw-alex-relay" d="M 196 126 Q 230 212 348 212" stroke="rgba(56,189,248,0.34)" stroke-width="2.4"/>
              <path d="M 196 126 Q 230 212 348 212" stroke="#38bdf8" stroke-width="2.6" class="graph-edge-flow"/>
              <circle r="4.5" fill="#38bdf8" filter="url(#ag-glow)">
                <animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#ag-fw-alex-relay"/></animateMotion>
              </circle>
              <rect x="198" y="164" width="118" height="22" rx="11" fill="#0b1524" stroke="rgba(56,189,248,0.65)"/>
              <text x="257" y="179" text-anchor="middle" fill="#7dd3fc" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Via relais SSH' : 'Via SSH relay'}</text>
            </g>

            <g class="ag-edge" data-edge="fw-lea-relay">
              <path id="ag-fw-lea-relay" d="M 764 126 Q 730 212 612 212" stroke="rgba(56,189,248,0.34)" stroke-width="2.4"/>
              <path d="M 764 126 Q 730 212 612 212" stroke="#38bdf8" stroke-width="2.6" class="graph-edge-flow"/>
              <circle r="4.5" fill="#38bdf8" filter="url(#ag-glow)">
                <animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#ag-fw-lea-relay"/></animateMotion>
              </circle>
              <rect x="644" y="164" width="118" height="22" rx="11" fill="#0b1524" stroke="rgba(56,189,248,0.65)"/>
              <text x="703" y="179" text-anchor="middle" fill="#7dd3fc" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Via relais SSH' : 'Via SSH relay'}</text>
            </g>

            <g class="ag-edge" data-edge="relay-fallback">
              <path id="ag-relay-a" d="M 480 194 L 480 126" stroke="rgba(56,189,248,0.38)" stroke-width="2" stroke-dasharray="5 5"/>
              <path d="M 480 194 L 480 126" stroke="#38bdf8" stroke-width="2.6" class="graph-edge-flow ag-relay-active-line"/>
              <circle r="4" fill="#38bdf8" filter="url(#ag-glow)">
                <animateMotion dur="1.5s" repeatCount="indefinite"><mpath href="#ag-relay-a"/></animateMotion>
              </circle>
              <rect x="418" y="149" width="124" height="22" rx="11" fill="#0d121f" stroke="rgba(56,189,248,0.45)"/>
              <text id="ag-relay-label" x="480" y="164" text-anchor="middle" fill="#7dd3fc" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Relais auto' : 'Auto relay'}</text>
            </g>

            <g class="ag-node" data-node="alex">
              <rect class="node-box" x="36" y="34" width="224" height="92" rx="16" fill="#121724" stroke="rgba(251,191,36,0.65)" stroke-width="1.4"/>
              <circle class="graph-live-dot" cx="58" cy="60" r="4.5" fill="#34d399"/>
              <text x="72" y="64" fill="#f4f6f8" font-family="Geist, sans-serif" font-size="15" font-weight="600">${isFr ? 'PC d’Alex' : 'Alex’s PC'}</text>
              <text id="ag-alex-sub" x="54" y="88" fill="#fde68a" font-family="Geist Mono, monospace" font-size="11">${isFr ? 'Télécharge le monde' : 'Downloads world'}</text>
              <text id="ag-alex-desc" x="54" y="108" fill="#a2abb8" font-family="Geist, sans-serif" font-size="11.5">${isFr ? 'Seuls les fichiers modifiés' : 'Changed files only'}</text>
            </g>

            <g class="ag-node" data-node="friends">
              <rect class="node-box" x="368" y="34" width="224" height="92" rx="16" fill="#121724" stroke="rgba(56,189,248,0.45)" stroke-width="1.4"/>
              <circle cx="390" cy="60" r="4.5" fill="#38bdf8"/>
              <text x="404" y="64" fill="#f4f6f8" font-family="Geist, sans-serif" font-size="15" font-weight="600">${isFr ? 'Les autres joueurs' : 'All other players'}</text>
              <text id="ag-friends-sub" x="386" y="88" fill="#7dd3fc" font-family="Geist Mono, monospace" font-size="11">${isFr ? 'En attente' : 'Standby'}</text>
              <text x="386" y="108" fill="#a2abb8" font-family="Geist, sans-serif" font-size="11.5">${isFr ? 'Aucun port box à ouvrir' : 'Zero router ports to open'}</text>
            </g>

            <g class="ag-node" data-node="lea">
              <rect class="node-box" x="700" y="34" width="224" height="92" rx="16" fill="#121724" stroke="rgba(129,140,248,0.4)" stroke-width="1.4"/>
              <circle cx="722" cy="60" r="4.5" fill="#818cf8"/>
              <text x="736" y="64" fill="#f4f6f8" font-family="Geist, sans-serif" font-size="15" font-weight="600">${isFr ? 'PC de Léa' : 'Lea’s PC'}</text>
              <text id="ag-lea-sub" x="718" y="88" fill="#c7d2fe" font-family="Geist Mono, monospace" font-size="11">${isFr ? 'En attente' : 'Standby'}</text>
              <text id="ag-lea-desc" x="718" y="108" fill="#a2abb8" font-family="Geist, sans-serif" font-size="11.5">${isFr ? 'Pas besoin d’elle ce soir' : 'Not needed tonight'}</text>
            </g>

            <g class="ag-node" data-node="storage">
              <rect class="node-box" x="348" y="194" width="264" height="94" rx="18" fill="#151b2e" stroke="rgba(251,191,36,0.65)" stroke-width="1.6"/>
              <text x="480" y="224" text-anchor="middle" fill="#f4f6f8" font-family="Geist, sans-serif" font-size="15.5" font-weight="600">${isFr ? 'Stockage partagé (0 €)' : 'Shared storage (€0)'}</text>
              <text x="480" y="246" text-anchor="middle" fill="#6ee7b7" font-family="Geist Mono, monospace" font-size="11">${isFr ? 'Oracle gratuit · ou votre serveur' : 'Free Oracle · or your own server'}</text>
              <text id="ag-storage-sub" x="480" y="268" text-anchor="middle" fill="#a2abb8" font-family="Geist, sans-serif" font-size="11.5">${isFr ? 'Envoi vers Alex…' : 'Sending to Alex…'}</text>
            </g>
          </svg>

          <div class="arch-slider-box">
            <div class="arch-slider-steps" role="group" aria-label="${isFr ? 'Étapes d’une session KORE' : 'KORE session steps'}">
              <button type="button" class="arch-step-btn active" data-arch-step="0" aria-pressed="true">${isFr ? '1. Alex télécharge' : '1. Alex downloads'}</button>
              <button type="button" class="arch-step-btn" data-arch-step="1" aria-pressed="false">${isFr ? '2. Alex héberge' : '2. Alex hosts'}</button>
              <button type="button" class="arch-step-btn" data-arch-step="2" aria-pressed="false">${isFr ? '3. Alex sauvegarde' : '3. Alex saves'}</button>
              <button type="button" class="arch-step-btn" data-arch-step="3" aria-pressed="false">${isFr ? '4. Léa télécharge' : '4. Lea downloads'}</button>
              <button type="button" class="arch-step-btn" data-arch-step="4" aria-pressed="false">${isFr ? '5. Léa héberge' : '5. Lea hosts'}</button>
              <button type="button" class="arch-step-btn" data-arch-step="5" aria-pressed="false">${isFr ? '6. Léa sauvegarde' : '6. Lea saves'}</button>
            </div>
            <div class="arch-slider-footer">
              <button type="button" id="arch-loop-toggle" class="arch-loop-toggle" aria-pressed="false">
                ${PAUSE_ICON}
                <span id="arch-loop-label">Pause</span>
              </button>
              <button type="button" id="arch-fw-toggle" class="arch-fw-toggle" aria-pressed="false">
                ${SHIELD_ICON}
                <span id="arch-fw-label">${isFr ? 'Simuler un blocage pare-feu' : 'Simulate firewall block'}</span>
              </button>
              <span id="arch-fw-pill" class="arch-fw-pill" hidden></span>
            </div>
            <p class="arch-graph-note" id="arch-phase-desc">${isFr ? '<strong>Étape 1 — Alex télécharge le monde :</strong> avant de démarrer, KORE récupère automatiquement la dernière sauvegarde depuis le stockage partagé. Seuls les fichiers modifiés sont téléchargés.' : '<strong>Step 1 — Alex downloads the world:</strong> before starting, KORE automatically pulls the latest save from shared storage. Only changed files are downloaded.'}</p>
          </div>
        </div>`;
}

function renderModsGraph(isFr) {
  return `
        <div class="arch-graph-panel mods-graph-panel" id="mods-graph-panel" data-mods-phase="0">
          <div class="arch-graph-head">
            <h3>${isFr ? 'Synchronisation automatique des mods' : 'Automatic mod synchronization'}</h3>
            <div class="graph-legend">
              <span class="graph-legend-item"><span class="legend-swatch indigo"></span>${isFr ? 'Envoi unique (Admin)' : 'Single upload (Admin)'}</span>
              <span class="graph-legend-item"><span class="legend-swatch emerald"></span>${isFr ? 'Synchro auto (Joueurs)' : 'Auto-sync (Players)'}</span>
              <span class="graph-legend-item"><span class="legend-swatch cyan"></span>${isFr ? 'Versions identiques' : 'Matching versions'}</span>
            </div>
          </div>

          <svg class="arch-graph-svg" viewBox="0 0 960 320" fill="none" role="img" aria-label="${isFr ? 'Graphe animé montrant l’envoi unique des mods par l’administrateur et leur synchronisation automatique sur les PC d’Alex, Léa et Sam' : 'Animated graph showing a single admin mod upload and automatic synchronization to Alex, Lea, and Sam’s PCs'}">
            <defs>
              <filter id="mg-glow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            <g class="mg-edge" data-mg-edge="admin-upload">
              <path id="mg-admin-upload" d="M 260 64 L 352 64" stroke="rgba(129,140,248,0.48)" stroke-width="2.4"/>
              <path d="M 260 64 L 352 64" stroke="#818cf8" stroke-width="2.6" class="graph-edge-flow"/>
              <circle r="4.5" fill="#c7d2fe" filter="url(#mg-glow)">
                <animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#mg-admin-upload"/></animateMotion>
              </circle>
              <rect x="266" y="28" width="80" height="22" rx="11" fill="#0d121f" stroke="rgba(129,140,248,0.48)"/>
              <text x="306" y="43" text-anchor="middle" fill="#c7d2fe" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? '1 envoi' : '1 upload'}</text>
            </g>

            <g class="mg-edge" data-mg-edge="sync-p1">
              <path id="mg-sync-p1" d="M 412 106 Q 270 144 168 202" stroke="rgba(52,211,153,0.45)" stroke-width="2.3"/>
              <path d="M 412 106 Q 270 144 168 202" stroke="#34d399" stroke-width="2.5" class="graph-edge-flow"/>
              <circle r="4.5" fill="#6ee7b7" filter="url(#mg-glow)">
                <animateMotion dur="2s" repeatCount="indefinite"><mpath href="#mg-sync-p1"/></animateMotion>
              </circle>
              <rect x="200" y="138" width="98" height="22" rx="11" fill="#0d121f" stroke="rgba(52,211,153,0.42)"/>
              <text x="249" y="153" text-anchor="middle" fill="#6ee7b7" font-family="Geist Mono, monospace" font-size="10">${isFr ? 'Synchro auto' : 'Auto-sync'}</text>
            </g>

            <g class="mg-edge" data-mg-edge="sync-p2">
              <path id="mg-sync-p2" d="M 480 106 L 480 202" stroke="rgba(52,211,153,0.45)" stroke-width="2.3"/>
              <path d="M 480 106 L 480 202" stroke="#34d399" stroke-width="2.5" class="graph-edge-flow"/>
              <circle r="4.5" fill="#6ee7b7" filter="url(#mg-glow)">
                <animateMotion dur="1.7s" repeatCount="indefinite"><mpath href="#mg-sync-p2"/></animateMotion>
              </circle>
              <rect x="431" y="143" width="98" height="22" rx="11" fill="#0d121f" stroke="rgba(52,211,153,0.42)"/>
              <text x="480" y="158" text-anchor="middle" fill="#6ee7b7" font-family="Geist Mono, monospace" font-size="10">${isFr ? 'Synchro auto' : 'Auto-sync'}</text>
            </g>

            <g class="mg-edge" data-mg-edge="sync-p3">
              <path id="mg-sync-p3" d="M 548 106 Q 690 144 792 202" stroke="rgba(52,211,153,0.45)" stroke-width="2.3"/>
              <path d="M 548 106 Q 690 144 792 202" stroke="#34d399" stroke-width="2.5" class="graph-edge-flow"/>
              <circle r="4.5" fill="#6ee7b7" filter="url(#mg-glow)">
                <animateMotion dur="2s" repeatCount="indefinite"><mpath href="#mg-sync-p3"/></animateMotion>
              </circle>
              <rect x="662" y="138" width="98" height="22" rx="11" fill="#0d121f" stroke="rgba(52,211,153,0.42)"/>
              <text x="711" y="153" text-anchor="middle" fill="#6ee7b7" font-family="Geist Mono, monospace" font-size="10">${isFr ? 'Synchro auto' : 'Auto-sync'}</text>
            </g>

            <g class="mg-node" data-mg-node="admin">
              <rect class="node-box" x="36" y="22" width="224" height="84" rx="16" fill="#121724" stroke="rgba(129,140,248,0.68)" stroke-width="1.5"/>
              <circle class="graph-live-dot" cx="58" cy="48" r="4.5" fill="#818cf8"/>
              <text x="72" y="52" fill="#f4f6f8" font-family="Geist, sans-serif" font-size="15" font-weight="600">${isFr ? 'Panel Admin' : 'Admin Panel'}</text>
              <text id="mg-admin-sub" x="54" y="74" fill="#c7d2fe" font-family="Geist Mono, monospace" font-size="11">${isFr ? 'Envoi unique' : 'Single upload'}</text>
              <text id="mg-admin-desc" x="54" y="93" fill="#a2abb8" font-family="Geist, sans-serif" font-size="11.2">${isFr ? 'Ajoute / met à jour un mod' : 'Adds / updates a mod'}</text>
            </g>

            <g class="mg-node" data-mg-node="storage">
              <rect class="node-box" x="352" y="22" width="256" height="84" rx="16" fill="#151b2e" stroke="rgba(129,140,248,0.68)" stroke-width="1.6"/>
              <text x="480" y="50" text-anchor="middle" fill="#f4f6f8" font-family="Geist, sans-serif" font-size="15.5" font-weight="600">${isFr ? 'Stockage partagé' : 'Shared storage'}</text>
              <text id="mg-storage-sub" x="480" y="72" text-anchor="middle" fill="#6ee7b7" font-family="Geist Mono, monospace" font-size="11">${isFr ? 'Réception modpack v1.5' : 'Receiving modpack v1.5'}</text>
              <text id="mg-storage-desc" x="480" y="92" text-anchor="middle" fill="#a2abb8" font-family="Geist, sans-serif" font-size="11.2">${isFr ? '1 seul envoi pour tout le monde' : '1 upload serves everyone'}</text>
            </g>

            <g class="mg-node" data-mg-node="p1">
              <rect class="node-box" x="48" y="202" width="240" height="96" rx="16" fill="#121724" stroke="rgba(255,255,255,0.16)" stroke-width="1.4"/>
              <text x="68" y="232" fill="#f4f6f8" font-family="Geist, sans-serif" font-size="15" font-weight="600">${isFr ? 'PC d’Alex' : 'Alex’s PC'}</text>
              <rect id="mg-p1-ver-bg" x="200" y="216" width="74" height="22" rx="11" fill="#261e0d" stroke="rgba(251,191,36,0.55)"/>
              <text id="mg-p1-ver" x="237" y="231" text-anchor="middle" fill="#fde68a" font-family="Geist Mono, monospace" font-size="10.5">v1.4</text>
              <text id="mg-p1-sub" x="68" y="260" fill="#a2abb8" font-family="Geist, sans-serif" font-size="12">${isFr ? 'Ancienne version locale' : 'Older local version'}</text>
              <text x="68" y="281" fill="#8a94a2" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Client Minecraft' : 'Minecraft client'}</text>
            </g>

            <g class="mg-node" data-mg-node="p2">
              <rect class="node-box" x="360" y="202" width="240" height="96" rx="16" fill="#121724" stroke="rgba(255,255,255,0.16)" stroke-width="1.4"/>
              <text x="380" y="232" fill="#f4f6f8" font-family="Geist, sans-serif" font-size="15" font-weight="600">${isFr ? 'PC de Léa' : 'Lea’s PC'}</text>
              <rect id="mg-p2-ver-bg" x="512" y="216" width="74" height="22" rx="11" fill="#261e0d" stroke="rgba(251,191,36,0.55)"/>
              <text id="mg-p2-ver" x="549" y="231" text-anchor="middle" fill="#fde68a" font-family="Geist Mono, monospace" font-size="10.5">v1.4</text>
              <text id="mg-p2-sub" x="380" y="260" fill="#a2abb8" font-family="Geist, sans-serif" font-size="12">${isFr ? 'Ancienne version locale' : 'Older local version'}</text>
              <text x="380" y="281" fill="#8a94a2" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Client Minecraft' : 'Minecraft client'}</text>
            </g>

            <g class="mg-node" data-mg-node="p3">
              <rect class="node-box" x="672" y="202" width="240" height="96" rx="16" fill="#121724" stroke="rgba(255,255,255,0.16)" stroke-width="1.4"/>
              <text x="692" y="232" fill="#f4f6f8" font-family="Geist, sans-serif" font-size="15" font-weight="600">${isFr ? 'PC de Sam' : 'Sam’s PC'}</text>
              <rect id="mg-p3-ver-bg" x="824" y="216" width="74" height="22" rx="11" fill="#261e0d" stroke="rgba(251,191,36,0.55)"/>
              <text id="mg-p3-ver" x="861" y="231" text-anchor="middle" fill="#fde68a" font-family="Geist Mono, monospace" font-size="10.5">v1.4</text>
              <text id="mg-p3-sub" x="692" y="260" fill="#a2abb8" font-family="Geist, sans-serif" font-size="12">${isFr ? 'Ancienne version locale' : 'Older local version'}</text>
              <text x="692" y="281" fill="#8a94a2" font-family="Geist Mono, monospace" font-size="10.5">${isFr ? 'Client Minecraft' : 'Minecraft client'}</text>
            </g>
          </svg>

          <div class="arch-slider-box">
            <div class="mods-slider-steps" role="group" aria-label="${isFr ? 'Étapes de synchronisation des mods' : 'Mod synchronization steps'}">
              <button type="button" class="arch-step-btn active" data-mods-step="0" aria-pressed="true">${isFr ? '1. L’admin envoie 1 fois' : '1. Admin uploads once'}</button>
              <button type="button" class="arch-step-btn" data-mods-step="1" aria-pressed="false">${isFr ? '2. Synchro auto au lancement' : '2. Auto-sync on launch'}</button>
              <button type="button" class="arch-step-btn" data-mods-step="2" aria-pressed="false">${isFr ? '3. Tous sur la même version' : '3. Same version for all'}</button>
            </div>
            <div class="arch-slider-footer">
              <button type="button" id="mods-loop-toggle" class="arch-loop-toggle" aria-pressed="false">
                ${MODS_PAUSE_ICON}
                <span id="mods-loop-label">Pause</span>
              </button>
            </div>
            <p class="arch-graph-note" id="mods-phase-desc">${isFr ? '<strong>Étape 1 — L’admin envoie 1 seule fois :</strong> depuis le Panel Admin, il dépose un nouveau mod ou met à jour un fichier. Pas besoin de l’envoyer sur Discord ni à chaque joueur individuellement.' : '<strong>Step 1 — Admin uploads once:</strong> from the Admin Panel, they drop a new mod or update a file. No zipping mods on Discord or sending them to every friend individually.'}</p>
          </div>

          <div class="mods-benefits">
            <div class="mods-benefit-card indigo">
              <span class="mods-benefit-icon" aria-hidden="true">${UPLOAD_ICON}</span>
              <div>
                <h4>${isFr ? 'Un seul envoi pour l’administrateur' : 'One single upload for the admin'}</h4>
                <p>${isFr ? 'Il suffit de glisser le mod une seule fois dans le Panel Admin. Plus de fichiers ZIP à renvoyer sur Discord à chaque mise à jour.' : 'Drop the updated mod once in the Admin Panel — no more ZIP files to repost on Discord after every tweak.'}</p>
              </div>
            </div>
            <div class="mods-benefit-card">
              <span class="mods-benefit-icon" aria-hidden="true">${CHECK_MOD_ICON}</span>
              <div>
                <h4>${isFr ? 'Même version garantie chez tous les joueurs' : 'Identical mod versions for everyone'}</h4>
                <p>${isFr ? 'Chaque client vérifie et aligne ses mods au lancement : fini les crashs « mod manquant » ou les erreurs de version incompatible.' : 'Every player’s client checks and matches the exact mod files on launch — zero “missing mod” or version-mismatch crashes.'}</p>
              </div>
            </div>
          </div>
        </div>`;
}

function renderLanding(lang) {
  const isFr = lang === 'fr';
  const outFile = isFr ? 'index.html' : 'en/index.html';
  const altOut = isFr ? 'en/index.html' : 'index.html';
  const p = relPrefix(outFile);
  const docsBase = isFr ? `${p}docs/` : `${p}en/docs/`;
  const dlUrl = isFr ? `${p}download.html` : `${p}en/download.html`;
  const demoId = isFr ? 'apercu' : 'overview';
  const startId = isFr ? 'demarrer' : 'start';
  const demoSrc = isFr ? 'demo/launcher.html' : '../demo/launcher.html?lang=en';

  const bodyContent = `
  <main>
    <section class="hero-x">
      <div class="hero-fx" aria-hidden="true">
        <div class="hero-grid-bg"></div>
        <div class="hero-cursor-glow"></div>
        <div class="hero-orb hero-orb-1"></div>
        <div class="hero-orb hero-orb-2"></div>
        <div class="hero-orbit"></div>
        <span class="hero-spark s1"></span>
        <span class="hero-spark s2"></span>
        <span class="hero-spark s3"></span>
        <span class="hero-spark s4"></span>
      </div>
      <div class="wrap">
        <div class="hero-x-center">
          <div class="hero-logo-stage" id="hero-logo-stage">
            <div class="hero-logo-aura" aria-hidden="true"></div>
            <div class="hero-logo-ring" aria-hidden="true"></div>
            <div class="hero-logo-ring ring-2" aria-hidden="true"></div>
            <button type="button" class="hero-logo-card" id="hero-logo-card" aria-label="${isFr ? 'Animer le logo KORE Launcher' : 'Animate KORE Launcher logo'}" title="${isFr ? 'Cliquer pour pulser' : 'Click to pulse'}">
              <span class="hero-logo-k" aria-hidden="true">K</span>
            </button>
          </div>
          <div class="pill-row">
            <span class="mono-pill accent"><span class="pill-live-dot" aria-hidden="true"></span>${isFr ? '0 €/mois · Gratuit' : '€0/month · Free'}</span>
            <span class="mono-pill indigo">${isFr ? 'Sans hôte fixe' : 'Anyone can host'}</span>
            <span class="mono-pill">Open source</span>
          </div>
          <h1 class="hx-title">${isFr ? 'Votre monde,<span class="grad">gratuit et sans hôte fixe.</span>' : 'Your world,<span class="grad">free and anyone can host.</span>'}</h1>
          <p class="hx-lead">${isFr
            ? 'Le but est simple : <strong>ne jamais payer de serveur Minecraft</strong>. Contrairement à <strong>Essential</strong> où le créateur doit toujours rester connecté, ici <strong>n’importe quel ami peut lancer la partie à tour de rôle</strong>. Utilisez un hébergement gratuit chez Oracle — ou directement votre propre petit serveur si vous en avez déjà un.'
            : 'The goal is simple: <strong>never pay for a Minecraft server</strong>. Unlike <strong>Essential</strong> where the world creator must always stay online, here <strong>any friend can launch and host in turns</strong>. Use free Oracle Cloud storage — or your own small home server if you already have one.'}</p>
          <div class="hx-actions">
            <a class="btn btn-primary btn-lg" href="#architecture">${isFr ? 'Comment ça marche' : 'How it works'}</a>
            <a class="btn btn-ghost btn-lg" href="#${demoId}">${isFr ? 'Tester la démo' : 'Try live demo'}</a>
          </div>
          <div class="hx-meta">
            <span>${CHECK_ICON}${isFr ? '0 € à vie' : '€0 for life'}</span>
            <span>${CHECK_ICON}${isFr ? 'N’importe qui peut héberger' : 'Anyone can host'}</span>
            <span>${CHECK_ICON}${isFr ? 'Tout se fait dans l’interface' : 'Everything inside the app'}</span>
          </div>
        </div>
      </div>
      <a class="hero-scroll-cue" href="#architecture">
        <span>${isFr ? 'Défiler' : 'Scroll'}</span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      </a>
    </section>

    <hr class="x-divider">

    <section class="x-section reveal" id="architecture">
      <div class="wrap">
        <div class="x-head">
          <span class="x-eyebrow">${isFr ? 'Comment ça marche' : 'How it works'}</span>
          <h2 class="x-title">${isFr ? 'Tout le groupe joue, <span class="grad">zéro abonnement.</span>' : 'Everyone plays, <span class="grad">zero monthly bill.</span>'}</h2>
          <p class="x-sub">${isFr
            ? 'Regardez le cycle complet d’une partie — du téléchargement du monde à la sauvegarde — puis comment les mods se synchronisent tout seuls chez tout le monde.'
            : 'Watch the full session cycle — from world download to auto-save — then see how mods sync automatically across every player’s PC.'}</p>
        </div>

        ${renderArchGraph(isFr)}

        ${renderModsGraph(isFr)}

        <div class="mini-grid-3">
          <div class="mini-card">
            <span class="mini-card-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>
            <h3>${isFr ? 'Un seul fichier d’invitation' : 'One simple invite file'}</h3>
            <p>${isFr ? 'Votre admin vous envoie un petit fichier <code>.kore</code> à importer au premier lancement. Aucun mot de passe serveur à retenir et vos accès restent protégés automatiquement.' : 'Your admin sends you a single <code>.kore</code> file to load on first launch. No server passwords to remember, and your access stays protected automatically.'}</p>
          </div>
          <div class="mini-card">
            <span class="mini-card-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="9"/></svg></span>
            <h3>${isFr ? 'Sauvegardes automatiques' : 'Automatic backups'}</h3>
            <p>${isFr ? 'À la fin de chaque session, vos progrès sont envoyés tout seuls et l’historique est conservé. Si un souci arrive, l’admin restaure une ancienne sauvegarde en un clic.' : 'Every session uploads your progress automatically and keeps history. If anything goes wrong, the admin restores an older save in one click.'}</p>
          </div>
          <div class="mini-card">
            <span class="mini-card-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/></svg></span>
            <h3>${isFr ? 'Tout se fait dans l’interface' : 'Everything inside the launcher'}</h3>
            <p>${isFr ? 'Pas besoin de toucher à un terminal ni de taper des commandes : ajout de mods, réglages du serveur, mises à jour du launcher et console en direct sont intégrés dans l’app.' : 'No terminal or command line to touch: adding mods, tweaking server settings, launcher updates, and the live console are all built right into the app.'}</p>
          </div>
        </div>

        <div class="specs-panel">
          <div class="specs-head">
            <h3>${isFr ? 'Gratuit à vie — ou sur votre propre machine' : 'Free forever — or on your own machine'}</h3>
            <p>${isFr
              ? 'Le but est de <strong>ne rien payer</strong>. Si vous avez déjà un petit serveur, un <strong>Raspberry Pi</strong> ou un mini-PC chez vous, posez-y simplement le stockage : vous évitez ainsi l’installation un peu longue d’<strong>Oracle gratuit</strong>.'
              : 'The whole point is <strong>paying nothing</strong>. If you already have a small server, a <strong>Raspberry Pi</strong>, or a mini-PC at home, put the storage there directly and skip the longer free <strong>Oracle Cloud</strong> setup.'}</p>
          </div>
          <div class="specs-grid">
            <div class="spec-item">
              <span class="spec-label">${isFr ? 'Coût' : 'Cost'}</span>
              <span class="spec-val accent">${isFr ? '0 €/mois' : '€0/month'}</span>
              <p class="spec-desc">${isFr ? 'Oracle gratuit à vie, ou votre propre machine déjà dispo à la maison.' : 'Free Oracle Cloud for life, or a small machine you already own.'}</p>
            </div>
            <div class="spec-item">
              <span class="spec-label">${isFr ? 'Processeur' : 'Processor'}</span>
              <span class="spec-val">${isFr ? '1 cœur' : '1 core'}</span>
              <p class="spec-desc">${isFr ? 'Le jeu ne tourne pas dessus : sert juste à garder vos fichiers.' : 'Never runs Minecraft itself — only holds your world and mods.'}</p>
            </div>
            <div class="spec-item">
              <span class="spec-label">${isFr ? 'Mémoire RAM' : 'Memory (RAM)'}</span>
              <span class="spec-val">${isFr ? '512 Mo – 1 Go' : '512 MB – 1 GB'}</span>
              <p class="spec-desc">${isFr ? 'Réaliste pour faire tourner le système et garder des transferts fluides.' : 'Realistic headroom for the OS, Docker, and smooth file syncs.'}</p>
            </div>
            <div class="spec-item">
              <span class="spec-label">${isFr ? 'Espace disque' : 'Disk space'}</span>
              <span class="spec-val">${isFr ? '20 – 150 Go' : '20 – 150 GB'}</span>
              <p class="spec-desc">${isFr ? 'Selon vos mondes. Les anciennes sauvegardes ne doublent pas la place.' : 'Depends on your worlds. Older saves don’t double disk usage.'}</p>
            </div>
          </div>
        </div>

        <div class="opensource-banner">
          <div class="opensource-copy">
            <div class="opensource-badge">${CODE_ICON}${isFr ? '100 % open source' : '100% open source'}</div>
            <h3>${isFr ? 'Tout le projet est ouvert et transparent.' : 'Everything is open source and transparent.'}</h3>
            <p>${isFr ? 'Le launcher, l’image serveur <code>ghcr.io/kaz-sh/kore-server:latest</code> et cette documentation sont entièrement <strong>open source</strong>. L’intégralité du code a été générée par IA : les retours, corrections et contributions sont accueillis avec grand plaisir.' : 'The launcher, the server image <code>ghcr.io/kaz-sh/kore-server:latest</code>, and this documentation are completely <strong>open source</strong>. The entire codebase was generated by AI — feedback, fixes, and contributions are very welcome.'}</p>
          </div>
          <a class="btn btn-ghost" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${GITHUB_ICON}${isFr ? 'Voir le dépôt GitHub' : 'View GitHub repository'}</a>
        </div>
      </div>
    </section>

    <hr class="x-divider">

    <section class="x-section reveal" id="${demoId}">
      <div class="wrap">
        <div class="x-head">
          <span class="x-eyebrow">Interface</span>
          <h2 class="x-title">${isFr ? 'Testez le vrai launcher <span class="grad">directement ici.</span>' : 'Try the real launcher <span class="grad">right here.</span>'}</h2>
          <p class="x-sub">${isFr
            ? 'Cliquez librement dans une réplique fidèle de l’application : lancez un modpack, simulez une session hôte ou ouvrez le Panel Admin avec le compte fictif.'
            : 'Click freely inside a faithful replica of the app: pick a modpack, simulate hosting a session, or open the Admin Panel using the mock account.'}</p>
        </div>

        <div class="demo-shell">
          <div class="demo-toolbar">
            <div class="demo-toolbar-left">
              <div class="demo-dots" aria-hidden="true"><span></span><span></span><span></span></div>
              <span class="demo-badge">${isFr ? 'Démo interactive' : 'Interactive demo'}</span>
            </div>
            <div class="demo-pills" role="group" aria-label="${isFr ? 'Vues de la démo' : 'Demo views'}">
              <button type="button" class="demo-pill active" data-demo-jump="play">${isFr ? 'Jouer' : 'Play'}</button>
              <button type="button" class="demo-pill" data-demo-jump="host">${isFr ? 'Serveur hôte' : 'Host'}</button>
              <button type="button" class="demo-pill" data-demo-jump="admin">${isFr ? 'Panel Admin' : 'Admin Panel'}</button>
              <button type="button" class="demo-pill" data-demo-jump="settings">${isFr ? 'Réglages' : 'Settings'}</button>
            </div>
          </div>
          <iframe id="kore-demo-iframe" class="demo-iframe" src="${demoSrc}" title="${isFr ? 'Démo interactive KORE Launcher' : 'Interactive KORE Launcher demo'}"></iframe>
        </div>
        <p class="demo-hint">${isFr
          ? `Compte fictif : <code>Alex</code> · Mot de passe admin : <code>admin</code> · Simulation 100 % locale · <a href="${demoSrc}" target="_blank" rel="noopener noreferrer">Ouvrir en plein écran</a>`
          : `Mock account: <code>Alex</code> · Admin password: <code>admin</code> · 100% local simulation · <a href="${demoSrc}" target="_blank" rel="noopener noreferrer">Open fullscreen</a>`}</p>
      </div>
    </section>

    <hr class="x-divider">

    <section class="x-section reveal" id="${startId}">
      <div class="wrap">
        <div class="x-head">
          <span class="x-eyebrow">${isFr ? 'Comment s’organiser' : 'How it works for groups'}</span>
          <h2 class="x-title">${isFr ? 'Un seul admin suffit <span class="grad">pour tout le groupe.</span>' : 'One admin is enough <span class="grad">for everyone.</span>'}</h2>
          <p class="x-sub">${isFr
            ? 'Pas besoin d’être informaticien : une seule personne suit le guide d’installation une fois pour toutes. Tous les autres se contentent de jouer.'
            : 'No IT background required: one person follows the setup guide once and for all. Everyone else just plays.'}</p>
        </div>

        <div class="roles-grid">
          <div class="role-panel">
            <span class="role-kicker">${isFr ? 'Tous les autres joueurs' : 'All other players'}</span>
            <h3>${isFr ? 'Joueurs & hôtes' : 'Players & hosts'}</h3>
            <p>${isFr
              ? 'Rien à installer côté serveur ni aucune commande à taper. Vous importez le fichier <code>.kore</code> reçu de l’admin, vous jouez — et vous pouvez lancer la partie quand vous voulez.'
              : 'Nothing to configure on the server and zero commands to run. Import the <code>.kore</code> file your admin sends, play — and host a session whenever you like.'}</p>
            <ul class="role-links">
              <li><a href="${dlUrl}"><span>${isFr ? 'Télécharger (Launcher & Java 21)' : 'Download (Launcher & Java 21)'}</span><span aria-hidden="true">→</span></a></li>
              <li><a href="${docsBase}${isFr ? 'installation-utilisateur.html' : 'user-installation.html'}"><span>${isFr ? 'Guide d’installation joueur' : 'Player Installation Guide'}</span><span aria-hidden="true">→</span></a></li>
              <li><a href="${docsBase}troubleshooting.html"><span>${isFr ? 'Dépannage rapide' : 'Quick Troubleshooting'}</span><span aria-hidden="true">→</span></a></li>
            </ul>
          </div>
          <div class="role-panel role-admin">
            <span class="role-kicker">${isFr ? '1 personne dans le groupe (sans expérience requise)' : '1 person in the group (no experience required)'}</span>
            <h3>${isFr ? 'L’administrateur' : 'The administrator'}</h3>
            <p>${isFr
              ? 'Son rôle est très simple et guidé clic par clic : installer une seule fois le stockage (gratuit sur Oracle ou sur un serveur déjà chez vous), partager le fichier <code>.kore</code>, ajouter les mods et restaurer une sauvegarde si besoin.'
              : 'Their job is simple and click-by-click: set up the storage once (free on Oracle or on a server you already own), share the <code>.kore</code> file, add mods, and restore a save if needed.'}</p>
            <ul class="role-links">
              <li><a href="${docsBase}${isFr ? 'installation-administrateur.html' : 'admin-installation.html'}"><span>${isFr ? 'Guide admin' : 'Admin Guide'}</span><span aria-hidden="true">→</span></a></li>
              <li><a href="${docsBase}${isFr ? 'panel-administrateur.html' : 'admin-panel.html'}"><span>${isFr ? 'Découvrir le Panel Administrateur' : 'Explore the Admin Panel'}</span><span aria-hidden="true">→</span></a></li>
              <li><a href="${docsBase}${isFr ? 'arborescence-stockage.html' : 'storage-structure.html'}"><span>${isFr ? 'Organisation du stockage' : 'How storage is organized'}</span><span aria-hidden="true">→</span></a></li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  </main>
  ${renderFooter(lang, outFile, altOut)}`;

  return renderShell({
    lang,
    title: isFr ? 'KORE Launcher — Votre monde Minecraft, gratuit et sans hôte fixe.' : 'KORE Launcher — Your Minecraft world, free and anyone can host.',
    description: isFr
      ? "Jouez à Minecraft moddé entre amis sans jamais payer de serveur : contrairement à Essential, n'importe qui peut lancer la partie à tour de rôle grâce à un petit stockage gratuit (Oracle ou votre propre serveur)."
      : 'Play modded Minecraft with friends without ever paying for a server: unlike Essential, anyone can host in turns using tiny free storage (Oracle Always Free or your own server).',
    outFile,
    altOut,
    activeNav: 'home',
    showMenuBtn: false,
    isDocs: false,
    bodyContent,
    is404: false
  });
}

/* ==================== 404 PAGE ==================== */

function render404() {
  const bodyContent = `
  <main class="notfound">
    <div class="notfound-code">ERREUR 404</div>
    <h1>Page introuvable / Page not found</h1>
    <p>Cette page n’existe pas ou a été déplacée. Revenez à l’accueil ou utilisez la recherche (Ctrl+K).</p>
    <div class="notfound-actions">
      <a class="btn btn-primary" href="/index.html">Accueil (FR)</a>
      <a class="btn btn-ghost" href="/en/index.html">Home (EN)</a>
      <a class="btn btn-ghost" href="/download.html">Télécharger</a>
      <a class="btn btn-ghost" href="/docs/index.html">Wiki</a>
    </div>
  </main>`;

  return renderShell({
    lang: 'fr',
    title: '404 — KORE Launcher',
    description: 'Page introuvable.',
    outFile: '404.html',
    altOut: 'en/index.html',
    activeNav: '',
    showMenuBtn: false,
    isDocs: true,
    bodyContent,
    is404: true
  });
}

/* ==================== MAIN BUILD ==================== */

function writeFile(relPath, content) {
  const full = path.join(ROOT, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

function build() {
  const searchIndex = [
    {
      lang: 'fr',
      isPage: true,
      title: 'Télécharger',
      section: 'Launcher & Java 21 Oracle',
      category: 'Démarrer',
      url: 'download.html',
      snippet: 'Télécharger KORE Launcher (.exe) pour Windows 10/11 sur GitHub Releases et Java 21 sur Oracle. 100 % gratuit et open source.'
    },
    {
      lang: 'en',
      isPage: true,
      title: 'Download',
      section: 'Launcher & Oracle Java 21',
      category: 'Getting started',
      url: 'en/download.html',
      snippet: 'Download KORE Launcher (.exe) for Windows 10/11 on GitHub Releases and Oracle Java 21. 100% free and open source.'
    }
  ];

  for (const page of DOC_PAGES) {
    const raw = fs.readFileSync(path.join(ROOT, page.src), 'utf8');
    const parsed = parseMarkdown(raw, page);
    writeFile(page.out, renderDocPage(page, parsed));

    const groupObj = GROUPS[page.lang].find((g) => g.id === page.group);
    const category = groupObj ? groupObj.title : '';

    searchIndex.push({
      lang: page.lang,
      isPage: true,
      title: page.navTitle,
      section: '',
      category,
      url: page.out,
      snippet: page.description
    });

    for (const sec of parsed.sections) {
      if (!sec.id || !sec.title) continue;
      searchIndex.push({
        lang: page.lang,
        isPage: false,
        title: page.navTitle,
        section: sec.title,
        category,
        url: `${page.out}#${sec.id}`,
        snippet: sec.textParts.join(' ').slice(0, 220) || page.description
      });
    }
  }

  writeFile('index.html', renderLanding('fr'));
  writeFile('en/index.html', renderLanding('en'));
  writeFile('download.html', renderDownload('fr'));
  writeFile('en/download.html', renderDownload('en'));
  writeFile('404.html', render404());
  writeFile('assets/search-index.js', `window.KORE_SEARCH_INDEX = ${JSON.stringify(searchIndex)};\n`);

  console.log(`Built ${DOC_PAGES.length + 5} HTML pages and ${searchIndex.length} search entries.`);
}

build();
