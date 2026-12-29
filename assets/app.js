(function () {
  'use strict';

  document.documentElement.classList.add('js-ready');

  const lang = (document.documentElement.lang || 'fr').startsWith('en') ? 'en' : 'fr';
  const basePath = document.body.dataset.base || '';
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const i18n = {
    fr: {
      copy: 'Copier',
      copied: 'Copié',
      searchEmpty: 'Aucun résultat pour cette recherche.',
      searchAll: 'Essayez : Oracle, Java, start.txt, NeoForge, .kore, télécharger.',
      otherLang: 'EN',
      loopPause: 'Pause',
      loopPlay: 'Lecture',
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
          storageSub: 'Monde sync · Prêt',
          storageFwSub: 'Relais SSH actif · 0 €',
          desc: '<strong>Étape 1 — Alex héberge :</strong> Alex récupère la dernière sauvegarde et lance la partie. Les autres joueurs rejoignent en un clic — zéro port à ouvrir sur la box.',
          descFw: '<strong>Pare-feu détecté chez Alex :</strong> sa box bloque la connexion directe. KORE bascule automatiquement sur le <strong>relais SSH</strong> du stockage partagé : tout le monde joue sans rien configurer.'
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
          desc: '<strong>Étape 2 — Alex sauvegarde :</strong> en fermant le serveur, seuls les fichiers qui ont vraiment changé partent vers le stockage partagé — <strong>seul le tout premier envoi est long.</strong>',
          descFw: '<strong>Fin de partie (pare-feu simulé) :</strong> la sauvegarde passe directement vers le stockage partagé comme d’habitude — le relais SSH reprend dès la prochaine partie.'
        },
        {
          alexSub: 'PC éteint',
          alexDesc: 'Alex n’a pas à être là !',
          friendsSub: 'Rejoignent Léa',
          friendsFwSub: 'Rejoignent via relais',
          leaSub: 'Hôte aujourd’hui',
          leaDesc: 'Reprend le même monde',
          storageSub: 'Monde sync · 0 €',
          storageFwSub: 'Relais SSH actif · 0 €',
          desc: '<strong>Étape 3 — Léa héberge :</strong> Alex dort ou travaille ? Pas grave. Léa récupère le monde à jour et lance la partie à sa place — contrairement à Essential.',
          descFw: '<strong>Pare-feu détecté chez Léa :</strong> même si sa box bloque le direct, les données passent automatiquement par le <strong>relais SSH</strong> du stockage partagé — zéro réglage sur la box.'
        },
        {
          alexSub: 'En attente',
          alexDesc: 'Monde prêt pour demain',
          friendsSub: 'Hors ligne',
          friendsFwSub: 'Hors ligne',
          leaSub: 'Arrêt de la partie',
          leaDesc: 'Renvoie les progrès',
          storageSub: 'Sauvegarde en cours…',
          storageFwSub: 'Sauvegarde en cours…',
          desc: '<strong>Étape 4 — Léa sauvegarde :</strong> à son tour, ses modifs sont envoyées vers le stockage partagé. Le cycle est bouclé : Alex (ou n’importe qui) peut reprendre demain !',
          descFw: '<strong>Fin de partie de Léa (pare-feu simulé) :</strong> ses progrès sont envoyés directement vers le stockage partagé — le relais SSH s’activera de nouveau à la prochaine session.'
        }
      ]
    },
    en: {
      copy: 'Copy',
      copied: 'Copied',
      searchEmpty: 'No results found.',
      searchAll: 'Try: Oracle, Java, start.txt, NeoForge, .kore, download.',
      otherLang: 'FR',
      loopPause: 'Pause',
      loopPlay: 'Play',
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
          storageSub: 'World synced · Ready',
          storageFwSub: 'SSH relay active · €0',
          desc: '<strong>Step 1 — Alex hosts:</strong> Alex grabs the latest save and starts the session. Friends join in one click — zero router ports to open.',
          descFw: '<strong>Firewall detected for Alex:</strong> their router blocks direct connections. KORE automatically falls back to the shared storage’s <strong>SSH relay</strong> — everyone plays with zero setup.'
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
          desc: '<strong>Step 2 — Alex saves:</strong> when the session stops, only files that actually changed upload to shared storage — <strong>only the very first transfer is slow.</strong>',
          descFw: '<strong>End of session (firewall simulated):</strong> saving uploads directly to shared storage as usual — the SSH relay takes over again on the next play session.'
        },
        {
          alexSub: 'PC turned off',
          alexDesc: 'No problem!',
          friendsSub: 'Join Lea',
          friendsFwSub: 'Join via relay',
          leaSub: 'Hosts today',
          leaDesc: 'Loads the same world',
          storageSub: 'World synced · €0',
          storageFwSub: 'SSH relay active · €0',
          desc: '<strong>Step 3 — Lea hosts:</strong> Alex away or offline? No problem. Lea pulls the latest world and hosts instead — unlike Essential.',
          descFw: '<strong>Firewall detected for Lea:</strong> even if her router blocks direct play, traffic automatically detours through the shared storage’s <strong>SSH relay</strong> — zero port forwarding.'
        },
        {
          alexSub: 'Standby',
          alexDesc: 'World ready for next time',
          friendsSub: 'Offline',
          friendsFwSub: 'Offline',
          leaSub: 'Stopping session',
          leaDesc: 'Uploads progress back',
          storageSub: 'Saving changes…',
          storageFwSub: 'Saving changes…',
          desc: '<strong>Step 4 — Lea saves:</strong> Lea’s changes upload right back to shared storage, closing the loop so Alex (or anyone else) can pick up next time!',
          descFw: '<strong>End of Lea’s session (firewall simulated):</strong> progress uploads directly to shared storage — the SSH relay resumes automatically on the next play session.'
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

  /* ---------- Desktop mouse-reactive polish (rAF-throttled) ---------- */
  const heroEl = document.querySelector('.hero-x');
  const logoStage = document.getElementById('hero-logo-stage');
  const logoCard = document.getElementById('hero-logo-card');

  if (logoStage && logoCard) {
    let burstTimer = null;
    logoCard.addEventListener('click', () => {
      logoStage.classList.remove('is-burst');
      void logoStage.offsetWidth;
      logoStage.classList.add('is-burst');
      if (burstTimer !== null) window.clearTimeout(burstTimer);
      burstTimer = window.setTimeout(() => {
        logoStage.classList.remove('is-burst');
        burstTimer = null;
      }, 700);
    });
  }

  if (finePointer) {
    // 1. Hero cursor glow, parallax orbs/sparks & 3D logo tilt
    if (heroEl) {
      let heroRaf = 0;
      let heroEvt = null;

      const updateHeroFx = () => {
        heroRaf = 0;
        if (!heroEvt) return;
        const rect = heroEl.getBoundingClientRect();
        const x = heroEvt.clientX - rect.left;
        const y = heroEvt.clientY - rect.top;
        const nx = (x / Math.max(1, rect.width)) * 2 - 1;
        const ny = (y / Math.max(1, rect.height)) * 2 - 1;

        heroEl.classList.add('is-hovering');
        heroEl.style.setProperty('--hx', `${x}px`);
        heroEl.style.setProperty('--hy', `${y}px`);
        heroEl.style.setProperty('--px', nx.toFixed(3));
        heroEl.style.setProperty('--py', ny.toFixed(3));

        if (logoCard) {
          const lRect = logoCard.getBoundingClientRect();
          const insideLogo =
            heroEvt.clientX >= lRect.left - 18 &&
            heroEvt.clientX <= lRect.right + 18 &&
            heroEvt.clientY >= lRect.top - 18 &&
            heroEvt.clientY <= lRect.bottom + 18;
          const cx = lRect.left + lRect.width / 2;
          const cy = lRect.top + lRect.height / 2;
          const lx = Math.max(-1, Math.min(1, (heroEvt.clientX - cx) / Math.max(1, insideLogo ? lRect.width / 2 : rect.width * 0.45)));
          const ly = Math.max(-1, Math.min(1, (heroEvt.clientY - cy) / Math.max(1, insideLogo ? lRect.height / 2 : rect.height * 0.45)));
          const maxTilt = insideLogo ? 14 : 7;

          logoCard.classList.add('is-tilting');
          logoCard.style.setProperty('--lry', `${(lx * maxTilt).toFixed(2)}deg`);
          logoCard.style.setProperty('--lrx', `${(-ly * maxTilt).toFixed(2)}deg`);
          logoCard.style.setProperty('--lgx', `${Math.max(0, Math.min(100, ((heroEvt.clientX - lRect.left) / Math.max(1, lRect.width)) * 100)).toFixed(1)}%`);
          logoCard.style.setProperty('--lgy', `${Math.max(0, Math.min(100, ((heroEvt.clientY - lRect.top) / Math.max(1, lRect.height)) * 100)).toFixed(1)}%`);
        }
      };

      heroEl.addEventListener('pointermove', (e) => {
        heroEvt = e;
        if (!heroRaf) heroRaf = window.requestAnimationFrame(updateHeroFx);
      }, { passive: true });

      heroEl.addEventListener('pointerleave', () => {
        heroEvt = null;
        if (heroRaf) {
          window.cancelAnimationFrame(heroRaf);
          heroRaf = 0;
        }
        heroEl.classList.remove('is-hovering');
        heroEl.style.setProperty('--px', '0');
        heroEl.style.setProperty('--py', '0');
        if (logoCard) {
          logoCard.classList.remove('is-tilting');
          logoCard.style.setProperty('--lrx', '0deg');
          logoCard.style.setProperty('--lry', '0deg');
          logoCard.style.setProperty('--lgx', '50%');
          logoCard.style.setProperty('--lgy', '35%');
        }
      });
    }

    // 2. Spotlight & 3D micro-tilt on cards
    document.querySelectorAll('.mini-card, .spec-item, .role-panel, .download-card, .step-mini').forEach((card) => {
      let cardRaf = 0;
      let cardEvt = null;

      const updateCard = () => {
        cardRaf = 0;
        if (!cardEvt) return;
        const rect = card.getBoundingClientRect();
        const x = cardEvt.clientX - rect.left;
        const y = cardEvt.clientY - rect.top;
        const nx = x / Math.max(1, rect.width);
        const ny = y / Math.max(1, rect.height);
        const rx = (0.5 - ny) * 6;
        const ry = (nx - 0.5) * 6;

        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      };

      card.addEventListener('pointermove', (e) => {
        cardEvt = e;
        if (!cardRaf) cardRaf = window.requestAnimationFrame(updateCard);
      }, { passive: true });

      card.addEventListener('pointerleave', () => {
        cardEvt = null;
        if (cardRaf) {
          window.cancelAnimationFrame(cardRaf);
          cardRaf = 0;
        }
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });

    // 3. Magnetic CTA buttons (subtle max ±5px pull)
    document.querySelectorAll('.btn-primary, .btn-lg').forEach((btn) => {
      let btnRaf = 0;
      let btnEvt = null;

      const updateBtn = () => {
        btnRaf = 0;
        if (!btnEvt) return;
        const rect = btn.getBoundingClientRect();
        const dx = (btnEvt.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (btnEvt.clientY - (rect.top + rect.height / 2)) * 0.18;
        const bx = Math.max(-5, Math.min(5, dx));
        const by = Math.max(-5, Math.min(5, dy));
        btn.style.setProperty('--bx', `${bx.toFixed(2)}px`);
        btn.style.setProperty('--by', `${by.toFixed(2)}px`);
      };

      btn.addEventListener('pointermove', (e) => {
        btnEvt = e;
        if (!btnRaf) btnRaf = window.requestAnimationFrame(updateBtn);
      }, { passive: true });

      btn.addEventListener('pointerleave', () => {
        btnEvt = null;
        if (btnRaf) {
          window.cancelAnimationFrame(btnRaf);
          btnRaf = 0;
        }
        btn.style.setProperty('--bx', '0px');
        btn.style.setProperty('--by', '0px');
      });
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

  /* ---------- Autonomous closed 4-step Architecture Graph Loop + Firewall Toggle ---------- */
  const archPanel = document.getElementById('arch-graph-panel');
  const archSteps = Array.from(document.querySelectorAll('[data-arch-step]'));
  const archDesc = document.getElementById('arch-phase-desc');
  const loopBtn = document.getElementById('arch-loop-toggle');
  const loopLabel = document.getElementById('arch-loop-label');
  const loopIcon = document.getElementById('arch-loop-icon');
  const fwBtn = document.getElementById('arch-fw-toggle');
  const fwLabel = document.getElementById('arch-fw-label');
  const fwPill = document.getElementById('arch-fw-pill');

  if (archPanel && archSteps.length > 0) {
    const LOOP_MS = 3800;
    const PAUSE_ICON = '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>';
    const PLAY_ICON = '<polygon points="6 4 20 12 6 20 6 4"/>';
    archPanel.style.setProperty('--loop-ms', `${LOOP_MS}ms`);

    let fwOn = false;
    let curIdx = 0;
    let remaining = LOOP_MS;
    let startedAt = 0;
    let manualPaused = false;
    let timerId = null;

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    const syncLoopBtn = () => {
      archPanel.classList.toggle('is-paused', manualPaused);
      if (loopBtn) {
        loopBtn.classList.toggle('is-paused', manualPaused);
        loopBtn.setAttribute('aria-pressed', String(manualPaused));
      }
      if (loopLabel) loopLabel.textContent = manualPaused ? i18n.loopPlay : i18n.loopPause;
      if (loopIcon) loopIcon.innerHTML = manualPaused ? PLAY_ICON : PAUSE_ICON;
    };

    const clearTimer = () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    const scheduleNext = () => {
      clearTimer();
      if (manualPaused || document.hidden) return;
      startedAt = performance.now();
      timerId = window.setTimeout(() => {
        applyPhase((curIdx + 1) % i18n.phases.length);
      }, remaining);
    };

    const applyPhase = (rawIdx) => {
      curIdx = Math.max(0, Math.min(i18n.phases.length - 1, Number(rawIdx) || 0));
      const p = i18n.phases[curIdx];
      const relayInUse = fwOn && (curIdx === 0 || curIdx === 2);

      archPanel.dataset.phase = String(curIdx);
      archPanel.dataset.firewall = fwOn ? 'on' : 'off';

      archSteps.forEach((btn) => {
        btn.classList.remove('is-ticking');
        const active = Number(btn.dataset.archStep) === curIdx;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (!manualPaused) {
        // Force reflow so the bottom progress bar cleanly restarts from 0%
        void archPanel.offsetWidth;
        const activeBtn = archSteps.find((b) => Number(b.dataset.archStep) === curIdx);
        if (activeBtn) activeBtn.classList.add('is-ticking');
      }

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

      remaining = LOOP_MS;
      startedAt = 0;
      scheduleNext();
    };

    archSteps.forEach((btn) => btn.addEventListener('click', () => applyPhase(btn.dataset.archStep)));

    if (loopBtn) {
      loopBtn.addEventListener('click', () => {
        manualPaused = !manualPaused;
        if (manualPaused) {
          if (startedAt) remaining = Math.max(250, remaining - (performance.now() - startedAt));
          clearTimer();
          startedAt = 0;
          syncLoopBtn();
        } else {
          syncLoopBtn();
          const activeBtn = archSteps.find((b) => Number(b.dataset.archStep) === curIdx);
          if (activeBtn && !activeBtn.classList.contains('is-ticking')) {
            void archPanel.offsetWidth;
            activeBtn.classList.add('is-ticking');
          }
          scheduleNext();
        }
      });
    }

    if (fwBtn) {
      fwBtn.addEventListener('click', () => {
        fwOn = !fwOn;
        if (fwOn && (curIdx === 1 || curIdx === 3)) {
          curIdx = curIdx === 1 ? 2 : 0;
        }
        applyPhase(curIdx);
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (startedAt && !manualPaused) {
          remaining = Math.max(250, remaining - (performance.now() - startedAt));
          startedAt = 0;
        }
        clearTimer();
      } else if (!manualPaused) {
        scheduleNext();
      }
    });

    syncLoopBtn();
    applyPhase(0);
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
