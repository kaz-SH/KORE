#!/usr/bin/env node
/**
 * KORE Launcher — Zero-dependency static site generator for GitHub Pages.
 * Minimalist obsidian design inspired by h1ve.online with logo/hero/pipeline animations,
 * live interactive launcher demo, and automatic latest .exe release download resolver.
 * Reads Markdown sources from ./content/ and emits HTML into ./, ./docs/, ./en/, ./en/docs/,
 * plus ./assets/search-index.js.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REPO_URL = 'https://github.com/kaz-SH/KORE_launcher';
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
    description: 'Sommaire complet de la documentation KORE Launcher (installation, hébergement Oracle Cloud, panel admin, dépannage).'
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
    navTitle: 'Oracle Cloud + Docker',
    pageTitle: 'Installation Administrateur — KORE Launcher',
    description: 'Déployer gratuitement (0 €/mois) le serveur de stockage KORE sur Oracle Cloud Always Free avec Docker.'
  },
  {
    lang: 'fr',
    group: 'admin',
    src: 'content/panel-administrateur.md',
    out: 'docs/panel-administrateur.html',
    altOut: 'en/docs/admin-panel.html',
    navTitle: 'Panel Administrateur',
    pageTitle: 'Panel Administrateur — KORE Launcher',
    description: 'Gérer mods, sauvegardes, server.properties, modpacks, sécurité (.kore), mises à jour, console et stockage VM.'
  },
  {
    lang: 'fr',
    group: 'admin',
    src: 'content/arborescence-stockage.md',
    out: 'docs/arborescence-stockage.html',
    altOut: 'en/docs/storage-structure.html',
    navTitle: 'Arborescence /serveur',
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
    description: 'Complete KORE Launcher documentation overview (setup, Oracle Cloud hosting, admin panel, troubleshooting).'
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
    navTitle: 'Oracle Cloud + Docker',
    pageTitle: 'Administrator Installation Guide — KORE Launcher',
    description: 'Deploy a free (€0/month) KORE storage server on Oracle Cloud Always Free with Docker.'
  },
  {
    lang: 'en',
    group: 'admin',
    src: 'content/en/admin-panel.md',
    out: 'en/docs/admin-panel.html',
    altOut: 'docs/panel-administrateur.html',
    navTitle: 'Admin Panel',
    pageTitle: 'Admin Panel — KORE Launcher',
    description: 'Manage mods, saves, server.properties, modpacks, security (.kore), updates, live console, and VM disk space.'
  },
  {
    lang: 'en',
    group: 'admin',
    src: 'content/en/storage-structure.md',
    out: 'en/docs/storage-structure.html',
    altOut: 'docs/arborescence-stockage.html',
    navTitle: 'Storage Structure',
    pageTitle: 'Storage Structure — KORE Launcher',
    description: 'Exact /serveur remote directory layout, file roles, SFTP hardlinks, and Docker volumes.'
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
    admin: 'Oracle + Docker',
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
    admin: 'Oracle + Docker',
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
  s = s.replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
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
          <p class="footer-sig">${isFr ? 'Votre monde, sans hôte fixe.' : 'Your world, anyone can host.'}</p>
          <div class="footer-tag">Host Anywhere · Raspberry Pi / VPS / Oracle · Open source</div>
          <p class="footer-desc">${isFr ? 'Un launcher Minecraft moddé pensé pour jouer entre amis, sans location de serveur 24/7 ni hôte obligé de rester en ligne.' : 'A modded Minecraft launcher built for playing with friends without renting a 24/7 server or keeping one host locked online.'}</p>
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
              <li><a href="${docsBase}${isFr ? 'installation-administrateur.html' : 'admin-installation.html'}">Oracle Cloud + Docker</a></li>
              <li><a href="${docsBase}${isFr ? 'panel-administrateur.html' : 'admin-panel.html'}">${isFr ? 'Panel Administrateur' : 'Admin Panel'}</a></li>
              <li><a href="${docsBase}${isFr ? 'arborescence-stockage.html' : 'storage-structure.html'}">${isFr ? 'Arborescence /serveur' : 'Storage Structure'}</a></li>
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
          <span>${CHECK_ICON}${isFr ? '0 €/mois Oracle Always Free' : '€0/month Oracle Always Free'}</span>
          <span>${CHECK_ICON}${isFr ? 'SFTP 100 % en mémoire' : '100% in-memory SFTP'}</span>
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
          <span class="mono-pill accent">${isFr ? '100 % open source' : '100% open source'}</span>
        </div>
        <h1>${isFr ? 'Télécharger' : 'Download'} <span class="grad">KORE Launcher.</span></h1>
        <p>${isFr ? 'Installez Java 21 LTS puis lancez le téléchargement direct du dernier fichier <code>.exe</code> officiel — mis à jour automatiquement à chaque nouvelle release GitHub.' : 'Install Java 21 LTS, then start a direct download of the latest official <code>.exe</code> — automatically updated on every new GitHub Release.'}</p>
      </section>

      <section class="download-grid">
        <div class="download-card featured">
          <div class="download-card-head">
            <span class="download-card-icon">${DOWNLOAD_ICON}</span>
            <span class="mono-pill indigo">${isFr ? 'Recommandé' : 'Recommended'}</span>
          </div>
          <h2>KORE Launcher</h2>
          <p>${isFr ? 'Installateur Windows officiel (<code>KORE-Setup-X.X.X.exe</code>) résolu automatiquement depuis la dernière release GitHub pour un téléchargement direct, sans stocker de gros binaire dans le dépôt du site.' : 'Official Windows installer (<code>KORE-Setup-X.X.X.exe</code>) resolved automatically from the latest GitHub Release for instant direct download without bloating the website repo with large binaries.'}</p>
          <ul>
            <li>${isFr ? '<strong>Compatible Windows 10 et 11</strong> (64 bits).' : '<strong>Supports Windows 10 and 11</strong> (64-bit).'}</li>
            <li>${isFr ? '<strong>Toujours à jour</strong> : le lien pointe vers le dernier <code>.exe</code> publié dès qu’une release sort.' : '<strong>Always up to date</strong>: automatically points to the latest published <code>.exe</code>.'}</li>
            <li>${isFr ? '<strong>Sécurisé par défaut</strong> : coffre Windows DPAPI et connexion SSH par clé Ed25519.' : '<strong>Secure by default</strong>: Windows DPAPI vault and Ed25519 SSH-key authentication.'}</li>
          </ul>
          <div class="download-card-actions">
            <a class="btn btn-primary" data-latest-release-dl href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">${DOWNLOAD_ICON}${isFr ? 'Télécharger le launcher (.exe)' : 'Download launcher (.exe)'}</a>
            <a class="btn btn-ghost" href="${docsBase}${isFr ? 'installation-utilisateur.html' : 'user-installation.html'}">${isFr ? 'Guide joueur' : 'Player Guide'}</a>
          </div>
          <p class="dl-meta" id="latest-dl-meta" hidden></p>
        </div>

        <div class="download-card oracle">
          <div class="download-card-head">
            <span class="download-card-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8Z"/><line x1="6" y1="1" x2="6" y2="4"/><line x1="10" y1="1" x2="10" y2="4"/><line x1="14" y1="1" x2="14" y2="4"/></svg></span>
            <span class="mono-pill">${isFr ? 'Prérequis LTS' : 'LTS Requirement'}</span>
          </div>
          <h2>Java 21 LTS (Oracle)</h2>
          <p>${isFr ? 'Indispensable pour lancer Minecraft et héberger un serveur local. Téléchargez le JDK 21 officiel chez Oracle.' : 'Required to launch Minecraft and host a local server. Download the official JDK 21 directly from Oracle.'}</p>
          <ul>
            <li>${isFr ? '<strong>Minecraft 1.20.5 / 1.21+</strong> et la majorité des serveurs moddés récents (Forge / NeoForge).' : '<strong>Minecraft 1.20.5 / 1.21+</strong> and most modern modded servers (Forge / NeoForge).'}</li>
            <li>${isFr ? '<strong>Détection automatique</strong> par KORE Launcher dans <code>C:\\Program Files\\Java</code> ou <code>JAVA_HOME</code>.' : '<strong>Auto-detected</strong> by KORE Launcher inside <code>C:\\Program Files\\Java</code> or <code>JAVA_HOME</code>.'}</li>
            <li>${isFr ? 'Anciens modpacks <strong>1.18 – 1.20.4</strong> : Java 17 LTS si demandé par votre admin.' : 'Older <strong>1.18 – 1.20.4</strong> modpacks: install Java 17 LTS if requested by your admin.'}</li>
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
          <p>${isFr ? `Lancez l’installateur Windows x64 téléchargé sur la <a href="${JAVA21_URL}" target="_blank" rel="noopener noreferrer">page officielle Oracle Java 21</a>.` : `Run the Windows x64 installer downloaded from the <a href="${JAVA21_URL}" target="_blank" rel="noopener noreferrer">official Oracle Java 21 page</a>.`}</p>
        </div>
        <div class="step-mini">
          <div class="step-mini-num">${isFr ? 'ÉTAPE 02' : 'STEP 02'}</div>
          <h3>${isFr ? 'Installer KORE Launcher' : 'Install KORE Launcher'}</h3>
          <p>${isFr ? `Exécutez le fichier <code>KORE-Setup-X.X.X.exe</code> téléchargé ci-dessus (ou fourni par votre administrateur) — le lien se met à jour tout seul via <a href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">GitHub Releases</a>.` : `Run <code>KORE-Setup-X.X.X.exe</code> downloaded above (or provided by your admin) — the link updates automatically from <a href="${RELEASES_URL}" target="_blank" rel="noopener noreferrer">GitHub Releases</a>.`}</p>
        </div>
        <div class="step-mini">
          <div class="step-mini-num">${isFr ? 'ÉTAPE 03' : 'STEP 03'}</div>
          <h3>${isFr ? 'Importer votre .kore' : 'Import your .kore'}</h3>
          <p>${isFr ? 'Au premier lancement, chargez le fichier <code>kore-config.kore</code> reçu de votre admin puis connectez votre compte Microsoft.' : 'On first launch, load the <code>kore-config.kore</code> file from your admin and sign in with your Microsoft account.'}</p>
        </div>
      </section>

      <section class="opensource-banner">
        <div class="opensource-copy">
          <div class="opensource-badge">${CODE_ICON}${isFr ? '100 % open source' : '100% open source'}</div>
          <h3>${isFr ? 'Code source public, gratuit et transparent.' : 'Public, free, and transparent source code.'}</h3>
          <p>${isFr ? 'Tout l’écosystème KORE — launcher Electron, conteneur Docker <code>ghcr.io/kaz-sh/kore-server:latest</code> et wiki — est intégralement <strong>open source</strong>. Le code a été généré par IA : vous pouvez l’auditer, signaler un bug ou proposer une amélioration directement sur GitHub.' : 'The entire KORE ecosystem — Electron launcher, <code>ghcr.io/kaz-sh/kore-server:latest</code> Docker image, and documentation — is completely <strong>open source</strong>. The codebase was generated by AI: inspect it, report bugs, or contribute directly on GitHub.'}</p>
        </div>
        <a class="btn btn-ghost" href="${REPO_URL}" target="_blank" rel="noopener noreferrer">${GITHUB_ICON}github.com/kaz-SH/KORE_launcher</a>
      </section>
    </div>
  </main>
  ${renderFooter(lang, outFile, altOut)}`;

  return renderShell({
    lang,
    title: isFr ? 'Télécharger — KORE Launcher' : 'Download — KORE Launcher',
    description: isFr
      ? 'Téléchargez directement le dernier installateur .exe de KORE Launcher pour Windows 10/11 et Java 21 LTS (Oracle). 100 % gratuit et open source.'
      : 'Directly download the latest official KORE Launcher .exe installer for Windows 10/11 and Oracle Java 21 LTS. 100% free and open source.',
    outFile,
    altOut,
    activeNav: 'download',
    showMenuBtn: false,
    isDocs: true,
    bodyContent,
    is404: false
  });
}

/* ==================== LANDING PAGE RENDERER ==================== */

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
      <div class="wrap">
        <div class="hero-x-grid">
          <div class="hero-x-copy">
            <div class="pill-row">
              <span class="mono-pill indigo">Host Anywhere</span>
              <span class="mono-pill">Raspberry Pi · VPS · Oracle</span>
              <span class="mono-pill accent">${isFr ? '100 % open source' : '100% open source'}</span>
            </div>
            <h1 class="hx-title">${isFr ? 'Votre monde,<span class="grad">sans hôte fixe.</span>' : 'Your world,<span class="grad">anyone can host.</span>'}</h1>
            <p class="hx-lead">${isFr
              ? 'Contrairement à des mods comme <strong>Essential</strong> où le créateur du monde doit toujours rester connecté, ici <strong>n’importe quel ami peut lancer la partie à tour de rôle</strong>. Le monde et les mods se synchronisent automatiquement sur un minuscule stockage partagé.'
              : 'Unlike mods such as <strong>Essential</strong> where the world owner must always stay online, here <strong>any friend can launch and host the session in turns</strong>. Your world and mods sync automatically over tiny shared storage.'}</p>
            <div class="hx-actions">
              <a class="btn btn-primary btn-lg" href="#architecture">${isFr ? 'Comment ça marche' : 'How it works'}</a>
              <a class="btn btn-ghost btn-lg" href="#${demoId}">${isFr ? 'Tester la démo' : 'Try live demo'}</a>
            </div>
            <div class="hx-meta">
              <span>${CHECK_ICON}${isFr ? 'Aucun hôte bloqué' : 'No locked host'}</span>
              <span>${CHECK_ICON}${isFr ? '~10 Mo RAM côté stockage' : '~10 MB RAM on storage'}</span>
              <span>${CHECK_ICON}${isFr ? 'Zéro serveur 24/7 à louer' : 'Zero 24/7 server rental'}</span>
            </div>
          </div>

          <div class="hero-emblem" aria-hidden="true">
            <svg class="hero-emblem-svg" viewBox="0 0 400 400" fill="none">
              <defs>
                <linearGradient id="kore-ring-grad" x1="0" y1="0" x2="400" y2="400" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stop-color="#818cf8" stop-opacity="0.55"/>
                  <stop offset="50%" stop-color="#38bdf8" stop-opacity="0.18"/>
                  <stop offset="100%" stop-color="#818cf8" stop-opacity="0.45"/>
                </linearGradient>
              </defs>
              <g class="emblem-orbit">
                <circle cx="200" cy="200" r="176" stroke="url(#kore-ring-grad)" stroke-width="1" stroke-dasharray="6 10"/>
                <circle class="emblem-node" cx="200" cy="24" r="3.5" fill="#818cf8"/>
                <circle class="emblem-node d3" cx="352" cy="288" r="3" fill="#38bdf8"/>
                <circle class="emblem-node d5" cx="48" cy="288" r="3" fill="#818cf8"/>
              </g>
              <g class="emblem-orbit-rev">
                <circle cx="200" cy="200" r="134" stroke="rgba(255,255,255,0.08)" stroke-width="1" stroke-dasharray="2 8"/>
                <circle class="emblem-node d2" cx="334" cy="200" r="2.8" fill="#c7d2fe"/>
                <circle class="emblem-node d4" cx="66" cy="200" r="2.8" fill="#38bdf8"/>
              </g>
              <polygon points="200,74 309,137 309,263 200,326 91,263 91,137" stroke="rgba(255,255,255,0.09)" stroke-width="1"/>
              <line x1="200" y1="74" x2="200" y2="124" stroke="rgba(129,140,248,0.28)" stroke-width="1"/>
              <line x1="309" y1="137" x2="274" y2="158" stroke="rgba(56,189,248,0.25)" stroke-width="1"/>
              <line x1="309" y1="263" x2="274" y2="242" stroke="rgba(129,140,248,0.25)" stroke-width="1"/>
              <line x1="200" y1="326" x2="200" y2="276" stroke="rgba(56,189,248,0.25)" stroke-width="1"/>
              <line x1="91" y1="263" x2="126" y2="242" stroke="rgba(129,140,248,0.25)" stroke-width="1"/>
              <line x1="91" y1="137" x2="126" y2="158" stroke="rgba(56,189,248,0.25)" stroke-width="1"/>
            </svg>
            <div class="hero-k-center"><span class="hero-k-glyph">K</span><span class="hero-k-beam"></span></div>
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
          <span class="x-eyebrow">Architecture</span>
          <h2 class="x-title">${isFr ? 'La synchro, <span class="grad">sans friction.</span>' : 'Sync, <span class="grad">without friction.</span>'}</h2>
          <p class="x-sub">${isFr ? 'Seul le premier transfert est long. Les suivants n’envoient que les fichiers modifiés grâce aux empreintes locales et aux liens physiques SFTP.' : 'Only the very first transfer takes a while. Subsequent syncs send changed files only thanks to local checksums and SFTP hardlinks.'}</p>
        </div>

        <div class="pipeline-panel">
          <div class="pipeline-head">
            <h3>${isFr ? 'Flux Host Anywhere' : 'Host Anywhere flow'}</h3>
            <p>${isFr ? 'Aucun port à ouvrir sur votre box et aucune donnée dupliquée entre vos sauvegardes versionnées.' : 'Zero router ports to forward and zero duplicated data across versioned saves.'}</p>
          </div>
          <div class="pipeline-track">
            <div class="pipeline-rail" aria-hidden="true"><span class="pipeline-packet"></span></div>
            <div class="pipeline-step">
              <div class="pipeline-node"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg></div>
              <h4>${isFr ? 'N’importe quel PC' : 'Any PC'}</h4>
              <p>${isFr ? 'L’ami disponible héberge le jeu avec son CPU et sa RAM.' : 'Whoever is free hosts the game with their own CPU and RAM.'}</p>
            </div>
            <div class="pipeline-step">
              <div class="pipeline-node"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/></svg></div>
              <h4>${isFr ? 'Tunnel auto' : 'Auto tunnel'}</h4>
              <p>${isFr ? 'Hyperswarm P2P direct ou relais Reverse SSH de secours.' : 'Direct Hyperswarm P2P or Reverse SSH relay fallback.'}</p>
            </div>
            <div class="pipeline-step">
              <div class="pipeline-node"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg></div>
              <h4>${isFr ? 'Sync différentielle' : 'Differential sync'}</h4>
              <p>${isFr ? 'Cache MD5 local et liens physiques SFTP <code>hardlink</code>.' : 'Local MD5 cache and SFTP <code>hardlink</code> reuse.'}</p>
            </div>
            <div class="pipeline-step">
              <div class="pipeline-node"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg></div>
              <h4>${isFr ? 'Mini stockage' : 'Tiny storage'}</h4>
              <p>${isFr ? 'Raspberry Pi, petit VPS ou VM Oracle gratuite (~10 Mo RAM).' : 'Raspberry Pi, cheap VPS, or free Oracle VM (~10 MB RAM).'}</p>
            </div>
          </div>
        </div>

        <div class="mini-grid-3">
          <div class="mini-card">
            <span class="mini-card-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></span>
            <h3>${isFr ? 'Une clé .kore, zéro mot de passe' : 'One .kore key, zero passwords'}</h3>
            <p>${isFr ? 'Authentification <strong>Ed25519</strong> dans un fichier scellé AES-256-GCM, coffre local <strong>Windows DPAPI</strong> et moteur SFTP 100 % en mémoire.' : '<strong>Ed25519</strong> SSH key inside an AES-256-GCM sealed file, local <strong>Windows DPAPI</strong> vault, and 100% in-memory SFTP engine.'}</p>
          </div>
          <div class="mini-card">
            <span class="mini-card-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="9"/></svg></span>
            <h3>${isFr ? 'Sauvegardes versionnées' : 'Versioned saves'}</h3>
            <p>${isFr ? 'Rollback en un clic depuis le panel et verrou anti-conflit <code>start.txt</code> déblocable sans ligne de commande.' : 'One-click rollback from the Admin Panel and anti-conflict <code>start.txt</code> lock unlockable without a command line.'}</p>
          </div>
          <div class="mini-card">
            <span class="mini-card-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg></span>
            <h3>${isFr ? 'Zéro WinSCP, zéro terminal' : 'Zero WinSCP, zero terminal'}</h3>
            <p>${isFr ? 'Mods, <code>server.properties</code>, mises à jour du launcher, espace disque et console temps réel intégrés.' : 'Mods, <code>server.properties</code>, launcher updates, disk space, and live console built right in.'}</p>
          </div>
        </div>

        <div class="specs-panel">
          <div class="specs-head">
            <h3>${isFr ? 'Une machine minuscule suffit' : 'A tiny machine is all you need'}</h3>
            <p>${isFr
              ? 'Le stockage ne fait tourner aucun calcul Minecraft : un vieux <strong>Raspberry Pi</strong> ou un <strong>VPS premier prix</strong> héberge le conteneur Docker sans effort.'
              : 'The storage host never runs Minecraft itself: an old <strong>Raspberry Pi</strong> or an entry-level <strong>VPS</strong> runs the Docker container effortlessly.'}</p>
          </div>
          <div class="specs-grid">
            <div class="spec-item">
              <span class="spec-label">${isFr ? 'Processeur' : 'Processor'}</span>
              <span class="spec-val">1 vCPU</span>
              <p class="spec-desc">${isFr ? 'ARM64 ou x86_64. Sert uniquement au SFTP et au relais SSH.' : 'ARM64 or x86_64. Handles SFTP sync and the SSH relay only.'}</p>
            </div>
            <div class="spec-item">
              <span class="spec-label">${isFr ? 'Mémoire RAM' : 'Memory (RAM)'}</span>
              <span class="spec-val accent">${isFr ? '~10 Mo' : '~10 MB'}</span>
              <p class="spec-desc">${isFr ? 'Conso du conteneur (256–512 Mo sur la machine suffisent largement).' : 'Container footprint (256–512 MB system RAM is plenty).'}</p>
            </div>
            <div class="spec-item">
              <span class="spec-label">${isFr ? 'Stockage' : 'Storage'}</span>
              <span class="spec-val">${isFr ? '10 – 150 Go' : '10 – 150 GB'}</span>
              <p class="spec-desc">${isFr ? 'Selon vos mondes. Aucun doublon grâce aux hardlinks SFTP.' : 'Depends on your worlds. Zero duplication thanks to SFTP hardlinks.'}</p>
            </div>
            <div class="spec-item">
              <span class="spec-label">Compatible</span>
              <span class="spec-val">Pi · VPS · Oracle</span>
              <p class="spec-desc">${isFr ? 'Raspberry Pi, vieux mini-PC, petit VPS ou Oracle Always Free (0 €).' : 'Raspberry Pi, spare mini-PC, cheap VPS, or Oracle Always Free (€0).'}</p>
            </div>
          </div>
        </div>

        <div class="opensource-banner">
          <div class="opensource-copy">
            <div class="opensource-badge">${CODE_ICON}${isFr ? '100 % open source' : '100% open source'}</div>
            <h3>${isFr ? 'Tout le projet est ouvert et auditable.' : 'Everything is open source and auditable.'}</h3>
            <p>${isFr ? 'Le launcher Electron, l’image Docker <code>ghcr.io/kaz-sh/kore-server:latest</code> et cette documentation sont entièrement <strong>open source</strong>. L’intégralité du code a été générée par IA : les retours, corrections et contributions sont accueillis avec grand plaisir.' : 'The Electron launcher, the <code>ghcr.io/kaz-sh/kore-server:latest</code> Docker image, and this documentation are completely <strong>open source</strong>. The entire codebase was generated by AI — feedback, fixes, and contributions are very welcome.'}</p>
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
          <h2 class="x-title">${isFr ? 'Testez le launcher <span class="grad">directement ici.</span>' : 'Try the launcher <span class="grad">right here.</span>'}</h2>
          <p class="x-sub">${isFr
            ? 'Naviguez dans une vraie réplique interactive de l’interface Electron : choisissez un modpack, simulez l’hébergement ou ouvrez le Panel Admin avec un compte fictif.'
            : 'Explore a real interactive replica of the Electron interface: pick a modpack, simulate hosting a session, or unlock the Admin Panel with a mock account.'}</p>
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
            ? 'Pas besoin d’être développeur ou expert Linux : une seule personne suit le guide d’installation une fois pour toutes. Tous les autres se contentent de jouer.'
            : 'You don’t need to be a developer or Linux expert: one person follows the setup guide once and for all. Everyone else just plays.'}</p>
        </div>

        <div class="roles-grid">
          <div class="role-panel">
            <span class="role-kicker">${isFr ? 'Tous les autres joueurs' : 'All other players'}</span>
            <h3>${isFr ? 'Joueurs & hôtes' : 'Players & hosts'}</h3>
            <p>${isFr
              ? 'Rien à installer côté serveur ni aucune commande à taper. Vous importez le fichier <code>.kore</code> reçu de l’admin, vous jouez — et vous pouvez héberger la session quand vous voulez.'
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
              ? 'Son rôle est très simple et guidé clic par clic : installer une seule fois le stockage, partager le fichier <code>.kore</code> aux amis, ajouter les mods depuis le launcher et débloquer une session ou restaurer une sauvegarde en un clic si besoin.'
              : 'Their job is simple and click-by-click: set up the storage once, share the <code>.kore</code> file with friends, add mods inside the launcher, and unlock a session or roll back a save in one click if needed.'}</p>
            <ul class="role-links">
              <li><a href="${docsBase}${isFr ? 'installation-administrateur.html' : 'admin-installation.html'}"><span>${isFr ? 'Guide d’installation admin' : 'Admin Installation Guide'}</span><span aria-hidden="true">→</span></a></li>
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
    title: isFr ? 'KORE Launcher — Votre monde, sans hôte fixe.' : 'KORE Launcher — Your world, anyone can host.',
    description: isFr
      ? "Launcher Minecraft moddé open source Host Anywhere : contrairement à Essential, n'importe quel ami peut héberger à tour de rôle grâce à un minuscule stockage partagé (Raspberry Pi, petit VPS ou Oracle Always Free 0 €)."
      : 'Open-source Host Anywhere modded Minecraft launcher: unlike Essential, any friend can take turns hosting thanks to a tiny shared storage container (Raspberry Pi, cheap VPS, or free Oracle Always Free).',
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
      snippet: 'Télécharger directement KORE Launcher (.exe) pour Windows 10/11 et Java 21 LTS sur Oracle. 100 % open source sur GitHub.'
    },
    {
      lang: 'en',
      isPage: true,
      title: 'Download',
      section: 'Launcher & Oracle Java 21',
      category: 'Getting started',
      url: 'en/download.html',
      snippet: 'Directly download KORE Launcher (.exe) for Windows 10/11 and Oracle Java 21 LTS. 100% open source on GitHub.'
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
