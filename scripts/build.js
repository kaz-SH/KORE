#!/usr/bin/env node
/**
 * KORE Launcher — Zero-dependency static site generator for GitHub Pages.
 * Reads Markdown sources from ./content/ and emits HTML into ./, ./docs/, ./en/, ./en/docs/,
 * plus ./assets/search-index.js.
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const REPO_URL = 'https://github.com/kaz-SH/KORE_launcher';
const COMPOSE_URL = `${REPO_URL}/blob/main/docker/docker-compose.yml`;
const GOOGLE_FONTS =
  'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@900&display=swap';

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
    admin: 'Installation admin',
    trouble: 'Dépannage',
    search: 'Rechercher',
    searchPlaceholder: 'Rechercher dans la documentation…',
    navHint: 'Entrée pour ouvrir · Échap pour fermer',
    onThisPage: 'Sur cette page',
    prev: 'Précédent',
    next: 'Suivant',
    copy: 'Copier',
    close: 'Fermer',
    openMenu: 'Ouvrir la navigation',
    githubTitle: 'Dépôt GitHub KORE Launcher',
    codeLabel: 'code'
  },
  en: {
    home: 'Home',
    docs: 'Documentation',
    player: 'Player Guide',
    admin: 'Admin Setup',
    trouble: 'Troubleshooting',
    search: 'Search',
    searchPlaceholder: 'Search documentation…',
    navHint: 'Enter to open · Esc to close',
    onThisPage: 'On this page',
    prev: 'Previous',
    next: 'Next',
    copy: 'Copy',
    close: 'Close',
    openMenu: 'Open navigation',
    githubTitle: 'KORE Launcher GitHub repository',
    codeLabel: 'code'
  }
};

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

  // Links pointing to repository README.md / README.en.md
  if (filePart.endsWith('README.en.md')) {
    const rel = path.posix.relative(path.posix.dirname(page.out), 'en/index.html');
    return { href: rel + normalizedHash, external: false };
  }
  if (filePart.endsWith('README.md') && !resolvedSrc.startsWith('content/')) {
    const target = page.lang === 'en' ? 'en/index.html' : 'index.html';
    const rel = path.posix.relative(path.posix.dirname(page.out), target);
    return { href: rel + normalizedHash, external: false };
  }

  return { href: href, external: false };
}

function resolveImageSrc(page, rawSrc) {
  const src = rawSrc.trim();
  if (/^https?:\/\//i.test(src)) return src;
  // Map ./images/... or ../images/... -> assets/images/...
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

function renderInline(text, page) {
  const placeholders = [];
  const stash = (html) => {
    const key = `\u0000${placeholders.length}\u0000`;
    placeholders.push(html);
    return key;
  };

  let s = String(text);

  // 1. Inline code spans
  s = s.replace(/`([^`]+)`/g, (_, code) => stash(`<code>${escapeHtml(code)}</code>`));

  // 2. Images (convert shields.io badges to native pills)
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

  // 3. Links (allow inline code placeholders inside link text)
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, rawHref) => {
    const { href, external } = resolveDocLink(page, rawHref);
    const renderedLabel = renderInlineFormattingOnly(label);
    const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : '';
    return stash(`<a href="${escapeHtml(href)}"${attrs}>${renderedLabel}</a>`);
  });

  // 4. Escape remaining HTML & apply bold/italic
  s = renderInlineFormattingOnly(s);

  // 5. Restore placeholders
  return s.replace(/\u0000(\d+)\u0000/g, (_, idx) => placeholders[Number(idx)]);
}

function renderInlineFormattingOnly(str) {
  let s = escapeHtml(str);
  // Bold + italic
  s = s.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  // Bold
  s = s.replace(/\*\*([^*]+(?:\*(?!\*)[^*]*)*)\*\*/g, '<strong>$1</strong>');
  // Italic (single asterisk or underscore word boundary)
  s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
  return s;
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

  // Preprocess: strip wiki-only header switcher & footer back-links
  const cleanedLines = allLines.filter((line) => {
    const t = line.trim();
    if (/^←\s*(Retour|Back to)\b/i.test(t)) return false;
    if ((page.src === 'content/README.md' || page.src === 'content/en/README.md') && /🇫🇷/.test(t) && /🇬🇧/.test(t)) {
      return false;
    }
    return true;
  });

  // Drop trailing standalone horizontal rule left behind after stripping footer link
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

      if (!trimmed) {
        i += 1;
        continue;
      }

      // Horizontal rule
      if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(trimmed)) {
        out.push('<hr>');
        i += 1;
        continue;
      }

      // Fenced code block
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

      // Heading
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

      // Blockquote / callout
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

      // GFM Table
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
          rows
            .map((r) => `<tr>${headers.map((_, ci) => `<td>${renderInline(r[ci] || '', page)}</td>`).join('')}</tr>`)
            .join('') +
          '</tbody>';
        const tblHtml = `<div class="table-wrap"><table>${thead}${tbody}</table></div>`;
        out.push(tblHtml);
        if (!inListItem) recordSearchText(tblHtml);
        continue;
      }

      // Lists (ordered / unordered) with full continuation support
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
              if (inFence) {
                itemLines.push('');
                i += 1;
                continue;
              }
              // Peek ahead to next non-blank line
              let p = i + 1;
              while (p < lines.length && !lines[p].trim()) p += 1;
              if (p >= lines.length) break;
              const peekLine = lines[p];
              const peekIndent = countLeadingSpaces(peekLine);
              // If next non-blank line is a sibling item at the same indent, advance to it so the list continues
              if (peekIndent === baseIndent) {
                const siblingMatch = peekLine.match(itemRe);
                if (siblingMatch) {
                  i = p;
                  break;
                }
              }
              // Stop if next non-blank line is a lower-indented or non-sibling block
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

          // Dedent continuation lines relative to minimum non-blank indent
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

      // Standalone image (non-badge)
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
      if (imgMatch && !imgMatch[2].includes('img.shields.io/badge/')) {
        out.push(renderFigure(imgMatch[1], imgMatch[2], page));
        i += 1;
        continue;
      }

      // Paragraph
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

