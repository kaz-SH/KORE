(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  const lang = (document.documentElement.lang || 'fr').startsWith('en') ? 'en' : 'fr';
  const basePath = document.body.dataset.base || '';
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const i18n = {
    fr: {
      copy: 'Copier',
      copied: 'Copié',
      searchEmpty: 'Aucun résultat pour cette recherche.',
      searchAll: 'Essayez : Oracle, Java, start.txt, NeoForge, .kore, télécharger.',
      otherLang: 'EN',
      directReady: (v, name, mb) => `Version ${v ? v + ' · ' : ''}${name} (${mb} Mo) — prêt en téléchargement direct`,
      dlLoading: 'Récupération du dernier fichier .exe…',
      dlStarted: (name) => `Téléchargement lancé : ${name}`,
      dlUnavailable: 'Aucun installateur .exe public n’est encore publié. Dès qu’une release publique sera disponible, ce bouton téléchargera directement le fichier .exe ici (sans passer par GitHub).',
      fwBtnOff: 'Simuler un blocage pare-feu',
      fwBtnOn: 'Blocage pare-feu actif — désactiver',
      fwPillPlay: 'Données détournées via le relais SSH',
      fwPillSave: 'Sauvegarde directe · actif en jeu (1 ou 3)',
      relayIdle: 'Relais auto',
      relayActive: 'Relais SSH actif',
      phases: [
        {
          alexSub: 'Hôte ce soir',
          alexDesc: 'Fait tourner la partie',
          friendsSub: 'Rejoignent Alex',
          friendsFwSub: 'Rejoignent via relais',
          leaSub: 'En attente',
          leaDesc: 'Pas besoin d’elle ce soir',
          storageSub: 'En veille · Prêt',
          storageFwSub: 'Relais SSH actif · 0 €',
          desc: '<strong>Ce soir :</strong> Alex clique sur « Héberger ». Son PC fait tourner Minecraft et les autres amis rejoignent en un clic — zéro port à ouvrir sur la box.',
          descFw: '<strong>Pare-feu détecté :</strong> la box d’Alex bloque la connexion directe. KORE bascule automatiquement sur le <strong>relais SSH</strong> du stockage partagé : vos amis rejoignent sans rien configurer.'
        },
        {
          alexSub: 'Arrêt de la partie',
          alexDesc: 'Envoie les changements',
          friendsSub: 'Hors ligne',
          friendsFwSub: 'Hors ligne',
          leaSub: 'En attente',
          leaDesc: 'Monde bientôt à jour',
          storageSub: 'Sauvegarde en cours…',
          storageFwSub: 'Sauvegarde en cours…',
          desc: '<strong>Fin de partie :</strong> Alex ferme le serveur. Seuls les fichiers qui ont vraiment changé partent vers le stockage partagé — <strong>seul le tout premier envoi est long.</strong>',
          descFw: '<strong>Fin de partie (pare-feu simulé) :</strong> la sauvegarde passe directement vers le stockage partagé comme d’habitude. Revenez à l’étape <strong>1</strong> ou <strong>3</strong> pour voir le relais SSH en action.'
        },
        {
          alexSub: 'PC éteint',
          alexDesc: 'Alex n’a pas à être là !',
          friendsSub: 'Rejoignent Léa',
          friendsFwSub: 'Rejoignent via relais',
          leaSub: 'Hôte aujourd’hui',
          leaDesc: 'Reprend le même monde',
          storageSub: 'Monde à jour · 0 €',
          storageFwSub: 'Relais SSH actif · 0 €',
          desc: '<strong>Le lendemain :</strong> Alex dort ou travaille ? Pas grave. Léa récupère le monde à jour et lance la partie à sa place — contrairement à Essential.',
          descFw: '<strong>Pare-feu détecté chez Léa :</strong> même si sa box bloque le direct, les données passent automatiquement par le <strong>relais SSH</strong> du stockage partagé — tout le monde continue de jouer sans ouvrir de port.'
        }
      ]
    },
    en: {
      copy: 'Copy',
      copied: 'Copied',
      searchEmpty: 'No results found.',
      searchAll: 'Try: Oracle, Java, start.txt, NeoForge, .kore, download.',
      otherLang: 'FR',
      directReady: (v, name, mb) => `Version ${v ? v + ' · ' : ''}${name} (${mb} MB) — ready for direct download`,
      dlLoading: 'Looking up the latest .exe installer…',
      dlStarted: (name) => `Download started: ${name}`,
      dlUnavailable: 'No public .exe installer is published yet. As soon as a public release is available, this button will download the .exe directly right here (without redirecting to GitHub).',
      fwBtnOff: 'Simulate firewall block',
      fwBtnOn: 'Firewall blocked — disable',
      fwPillPlay: 'Traffic routed via SSH relay',
      fwPillSave: 'Direct save unaffected · active in play (1 or 3)',
      relayIdle: 'Auto relay',
      relayActive: 'SSH relay active',
      phases: [
        {
          alexSub: 'Hosts tonight',
          alexDesc: 'Runs the game session',
          friendsSub: 'Join Alex',
          friendsFwSub: 'Join via relay',
          leaSub: 'Standby',
          leaDesc: 'Not needed tonight',
          storageSub: 'Idle · Ready',
          storageFwSub: 'SSH relay active · €0',
          desc: '<strong>Tonight:</strong> Alex clicks “Host session”. Their PC runs Minecraft and friends join in one click — zero router ports to open.',
          descFw: '<strong>Firewall detected:</strong> Alex’s router blocks direct connections. KORE automatically falls back to the shared storage’s <strong>SSH relay</strong> — friends still join with zero setup.'
        },
        {
          alexSub: 'Stopping session',
          alexDesc: 'Uploads changed files',
          friendsSub: 'Offline',
          friendsFwSub: 'Offline',
          leaSub: 'Standby',
          leaDesc: 'World updating soon',
          storageSub: 'Saving changes…',
          storageFwSub: 'Saving changes…',
          desc: '<strong>End of session:</strong> Alex closes the server. Only files that actually changed upload to shared storage — <strong>only the very first transfer is slow.</strong>',
          descFw: '<strong>End of session (firewall simulated):</strong> saving uploads directly to shared storage as usual. Switch back to step <strong>1</strong> or <strong>3</strong> to see the SSH relay detour.'
        },
        {
          alexSub: 'PC turned off',
          alexDesc: 'No problem!',
          friendsSub: 'Join Lea',
          friendsFwSub: 'Join via relay',
          leaSub: 'Hosts today',
          leaDesc: 'Loads the same world',
          storageSub: 'Up to date · €0',
          storageFwSub: 'SSH relay active · €0',
          desc: '<strong>Tomorrow:</strong> Alex away or offline? No problem. Lea grabs the latest world and hosts instead — unlike Essential.',
          descFw: '<strong>Firewall detected for Lea:</strong> even if her router blocks direct play, traffic automatically detours through the shared storage’s <strong>SSH relay</strong> — everyone still plays without port forwarding.'
        }
      ]
    }
  }[lang];

  /* ---------- Scroll progress bar & sticky topbar ---------- */
  let progressBar = null;
  if (!reducedMotion) {
    progressBar = document.createElement('div');
    progressBar.id = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.prepend(progressBar);
  }

  const syncScrollState = () => {
    const y = window.scrollY || 0;
    document.body.classList.toggle('scrolled', y > 12);
    if (progressBar) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, y / max))})`;
    }
  };
  syncScrollState();
  window.addEventListener('scroll', syncScrollState, { passive: true });
  window.addEventListener('resize', syncScrollState, { passive: true });

  /* ---------- Pointer-tracking spotlight on cards ---------- */
  if (!reducedMotion && window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.mini-card, .spec-item, .role-panel, .download-card, .step-mini').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        card.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }, { passive: true });
    });
  }

  /* ---------- One-shot section reveal ---------- */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (revealEls.length > 0) {
    if ('IntersectionObserver' in window && !reducedMotion) {
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revObs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      revealEls.forEach((el) => revObs.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    }
  }

  /* ---------- Interactive 3-step Architecture Graph Slider + Firewall Block Toggle ---------- */
  const archPanel = document.getElementById('arch-graph-panel');
  const archSlider = document.getElementById('arch-phase-slider');
  const archSteps = Array.from(document.querySelectorAll('[data-arch-step]'));
  const archDesc = document.getElementById('arch-phase-desc');
  const fwBtn = document.getElementById('arch-fw-toggle');
  const fwLabel = document.getElementById('arch-fw-label');
  const fwPill = document.getElementById('arch-fw-pill');

  if (archPanel && archSlider) {
    let fwOn = false;
    let curIdx = Math.max(0, Math.min(2, Number(archSlider.value) || 0));

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    const applyPhase = (rawIdx) => {
      curIdx = Math.max(0, Math.min(2, Number(rawIdx) || 0));
      const p = i18n.phases[curIdx];
      const relayInUse = fwOn && (curIdx === 0 || curIdx === 2);

      archPanel.dataset.phase = String(curIdx);
      archPanel.dataset.firewall = fwOn ? 'on' : 'off';
      archSlider.value = String(curIdx);
      archSlider.style.setProperty('--slider-pct', `${curIdx * 50}%`);

      archSteps.forEach((btn) => {
        const active = Number(btn.dataset.archStep) === curIdx;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (fwBtn) {
        fwBtn.classList.toggle('active', fwOn);
        fwBtn.setAttribute('aria-pressed', String(fwOn));
      }
      if (fwLabel) fwLabel.textContent = fwOn ? i18n.fwBtnOn : i18n.fwBtnOff;
      if (fwPill) {
        fwPill.hidden = !fwOn;
        if (fwOn) fwPill.textContent = relayInUse ? i18n.fwPillPlay : i18n.fwPillSave;
      }

      setText('ag-alex-sub', p.alexSub);
      setText('ag-alex-desc', p.alexDesc);
      setText('ag-friends-sub', relayInUse ? p.friendsFwSub : p.friendsSub);
      setText('ag-lea-sub', p.leaSub);
      setText('ag-lea-desc', p.leaDesc);
      setText('ag-storage-sub', relayInUse ? p.storageFwSub : p.storageSub);
      setText('ag-relay-label', relayInUse ? i18n.relayActive : i18n.relayIdle);
      if (archDesc) archDesc.innerHTML = fwOn ? p.descFw : p.desc;
    };

    archSlider.addEventListener('input', () => applyPhase(archSlider.value));
    archSteps.forEach((btn) => btn.addEventListener('click', () => applyPhase(btn.dataset.archStep)));
    if (fwBtn) {
      fwBtn.addEventListener('click', () => {
        fwOn = !fwOn;
        // Jump straight to a live play phase if clicked during auto-save so the relay detour is immediately visible
        if (fwOn && curIdx === 1) curIdx = 0;
        applyPhase(curIdx);
      });
    }
    applyPhase(curIdx);
  }

  /* ---------- Live Embedded Launcher Demo quick-jump pills ---------- */
  const demoFrame = document.getElementById('kore-demo-iframe');
  const demoPills = Array.from(document.querySelectorAll('[data-demo-jump]'));
  if (demoFrame && demoPills.length > 0) {
    demoPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        demoPills.forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        try {
          demoFrame.contentWindow.postMessage({ type: 'kore-demo-view', view: pill.dataset.demoJump }, '*');
        } catch (_) {
          // Cross-origin fallback ignored safely
        }
      });
    });
  }

  /* ---------- Direct latest .exe downloader (never redirects to GitHub page) ---------- */
  const dlBtn = document.querySelector('[data-latest-release-dl]');
  const dlMeta = document.getElementById('latest-dl-meta');
  if (dlBtn) {
    let resolvedExe = null;
    let resolveDone = false;

    const showMeta = (text, state) => {
      if (!dlMeta) return;
      dlMeta.className = 'dl-meta' + (state ? ' ' + state : '');
      dlMeta.textContent = text;
      dlMeta.hidden = false;
    };

    const formatMb = (bytes) => (bytes ? (bytes / (1024 * 1024)).toFixed(1) : '?');

    const triggerDownload = (exe) => {
      const a = document.createElement('a');
      a.href = exe.url;
      a.setAttribute('download', exe.name || 'KORE-Setup.exe');
      a.rel = 'noopener noreferrer';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      a.remove();
      showMeta(i18n.dlStarted(exe.name || 'KORE-Setup.exe'), '');
    };

    const resolveFromManifest = () =>
      fetch(`${basePath}assets/latest-release.json`, { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((m) => {
          if (!m || typeof m.downloadUrl !== 'string' || !m.downloadUrl.trim()) return null;
          const url = m.downloadUrl.trim();
          const name = (typeof m.fileName === 'string' && m.fileName.trim()) || url.split('/').pop() || 'KORE-Setup.exe';
          return { version: m.version || '', name, url, sizeBytes: Number(m.sizeBytes) || 0 };
        })
        .catch(() => null);

    const resolveFromGitHubApi = () =>
      fetch('https://api.github.com/repos/kaz-SH/KORE_launcher/releases/latest', {
        headers: { Accept: 'application/vnd.github+json' }
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data || !Array.isArray(data.assets)) return null;
          const exe = data.assets.find((a) => typeof a.name === 'string' && a.name.toLowerCase().endsWith('.exe'));
          if (!exe || !exe.browser_download_url) return null;
          return {
            version: data.tag_name || '',
            name: exe.name,
            url: exe.browser_download_url,
            sizeBytes: Number(exe.size) || 0
          };
        })
        .catch(() => null);

    const resolvePromise = window.fetch
      ? resolveFromManifest()
          .then((found) => found || resolveFromGitHubApi())
          .then((found) => {
            resolvedExe = found;
            resolveDone = true;
            if (found) {
              dlBtn.setAttribute('href', found.url);
              dlBtn.setAttribute('download', found.name);
              showMeta(i18n.directReady(found.version, found.name, formatMb(found.sizeBytes)), '');
            }
            return found;
          })
      : Promise.resolve(null).then(() => {
          resolveDone = true;
          return null;
        });

    dlBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (resolvedExe) {
        triggerDownload(resolvedExe);
        return;
      }
      if (!resolveDone) {
        showMeta(i18n.dlLoading, 'is-loading');
        resolvePromise.then((found) => {
          if (found) triggerDownload(found);
          else showMeta(i18n.dlUnavailable, 'is-warn');
        });
        return;
      }
      showMeta(i18n.dlUnavailable, 'is-warn');
    });
  }

  /* ---------- Copy buttons on code blocks ---------- */
  document.querySelectorAll('.code-block').forEach((block) => {
    const btn = block.querySelector('.copy-btn');
    const code = block.querySelector('pre code');
    if (!btn || !code) return;
    btn.addEventListener('click', async () => {
      const text = code.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      const label = btn.querySelector('.copy-label');
      btn.classList.add('copied');
      if (label) label.textContent = i18n.copied;
      window.setTimeout(() => {
        btn.classList.remove('copied');
        if (label) label.textContent = i18n.copy;
      }, 1800);
    });
  });

  /* ---------- Mobile sidebar drawer ---------- */
  const menuBtn = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('docs-sidebar');
  const sidebarBackdrop = document.getElementById('sidebar-backdrop');

  function setDrawer(open) {
    if (!sidebar || !sidebarBackdrop || !menuBtn) return;
    sidebar.classList.toggle('open', open);
    sidebarBackdrop.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
  }

  if (menuBtn && sidebar && sidebarBackdrop) {
    menuBtn.addEventListener('click', () => setDrawer(!sidebar.classList.contains('open')));
    sidebarBackdrop.addEventListener('click', () => setDrawer(false));
    sidebar.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });
  }

  /* ---------- Lightbox for screenshots ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCap = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastTrigger = null;

  function openLightbox(src, alt, trigger) {
    if (!lightbox || !lightboxImg) return;
    lastTrigger = trigger || null;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    if (lightboxCap) lightboxCap.textContent = alt || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.src = '';
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    el.addEventListener('click', () => {
      const img = el.querySelector('img');
      if (!img) return;
      openLightbox(img.getAttribute('src'), img.getAttribute('alt') || '', el);
    });
  });

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);

  /* ---------- Right TOC scroll spy ---------- */
  const tocLinks = Array.from(document.querySelectorAll('.toc-list a'));
  if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
    const byId = new Map();
    const targets = [];
    tocLinks.forEach((a) => {
      const id = (a.getAttribute('href') || '').slice(1);
      if (!id) return;
      const el = document.getElementById(decodeURIComponent(id));
      if (el) {
        byId.set(el.id, a);
        targets.push(el);
      }
    });

    const setActive = (id) => {
      tocLinks.forEach((a) => a.classList.remove('active'));
      const active = byId.get(id);
      if (active) active.classList.add('active');
    };
    if (targets[0]) setActive(targets[0].id);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) {
          visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          setActive(visible[0].target.id);
        }
      },
      { rootMargin: '-84px 0px -65% 0px', threshold: [0, 1] }
    );
    targets.forEach((t) => observer.observe(t));
  }

  /* ---------- Search modal (Ctrl+K / /) ---------- */
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const searchTriggers = document.querySelectorAll('[data-search-open]');
  let selectedIdx = 0;

  function normalize(str) {
    return (str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderResults(query) {
    if (!searchResults) return;
    const index = Array.isArray(window.KORE_SEARCH_INDEX) ? window.KORE_SEARCH_INDEX : [];
    const q = normalize(query).trim();

    if (!q) {
      const defaults = index.filter((item) => item.lang === lang && item.isPage).slice(0, 6);
      searchResults.innerHTML =
        '<div class="search-empty">' + escapeHtml(i18n.searchAll) + '</div>' +
        defaults
          .map(
            (item, idx) =>
              '<a class="search-item' + (idx === 0 ? ' active' : '') + '" href="' + basePath + item.url + '">' +
              '<div class="search-item-head"><span class="search-item-title">' + escapeHtml(item.title) + '</span>' +
              '<span class="search-item-cat">' + escapeHtml(item.category) + '</span></div>' +
              '<div class="search-item-snippet">' + escapeHtml(item.snippet) + '</div></a>'
          )
          .join('');
      selectedIdx = 0;
      return;
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    function scoreItem(item) {
      const titleN = normalize(item.title);
      const secN = normalize(item.section || '');
      const snipN = normalize(item.snippet || '');
      const hay = titleN + ' ' + secN + ' ' + snipN;
      if (!tokens.every((t) => hay.includes(t))) return 0;
      let score = item.lang === lang ? 40 : 0;
      tokens.forEach((t) => {
        if (titleN.includes(t)) score += 12;
        if (secN.includes(t)) score += 8;
        if (snipN.includes(t)) score += 3;
      });
      if (item.isPage) score += 2;
      return score;
    }

    let matches = index.map((item) => ({ item, score: scoreItem(item) })).filter((x) => x.score > 0 && x.item.lang === lang);
    if (matches.length === 0) matches = index.map((item) => ({ item, score: scoreItem(item) })).filter((x) => x.score > 0);
    matches.sort((a, b) => b.score - a.score);
    const top = matches.slice(0, 12);

    if (top.length === 0) {
      searchResults.innerHTML = '<div class="search-empty">' + escapeHtml(i18n.searchEmpty) + '</div>';
      selectedIdx = -1;
      return;
    }

    selectedIdx = 0;
    searchResults.innerHTML = top
      .map(({ item }, idx) => {
        const heading = item.section ? item.title + ' › ' + item.section : item.title;
        const badge = item.lang !== lang ? ' [' + i18n.otherLang + ']' : '';
        return (
          '<a class="search-item' + (idx === 0 ? ' active' : '') + '" href="' + basePath + item.url + '">' +
          '<div class="search-item-head"><span class="search-item-title">' + escapeHtml(heading) + '</span>' +
          '<span class="search-item-cat">' + escapeHtml(item.category + badge) + '</span></div>' +
          '<div class="search-item-snippet">' + escapeHtml(item.snippet) + '</div></a>'
        );
      })
      .join('');
  }

  function openSearch() {
    if (!searchModal || !searchInput) return;
    searchModal.hidden = false;
    document.body.style.overflow = 'hidden';
    searchInput.value = '';
    renderResults('');
    window.setTimeout(() => searchInput.focus(), 10);
  }
  function closeSearch() {
    if (!searchModal || searchModal.hidden) return;
    searchModal.hidden = true;
    document.body.style.overflow = '';
  }

  searchTriggers.forEach((btn) => btn.addEventListener('click', openSearch));
  if (searchModal) searchModal.addEventListener('click', (e) => { if (e.target === searchModal) closeSearch(); });

  if (searchInput) {
    searchInput.addEventListener('input', () => renderResults(searchInput.value));
    searchInput.addEventListener('keydown', (e) => {
      const items = Array.from(searchResults.querySelectorAll('.search-item'));
      if (e.key === 'ArrowDown' && items.length > 0) {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % items.length;
        items.forEach((el, i) => el.classList.toggle('active', i === selectedIdx));
        items[selectedIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp' && items.length > 0) {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle('active', i === selectedIdx));
        items[selectedIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && selectedIdx >= 0 && items[selectedIdx]) {
        e.preventDefault();
        const href = items[selectedIdx].getAttribute('href');
        closeSearch();
        if (href) window.location.href = href;
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    const typing = tag === 'INPUT' || tag === 'TEXTAREA' || (e.target && e.target.isContentEditable);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (searchModal && !searchModal.hidden) closeSearch();
      else openSearch();
      return;
    }
    if (e.key === '/' && !typing && (!searchModal || searchModal.hidden) && (!lightbox || lightbox.hidden)) {
      e.preventDefault();
      openSearch();
      return;
    }
    if (e.key === 'Escape') {
      if (lightbox && !lightbox.hidden) closeLightbox();
      else if (searchModal && !searchModal.hidden) closeSearch();
      else setDrawer(false);
    }
  });
})();
