/* ==========================================================================
   Anas — Interactive Portfolio Engine
   Vanilla ES Module — Zero external runtime dependencies
   ========================================================================== */

const PROJECTS = [
  {
    id: 'better-everyday',
    title: '1% Better Everyday',
    kicker: 'Productivity · Local Storage',
    category: 'productivity',
    href: 'pp.html',
    image: '/src/assets/images/project_quantum_planner_1797999888312.jpg',
    imageAlt: 'Open linen-bound daily habit journal with brass fountain pen in golden window light',
    tech: 'HTML · CSS · LocalStorage',
    summary:
      'A warm parchment daily discipline planner built to track compounding daily habits, cold-mode streaks, and day-by-day completion logs directly in the browser.',
    highlights: [
      'Persistent start-date and daily offset tracking saved locally',
      'Cold-mode streak counter that updates automatically on save',
      'Day-by-day checklist archive with reset and history support',
      'Distraction-free serif typography designed for calm daily reviews',
    ],
  },
  {
    id: 'final-timetable',
    title: 'Final Timetable',
    kicker: 'Productivity · Audio & Timers',
    category: 'productivity',
    href: 'ui.html',
    image: '/src/assets/images/project_final_timetable_1797999887918.jpg',
    imageAlt: 'Matte-black mechanical desk clock resting on obsidian slate with brushed brass edge',
    tech: 'HTML · JS · Web Audio',
    summary:
      'A high-focus study timetable combining scheduled blocks, countdown timers, spoken reminders, milestone audio cues, and daily reward points.',
    highlights: [
      'Interactive task board with live daily and total reward points',
      'Custom milestone sound alerts at 50%, 70%, and 90% completion',
      'Built-in countdown timer with reminder audio notifications',
      'Notes workspace and confetti bursts when finishing key goals',
    ],
  },
  {
    id: 'code-breaker',
    title: 'Code Breaker',
    kicker: 'Media · Audio Visualizer',
    category: 'media',
    href: 'cold.html',
    image: '/src/assets/images/project_code_breaker_1797999888436.jpg',
    imageAlt: 'Minimalist matte-black vinyl turntable with brushed titanium tonearm under amber rim light',
    tech: 'HTML · Canvas · Audio API',
    summary:
      'A dark-glass audio deck and interactive music player featuring rotating cover artwork, reactive beat rings, real-time 2D visuals, and switchable color themes.',
    highlights: [
      'Real-time 2D audio visualizer layered behind frosted glass panels',
      'Animated rotating disc cover with pulsing concentric beat ring',
      'Switchable palette presets and responsive desktop/mobile layout',
      'Direct local audio file upload for instant personal playback',
    ],
  },
];

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Fast Intro Curtain
   -------------------------------------------------------------------------- */
function initIntroCurtain() {
  const curtain = document.getElementById('introCurtain');
  const markReady = () => document.body.classList.add('is-ready');

  if (!curtain || prefersReducedMotion) {
    if (curtain) curtain.classList.add('is-hidden');
    markReady();
    return;
  }

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    curtain.classList.add('is-done');
    markReady();
    setTimeout(() => curtain.classList.add('is-hidden'), 760);
  };

  curtain.addEventListener('click', finish);
  setTimeout(finish, 780);
}

/* --------------------------------------------------------------------------
   2. Ambient Magnetic Dot-Grid Canvas
   -------------------------------------------------------------------------- */