/* ==================== SVG ICONS ==================== */

const SEARCH_ICON =
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
const GITHUB_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.7 1.25 3.36.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.16 1.18a10.9 10.9 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.54-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>';
const MENU_ICON =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>';
const CLOSE_ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
const COPY_ICON =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';

/* ==================== SHARED CHROME ==================== */

function renderShell({ lang, title, description, outFile, altOut, activeNav, showMenuBtn, bodyContent, is404 }) {
  const t = UI[lang];
  const prefix = is404 ? '/' : relPrefix(outFile);
  const homeUrl = lang === 'fr' ? `${prefix}index.html` : `${prefix}en/index.html`;
  const docsIndex = lang === 'fr' ? `${prefix}docs/index.html` : `${prefix}en/docs/index.html`;
  const playerUrl = lang === 'fr' ? `${prefix}docs/installation-utilisateur.html` : `${prefix}en/docs/user-installation.html`;
  const adminUrl = lang === 'fr' ? `${prefix}docs/installation-administrateur.html` : `${prefix}en/docs/admin-installation.html`;
  const troubleUrl = lang === 'fr' ? `${prefix}docs/troubleshooting.html` : `${prefix}en/docs/troubleshooting.html`;

  const altHref = is404
    ? lang === 'fr'
      ? '/en/index.html'
      : '/index.html'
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
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="${GOOGLE_FONTS}" rel="stylesheet">
  <link rel="stylesheet" href="${prefix}assets/styles.css">
</head>
<body data-base="${prefix}">
  <header class="topbar">
    <div class="topbar-inner">
      <div class="topbar-left">
        ${showMenuBtn ? `<button type="button" class="icon-btn menu-toggle" id="menu-toggle" aria-label="${escapeHtml(t.openMenu)}" aria-expanded="false" aria-controls="docs-sidebar">${MENU_ICON}</button>` : ''}
        <a class="brand" href="${homeUrl}">
          <span class="brand-mark" aria-hidden="true"><span class="brand-k">K</span></span>
          <span class="brand-label">KORE<span class="brand-suffix"> Launcher</span></span>
        </a>
        <nav class="top-nav" aria-label="Navigation principale">
          ${navLink('home', homeUrl, t.home)}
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
    <aside class="sidebar" id="docs-sidebar" aria-label="${escapeHtml(t.docs)}">
      ${sidebarHtml}
    </aside>
    <main class="docs-main">
      <article class="docs-article">
        ${breadcrumb}
        <div class="prose">
          ${parsed.html}
        </div>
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

  const copy = isFr
    ? {
        title: 'KORE Launcher — Minecraft moddé entre amis, sans serveur payant',
        desc: 'Launcher Minecraft moddé Host Anywhere : hébergez à tour de rôle sur votre PC, synchronisez mods et sauvegardes en différentiel sur un stockage gratuit Oracle Cloud Always Free.',
        headline: 'Jouez à Minecraft moddé entre amis, sans louer de serveur.',
        lead: 'N’importe quel joueur du groupe peut héberger la session sur son PC à tour de rôle. Les mods, versions et sauvegardes se synchronisent automatiquement en différentiel sur une VM gratuite Oracle Cloud Always Free (~10 Mo de RAM).',
        ctaPlayer: 'Guide joueur',
        ctaAdmin: 'Installer le serveur (0 €)',
        heroNote: 'Transparence : l’intégralité du code de KORE Launcher a été générée par IA. Des bugs ou imperfections peuvent subsister — les retours et contributions sont les bienvenus sur',
        heroImgAlt: 'Écran principal de KORE Launcher (sélection de modpack, statut session et lancement)',
        pillarsTitle: 'Pourquoi KORE Launcher ?',
        pillarsSub: 'Quatre choix techniques pour éviter les serveurs payants, les .zip partagés à la main et les ports de box ouverts.',
        pillars: [
          {
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
            title: 'Host Anywhere (0 €/mois)',
            body: 'La puissance de calcul vient du PC de l’hôte. Le stockage centralisé tourne sur un petit NAS ou une VM gratuite <strong>Oracle Cloud Always Free</strong> avec Docker.'
          },
          {
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>',
            title: 'Synchronisation différentielle',
            body: 'Seul le premier transfert est long. Ensuite, le cache MD5 local et les liens physiques SFTP (<code>hardlink@openssh.com</code>) n’envoient que les fichiers modifiés, avec verrouillage <code>start.txt</code>.'
          },
          {
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
            title: 'Zéro terminal pour les joueurs',
            body: 'Installez le launcher, importez l’unique fichier <code>.kore</code> fourni par votre admin, connectez votre compte Microsoft puis cliquez sur Rejoindre et Lancer. P2P Hyperswarm et relais Reverse SSH sont automatiques.'
          },
          {
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
            title: 'Sécurité par défaut',
            body: 'Authentification SSH par clé <strong>Ed25519</strong> dans un fichier scellé AES-256-GCM (<code>.kore</code>), coffre local <strong>Windows DPAPI</strong> et moteur SFTP 100 % en mémoire sans WinSCP.'
          }
        ],
        rolesTitle: 'Par où commencer ?',
        rolesSub: 'Choisissez le parcours correspondant à votre rôle dans le groupe.',
        playerBadge: 'Joueurs & hôtes',
        playerTitle: 'Rejoindre ou héberger une partie',
        playerDesc: 'Aucune configuration serveur ni ligne de commande. Suivez le guide pas à pas pour être prêt en quelques minutes.',
        playerLinks: [
          { href: `${docsBase}installation-utilisateur.html`, label: 'Guide d’installation joueur', meta: 'Java, .kore, jouer' },
          { href: `${docsBase}troubleshooting.html`, label: 'Dépannage rapide', meta: 'Java, SSH, crash' }
        ],
        adminBadge: 'Administrateur',
        adminTitle: 'Déployer le stockage et gérer les modpacks',
        adminDesc: 'Installez le conteneur Docker sur Oracle Cloud Always Free (0 €/mois) puis administrez tout depuis le launcher.',
        adminLinks: [
          { href: `${docsBase}installation-administrateur.html`, label: 'Installation Oracle Cloud + Docker', meta: '16 captures incluses' },
          { href: `${docsBase}panel-administrateur.html`, label: 'Panel Administrateur', meta: '7 onglets' },
          { href: `${docsBase}arborescence-stockage.html`, label: 'Architecture /serveur', meta: 'Fichiers & volumes' }
        ],
        galleryTitle: 'Aperçu de l’interface',
        gallerySub: 'Cliquez sur une capture pour l’agrandir.',
        gallery: [
          { src: `${p}assets/images/accueil-launcher.png`, alt: 'Écran principal — sélection du modpack et lancement' },
          { src: `${p}assets/images/hebergement-serveur.png`, alt: 'Onglet Serveur hôte — démarrer, arrêter et synchroniser' },
          { src: `${p}assets/images/admin-mods.png`, alt: 'Panel Admin — gestion des mods client et serveur' },
          { src: `${p}assets/images/admin-console.png`, alt: 'Panel Admin — console temps réel et stockage VM' }
        ],
        footerDesc: 'Launcher Minecraft moddé open source pensé pour jouer entre amis sans hébergement payant 24/7.',
        footerDocs: 'Documentation',
        footerLinks: [
          { href: `${docsBase}index.html`, label: 'Sommaire du wiki' },
          { href: `${docsBase}installation-utilisateur.html`, label: 'Guide joueur' },
          { href: `${docsBase}installation-administrateur.html`, label: 'Oracle Cloud + Docker' },
          { href: `${docsBase}panel-administrateur.html`, label: 'Panel Administrateur' },
          { href: `${docsBase}arborescence-stockage.html`, label: 'Arborescence /serveur' },
          { href: `${docsBase}troubleshooting.html`, label: 'Dépannage' }
        ],
        footerProject: 'Projet',
        footerProjectLinks: [
          { href: REPO_URL, label: 'Code source sur GitHub', ext: true },
          { href: `${REPO_URL}/releases`, label: 'Releases', ext: true },
          { href: `${REPO_URL}/issues`, label: 'Signaler un bug / Contribuer', ext: true }
        ],
        footerLegal: 'Code généré par IA · Documentation synchronisée depuis KORE_launcher.'
      }
    : {
        title: 'KORE Launcher — Modded Minecraft with friends, no paid server',
        desc: 'Host Anywhere modded Minecraft launcher: take turns hosting on your PC while syncing mods and saves differentially to free Oracle Cloud Always Free storage.',
        headline: 'Play modded Minecraft with friends without renting a server.',
        lead: 'Anyone in the group can take turns hosting the session on their own PC. Mods, versions, and saves sync automatically and differentially over a free Oracle Cloud Always Free VM (~10 MB of RAM).',
        ctaPlayer: 'Player Guide',
        ctaAdmin: 'Set up the server (€0)',
        heroNote: 'Transparency: the entire KORE Launcher codebase was generated by AI. Rough edges or bugs can happen — feedback and contributions are very welcome on',
        heroImgAlt: 'KORE Launcher main screen (modpack selector, session status, and play button)',
        pillarsTitle: 'Why KORE Launcher?',
        pillarsSub: 'Four technical choices that replace paid 24/7 servers, manual mod zips, and router port forwarding.',
        pillars: [
          {
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
            title: 'Host Anywhere (€0/month)',
            body: 'Compute power comes from the host’s PC. Centralized storage runs on a small NAS or a free <strong>Oracle Cloud Always Free</strong> VM with Docker.'
          },
          {
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>',
            title: 'Differential sync',
            body: 'Only the very first transfer takes a while. After that, a local MD5 cache and SFTP hardlinks (<code>hardlink@openssh.com</code>) send only changed files, protected by a <code>start.txt</code> lock.'
          },
          {
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>',
            title: 'Zero terminal for players',
            body: 'Install the launcher, import the single <code>.kore</code> file from your admin, sign in with Microsoft, then click Rejoindre and Lancer. Hyperswarm P2P and Reverse SSH fallback are automatic.'
          },
          {
            icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
            title: 'Secure by default',
            body: 'SSH authentication via <strong>Ed25519</strong> key inside an AES-256-GCM sealed <code>.kore</code> file, local <strong>Windows DPAPI</strong> vault, and 100% in-memory SFTP engine without WinSCP.'
          }
        ],
        rolesTitle: 'Where to start?',
        rolesSub: 'Pick the path that matches your role in the group.',
        playerBadge: 'Players & hosts',
        playerTitle: 'Join or host a session',
        playerDesc: 'No server setup and no command line. Follow the step-by-step guide to start playing in minutes.',
        playerLinks: [
          { href: `${docsBase}user-installation.html`, label: 'Player Installation Guide', meta: 'Java, .kore, play' },
          { href: `${docsBase}troubleshooting.html`, label: 'Quick Troubleshooting', meta: 'Java, SSH, crashes' }
        ],
        adminBadge: 'Administrator',
        adminTitle: 'Deploy storage and manage modpacks',
        adminDesc: 'Run the Docker container on Oracle Cloud Always Free (€0/month), then manage everything from the launcher.',
        adminLinks: [
          { href: `${docsBase}admin-installation.html`, label: 'Oracle Cloud + Docker Setup', meta: '16 screenshots included' },
          { href: `${docsBase}admin-panel.html`, label: 'Admin Panel', meta: '7 tabs' },
          { href: `${docsBase}storage-structure.html`, label: 'Storage Structure', meta: 'Files & volumes' }
        ],
        galleryTitle: 'Interface preview',
        gallerySub: 'Click any screenshot to enlarge.',
        gallery: [
          { src: `${p}assets/images/accueil-launcher.png`, alt: 'Main screen — modpack selection and launch' },
          { src: `${p}assets/images/hebergement-serveur.png`, alt: 'Host tab — start, stop, and sync session' },
          { src: `${p}assets/images/admin-mods.png`, alt: 'Admin Panel — client and server mod management' },
          { src: `${p}assets/images/admin-console.png`, alt: 'Admin Panel — live console and VM disk space' }
        ],
        footerDesc: 'Modded Minecraft launcher built for playing with friends without paying for 24/7 game hosting.',
        footerDocs: 'Documentation',
        footerLinks: [
          { href: `${docsBase}index.html`, label: 'Wiki Overview' },
          { href: `${docsBase}user-installation.html`, label: 'Player Guide' },
          { href: `${docsBase}admin-installation.html`, label: 'Oracle Cloud + Docker' },
          { href: `${docsBase}admin-panel.html`, label: 'Admin Panel' },
          { href: `${docsBase}storage-structure.html`, label: 'Storage Structure' },
          { href: `${docsBase}troubleshooting.html`, label: 'Troubleshooting' }
        ],
        footerProject: 'Project',
        footerProjectLinks: [
          { href: REPO_URL, label: 'Source code on GitHub', ext: true },
          { href: `${REPO_URL}/releases`, label: 'Releases', ext: true },
          { href: `${REPO_URL}/issues`, label: 'Report a bug / Contribute', ext: true }
        ],
        footerLegal: 'AI-generated codebase · Documentation synced from KORE_launcher.'
      };

  const pillarsHtml = copy.pillars
    .map(
      (item) => `
      <div class="pillar">
        <div class="pillar-icon">${item.icon}</div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${item.body}</p>
      </div>`
    )
    .join('');

  const galleryHtml = copy.gallery
    .map(
      (g) => `
      <figure class="gallery-card">
        <button type="button" data-lightbox aria-label="${escapeHtml(g.alt)}">
          <img src="${g.src}" alt="${escapeHtml(g.alt)}" loading="lazy">
        </button>
        <figcaption>${escapeHtml(g.alt)}</figcaption>
      </figure>`
    )
    .join('');

  const bodyContent = `
  <main class="landing-main">
    <section class="hero">
      <div class="hero-copy">
        <h1>${escapeHtml(copy.headline)}</h1>
        <p class="hero-lead">${escapeHtml(copy.lead)}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="${docsBase}${isFr ? 'installation-utilisateur.html' : 'user-installation.html'}">${escapeHtml(copy.ctaPlayer)}</a>
          <a class="btn btn-secondary" href="${docsBase}${isFr ? 'installation-administrateur.html' : 'admin-installation.html'}">${escapeHtml(copy.ctaAdmin)}</a>
        </div>
        <p class="hero-note">${escapeHtml(copy.heroNote)} <a href="${REPO_URL}" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>
      </div>
      <div class="hero-media">
        <button type="button" class="frame-btn" data-lightbox aria-label="${escapeHtml(copy.heroImgAlt)}">
          <img src="${p}assets/images/accueil-launcher.png" alt="${escapeHtml(copy.heroImgAlt)}">
        </button>
      </div>
    </section>

    <section class="section">
      <h2 class="section-heading">${escapeHtml(copy.pillarsTitle)}</h2>
      <p class="section-sub">${escapeHtml(copy.pillarsSub)}</p>
      <div class="pillars-grid">
        ${pillarsHtml}
      </div>
    </section>

    <section class="section">
      <h2 class="section-heading">${escapeHtml(copy.rolesTitle)}</h2>
      <p class="section-sub">${escapeHtml(copy.rolesSub)}</p>
      <div class="roles-grid">
        <div class="role-panel">
          <span class="role-pill role-pill-player">${escapeHtml(copy.playerBadge)}</span>
          <h3>${escapeHtml(copy.playerTitle)}</h3>
          <p>${escapeHtml(copy.playerDesc)}</p>
          <ul class="role-links">
            ${copy.playerLinks.map((l) => `<li><a href="${l.href}"><span>${escapeHtml(l.label)}</span><span class="meta">${escapeHtml(l.meta)}</span></a></li>`).join('')}
          </ul>
        </div>
        <div class="role-panel role-admin">
          <span class="role-pill role-pill-admin">${escapeHtml(copy.adminBadge)}</span>
          <h3>${escapeHtml(copy.adminTitle)}</h3>
          <p>${escapeHtml(copy.adminDesc)}</p>
          <ul class="role-links">
            ${copy.adminLinks.map((l) => `<li><a href="${l.href}"><span>${escapeHtml(l.label)}</span><span class="meta">${escapeHtml(l.meta)}</span></a></li>`).join('')}
          </ul>
        </div>
      </div>
    </section>

    <section class="section">
      <h2 class="section-heading">${escapeHtml(copy.galleryTitle)}</h2>
      <p class="section-sub">${escapeHtml(copy.gallerySub)}</p>
      <div class="gallery-grid">
        ${galleryHtml}
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="footer-inner">
      <div class="footer-brand">
        <a class="brand" href="${p}${isFr ? 'index.html' : 'en/index.html'}">
          <span class="brand-mark" aria-hidden="true"><span class="brand-k">K</span></span>
          <span class="brand-label">KORE Launcher</span>
        </a>
        <p>${escapeHtml(copy.footerDesc)}</p>
        <div class="stack-list">
          <span class="stack-chip">Electron 45</span>
          <span class="stack-chip">ssh2-sftp-client</span>
          <span class="stack-chip">Hyperswarm</span>
          <span class="stack-chip">Docker amd64/arm64</span>
          <span class="stack-chip">TailwindCSS</span>
        </div>
      </div>
      <div class="footer-col">
        <h4>${escapeHtml(copy.footerDocs)}</h4>
        <ul>
          ${copy.footerLinks.map((l) => `<li><a href="${l.href}">${escapeHtml(l.label)}</a></li>`).join('')}
        </ul>
      </div>
      <div class="footer-col">
        <h4>${escapeHtml(copy.footerProject)}</h4>
        <ul>
          ${copy.footerProjectLinks.map((l) => `<li><a href="${l.href}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)}</a></li>`).join('')}
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>${escapeHtml(copy.footerLegal)}</span>
      <span><a href="${p}index.html">FR</a> · <a href="${p}en/index.html">EN</a></span>
    </div>
  </footer>`;

  return renderShell({
    lang,
    title: copy.title,
    description: copy.desc,
    outFile,
    altOut,
    activeNav: 'home',
    showMenuBtn: false,
    bodyContent,
    is404: false
  });
}

/* ==================== 404 PAGE ==================== */

function render404() {
  const bodyContent = `
  <main class="notfound">
    <div class="notfound-code">404</div>
    <h1>Page introuvable / Page not found</h1>
    <p>Cette page n’existe pas ou a été déplacée. Revenez à l’accueil ou utilisez la recherche (Ctrl+K).</p>
    <div class="notfound-actions">
      <a class="btn btn-primary" href="/index.html">Accueil (FR)</a>
      <a class="btn btn-secondary" href="/en/index.html">Home (EN)</a>
      <a class="btn btn-secondary" href="/docs/index.html">Wiki</a>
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
  const searchIndex = [];

  for (const page of DOC_PAGES) {
    const raw = fs.readFileSync(path.join(ROOT, page.src), 'utf8');
    const parsed = parseMarkdown(raw, page);
    const html = renderDocPage(page, parsed);
    writeFile(page.out, html);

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
      const snippet = sec.textParts.join(' ').slice(0, 220);
      searchIndex.push({
        lang: page.lang,
        isPage: false,
        title: page.navTitle,
        section: sec.title,
        category,
        url: `${page.out}#${sec.id}`,
        snippet: snippet || page.description
      });
    }
  }

  writeFile('index.html', renderLanding('fr'));
  writeFile('en/index.html', renderLanding('en'));
  writeFile('404.html', render404());
  writeFile(
    'assets/search-index.js',
    `window.KORE_SEARCH_INDEX = ${JSON.stringify(searchIndex)};\n`
  );

  console.log(`Built ${DOC_PAGES.length + 3} HTML pages and ${searchIndex.length} search entries.`);
}

build();