function initAmbientCanvas() {
  const canvas = document.getElementById('ambient-canvas');
  if (!canvas || prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let dots = [];
  let ripples = [];
  let pointer = { x: -9999, y: -9999, active: false };
  let scrollY = window.scrollY;
  let rafId = null;

  const buildGrid = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const spacing = width < 768 ? 52 : 64;
    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 2;
    dots = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        dots.push({
          baseX: c * spacing,
          baseY: r * spacing,
          x: c * spacing,
          y: r * spacing,
          vx: 0,
          vy: 0,
        });
      }
    }
  };

  const onPointerMove = (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
  };

  const onPointerLeave = () => {
    pointer.active = false;
  };

  const onClick = (e) => {
    if (e.target.closest('a, button, .modal-dialog, .project-card')) return;
    ripples.push({ x: e.clientX, y: e.clientY, r: 0, alpha: 0.42 });
  };

  const onScroll = () => {
    scrollY = window.scrollY;
  };

  let tick = 0;
  const draw = () => {
    tick += 0.014;
    ctx.clearRect(0, 0, width, height);

    // Update click ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 5.5;
      rp.alpha *= 0.94;
      if (rp.alpha < 0.015) {
        ripples.splice(i, 1);
      } else {
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(232, 177, 74, ${rp.alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    const influence = 155;
    const spacingOffset = scrollY * 0.08;
    const gridH = height + 128;

    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const wrappedBaseY = ((d.baseY - spacingOffset) % gridH + gridH) % gridH - 64;
      const wave = Math.sin(d.baseX * 0.008 + tick) * 3 + Math.cos(wrappedBaseY * 0.009 + tick * 0.8) * 3;
      const targetX = d.baseX;
      const targetY = wrappedBaseY + wave;

      // Magnetic repulsion around cursor
      let pushX = 0;
      let pushY = 0;
      let glow = 0;

      if (pointer.active) {
        const dx = d.x - pointer.x;
        const dy = d.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < influence && dist > 0.1) {
          const force = (1 - dist / influence);
          const angle = Math.atan2(dy, dx);
          pushX = Math.cos(angle) * force * 24;
          pushY = Math.sin(angle) * force * 24;
          glow = force;
        }
      }

      // Spring integration
      d.vx += (targetX + pushX - d.x) * 0.14;
      d.vy += (targetY + pushY - d.y) * 0.14;
      d.vx *= 0.76;
      d.vy *= 0.76;
      d.x += d.vx;
      d.y += d.vy;

      const radius = 1 + glow * 1.65;
      ctx.beginPath();
      ctx.arc(d.x, d.y, radius, 0, Math.PI * 2);
      if (glow > 0.08) {
        ctx.fillStyle = `rgba(232, 177, 74, ${0.14 + glow * 0.58})`;
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      }
      ctx.fill();
    }

    rafId = requestAnimationFrame(draw);
  };

  buildGrid();
  draw();

  window.addEventListener('resize', buildGrid);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('click', onClick);
  window.addEventListener('scroll', onScroll, { passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !rafId) {
      rafId = requestAnimationFrame(draw);
    }
  });
}

/* --------------------------------------------------------------------------
   3. Custom Magnetic Cursor (Desktop Fine Pointers Only)
   -------------------------------------------------------------------------- */
function initCursor() {
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring || prefersReducedMotion) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  let mx = 0;
  let my = 0;
  let rx = 0;
  let ry = 0;
  let active = false;

  const loop = () => {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    requestAnimationFrame(loop);
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      mx = e.clientX;
      my = e.clientY;
      if (!active) {
        active = true;
        rx = mx;
        ry = my;
        document.body.classList.add('cursor-active');
      }
    },
    { passive: true }
  );

  document.addEventListener('pointerleave', () => {
    active = false;
    document.body.classList.remove('cursor-active');
  });

  document.addEventListener('pointerover', (e) => {
    if (e.target.closest('a, button, .project-card, .social-row')) {
      ring.classList.add('is-hover');
    } else {
      ring.classList.remove('is-hover');
    }
  });

  loop();
}

/* --------------------------------------------------------------------------
   4. Hero Portrait 3D Tilt & Specular Sheen
   -------------------------------------------------------------------------- */
function initPortraitTilt() {
  const card = document.getElementById('portraitCard');
  if (!card || prefersReducedMotion) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 9;
    const rotateX = (0.5 - y) * 8;
    card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
  });

  card.addEventListener('pointerleave', () => {
    card.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });
}

/* --------------------------------------------------------------------------
   5. Header Scroll Progress, Scroll-Spy & Mobile Drawer
   -------------------------------------------------------------------------- */
function initNavigation() {
  const header = document.getElementById('siteHeader');
  const progress = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const menuBtn = document.getElementById('menuBtn');
  const drawer = document.getElementById('mobileDrawer');
  const backTop = document.getElementById('backTopBtn');

  const updateScroll = () => {
    const y = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progress) {
      progress.style.transform = `scaleX(${Math.min(1, Math.max(0, y / maxScroll))})`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
    }
  };

  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // Scroll spy for section links
  const sectionIds = ['work', 'about', 'focus', 'contact'];
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -48% 0px', threshold: 0 }
    );
    sections.forEach((sec) => spy.observe(sec));
  }

  // Mobile drawer toggle
  const setDrawer = (open) => {
    if (!drawer || !menuBtn) return;
    drawer.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      setDrawer(!drawer.classList.contains('is-open'));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawer(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawer(false);
      }
    });
  }

  if (backTop) {
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }
}

/* --------------------------------------------------------------------------
   6. Scroll Reveal Observer
   -------------------------------------------------------------------------- */
function initReveals() {
  const nodes = document.querySelectorAll('.reveal');
  if (!nodes.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    nodes.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  nodes.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   7. Project Filtering & Fullscreen Live-Preview Modal
   -------------------------------------------------------------------------- */
function initProjects() {
  const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
  const cards = Array.from(document.querySelectorAll('[data-project-card]'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      cards.forEach((card) => {
        const matches = target === 'all' || card.dataset.category === target;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // Modal wiring
  const backdrop = document.getElementById('projectModal');
  if (!backdrop) return;

  const modalTitle = document.getElementById('modalTitle');
  const modalMeta = document.getElementById('modalMeta');
  const modalImage = document.getElementById('modalImage');
  const modalSummary = document.getElementById('modalSummary');
  const modalHighlights = document.getElementById('modalHighlights');
  const modalOpenLink = document.getElementById('modalOpenLink');
  const modalPreviewSwitch = document.getElementById('modalPreviewSwitch');
  const modalOverview = document.getElementById('modalOverview');
  const modalPreviewPane = document.getElementById('modalPreviewPane');
  const previewIframe = document.getElementById('previewIframe');
  const modeBtns = Array.from(document.querySelectorAll('[data-modal-mode]'));
  const prevBtn = document.getElementById('modalPrev');
  const nextBtn = document.getElementById('modalNext');
  const closeBtn = document.getElementById('modalClose');

  let activeIndex = 0;
  let lastFocused = null;

  const setMode = (mode) => {
    const isLive = mode === 'live';
    modeBtns.forEach((b) => {
      const active = b.dataset.modalMode === mode;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });

    modalOverview.classList.toggle('is-hidden', isLive);
    modalPreviewPane.classList.toggle('is-active', isLive);

    if (isLive) {
      const proj = PROJECTS[activeIndex];
      if (previewIframe.getAttribute('src') !== proj.href) {
        previewIframe.setAttribute('src', proj.href);
        previewIframe.setAttribute('title', `${proj.title} live preview`);
      }
    }
  };

  const renderProject = (index) => {
    activeIndex = (index + PROJECTS.length) % PROJECTS.length;
    const proj = PROJECTS[activeIndex];

    modalTitle.textContent = proj.title;
    modalMeta.textContent = `${proj.kicker} · ${proj.tech}`;
    modalImage.style.display = '';
    modalImage.src = proj.image;
    modalImage.alt = proj.imageAlt;
    modalSummary.textContent = proj.summary;
    modalOpenLink.href = proj.href;

    modalHighlights.innerHTML = '';
    proj.highlights.forEach((text) => {
      const li = document.createElement('li');
      li.textContent = text;
      modalHighlights.appendChild(li);
    });

    // Reset iframe when switching project unless already in live preview
    if (modalPreviewPane.classList.contains('is-active')) {
      previewIframe.setAttribute('src', proj.href);
      previewIframe.setAttribute('title', `${proj.title} live preview`);
    } else {
      previewIframe.removeAttribute('src');
    }
  };

  const openModal = (projectId) => {
    const idx = PROJECTS.findIndex((p) => p.id === projectId);
    lastFocused = document.activeElement;
    setMode('overview');
    renderProject(idx >= 0 ? idx : 0);
    backdrop.classList.add('is-open');
    document.body.classList.add('modal-open');
    closeBtn?.focus();
  };

  const closeModal = () => {
    backdrop.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    previewIframe.removeAttribute('src');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  cards.forEach((card) => {
    card.addEventListener('click', () => openModal(card.dataset.projectId));
  });

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.dataset.modalMode));
  });

  modalPreviewSwitch?.addEventListener('click', () => setMode('live'));
  prevBtn?.addEventListener('click', () => renderProject(activeIndex - 1));
  nextBtn?.addEventListener('click', () => renderProject(activeIndex + 1));
  closeBtn?.addEventListener('click', closeModal);

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (!backdrop.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowLeft') renderProject(activeIndex - 1);
    if (e.key === 'ArrowRight') renderProject(activeIndex + 1);
  });
}

/* --------------------------------------------------------------------------
   8. Focus Chapters Accordion
   -------------------------------------------------------------------------- */
function initAccordion() {
  const items = Array.from(document.querySelectorAll('.focus-item'));
  items.forEach((item) => {
    const trigger = item.querySelector('.focus-trigger');
    if (!trigger) return;
    trigger.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      items.forEach((other) => {
        other.classList.remove('is-open');
        const otherBtn = other.querySelector('.focus-trigger');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
      });
      if (willOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* --------------------------------------------------------------------------
   9. Live Gujarat Time (Asia/Kolkata)
   -------------------------------------------------------------------------- */
function initLocalClock() {
  const clockEl = document.getElementById('localClock');
  if (!clockEl) return;

  const formatter = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const update = () => {
    clockEl.textContent = `${formatter.format(new Date())} IST`;
  };

  update();
  setInterval(update, 1000);
}

/* --------------------------------------------------------------------------
   10. Copy Helpers & Toast Feedback (No window.alert)
   -------------------------------------------------------------------------- */
function initCopyButtons() {
  const toast = document.getElementById('toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2400);
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        // Fallback copy for restricted iframe clipboard contexts
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      showToast(`Copied ${value}`);
    });
  });
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initIntroCurtain();
  initAmbientCanvas();
  initCursor();
  initPortraitTilt();
  initNavigation();
  initReveals();
  initProjects();
  initAccordion();
  initLocalClock();
  initCopyButtons();
});
