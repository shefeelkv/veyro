/**
 * VEYRO DIGITAL SOLUTIONS — MOTION & ANIMATION CONTROLLER
 * Modular animation layer (GSAP + ScrollTrigger + Lenis).
 * Phase 1: Session-once Preloader, Navbar Slide-Down & Hero Line Reveal.
 * Phase 2: Lenis Smooth Scroll, Scroll Progress, Headings, Cards, Timeline, Parallax & Counters.
 * Phase 3: Magnetic Buttons, 3D Card Tilt + Border Glow, Desktop Cursor, Floating Mockup & Particles.
 */

(function () {
  'use strict';

  const PRELOADER_KEY = 'veyro_preloader_seen';
  const mq = (q) => window.matchMedia && window.matchMedia(q).matches;
  const reducedMotion = mq('(prefers-reduced-motion: reduce)');
  const finePointer = mq('(hover: hover) and (pointer: fine)');

  /* --- PHASE 1: OPENING & HERO REVEAL --- */
  function splitHeadlineIntoLines(heading) {
    if (!heading) return [];
    const raw = heading.textContent.replace(/\s+/g, ' ').trim();
    if (!raw) return [];
    heading.setAttribute('aria-label', raw);

    const words = raw.split(' ');
    heading.textContent = '';
    const spans = words.map((w, i) => {
      const s = document.createElement('span');
      s.style.display = 'inline-block';
      s.textContent = w;
      heading.appendChild(s);
      if (i < words.length - 1) heading.appendChild(document.createTextNode(' '));
      return s;
    });

    const lines = [];
    let cur = [], top = null;
    spans.forEach((s) => {
      const t = Math.round(s.offsetTop);
      if (top === null || Math.abs(t - top) <= 4) {
        cur.push(s.textContent);
        if (top === null) top = t;
      } else {
        lines.push(cur.join(' '));
        cur = [s.textContent];
        top = t;
      }
    });
    if (cur.length) lines.push(cur.join(' '));

    heading.textContent = '';
    return lines.map((txt, i) => {
      const mask = document.createElement('span');
      mask.className = 'hero-line-mask';
      mask.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.className = 'hero-line-inner';
      inner.textContent = txt;
      mask.appendChild(inner);
      heading.appendChild(mask);
      if (i < lines.length - 1) heading.appendChild(document.createTextNode(' '));
      return inner;
    });
  }

  function startHeroFloat(gsap) {
    const mock = document.querySelector('.hero-card-mock');
    if (mock) {
      gsap.to(mock, { y: -8, duration: 3.6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }
    const stage = document.querySelector('.hero-stage');
    if (stage && window.ScrollTrigger && window.innerWidth >= 1024) {
      gsap.to(stage, {
        y: -28,
        ease: 'none',
        scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
  }

  function playHeroEntrance(gsap, heading) {
    const nav = document.getElementById('mainNavbar');
    const badge = document.querySelector('.hero-badge-strip');
    const follow = ['.hero-desc', '.hero-cta-group', '.hero-features-pill-row', '.hero-stage']
      .map((s) => document.querySelector(s)).filter(Boolean);
    const lines = splitHeadlineIntoLines(heading);

    const tl = gsap.timeline({
      defaults: { ease: 'power3.out' },
      onComplete: () => {
        const lbl = heading && heading.getAttribute('aria-label');
        if (lbl) heading.textContent = lbl;
        gsap.set([nav, badge, ...follow].filter(Boolean), { clearProps: 'transform,opacity,willChange' });
        startHeroFloat(gsap);
      }
    });

    if (nav) tl.fromTo(nav, { y: -28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55 }, 0);
    if (badge) tl.fromTo(badge, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45 }, 0.1);
    if (lines.length) tl.fromTo(lines, { yPercent: 110, opacity: 0.01 }, { yPercent: 0, opacity: 1, duration: 0.7, stagger: 0.09, ease: 'power4.out' }, 0.18);
    if (follow.length) tl.fromTo(follow, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.08 }, 0.38);
  }

  function whenFontsReady(ms) {
    if (!document.fonts || !document.fonts.ready) return Promise.resolve();
    return Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, ms))]);
  }

  function initOpeningAnimation(gsap) {
    const html = document.documentElement;
    const pre = document.getElementById('veyroPreloader');
    const logo = pre ? pre.querySelector('.preloader-logo') : null;
    const bar = document.getElementById('preloaderProgressBar');
    const heading = document.querySelector('.hero-title');

    if (!html.classList.contains('preloader-active') || !pre) {
      if (pre) pre.style.display = 'none';
      whenFontsReady(350).then(() => playHeroEntrance(gsap, heading));
      return;
    }

    try { sessionStorage.setItem(PRELOADER_KEY, '1'); } catch (e) {}

    const master = gsap.timeline();
    if (logo) master.fromTo(logo, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'power3.out' }, 0);
    if (bar) master.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.85, ease: 'power2.inOut' }, 0.1);
    master.to([logo, bar ? bar.parentElement : null].filter(Boolean), { opacity: 0, y: -12, duration: 0.25, ease: 'power2.in' }, 0.95);
    master.to(pre, {
      yPercent: -100,
      duration: 0.55,
      ease: 'power3.inOut',
      onComplete: () => { html.classList.remove('preloader-active'); pre.style.display = 'none'; }
    }, 1.05);
    master.call(() => whenFontsReady(200).then(() => playHeroEntrance(gsap, heading)), null, 1.25);
  }

  /* --- PHASE 2: LENIS + SCROLLTRIGGER --- */
  function initScrollAnimations(gsap, ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    if (typeof window.Lenis !== 'undefined') {
      const lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
      window.__veyroLenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);

      document.addEventListener('click', (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link || link.id === 'backToTopBtn') return;
        const href = link.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { offset: href === '#home' ? 0 : -70 });
      });
    }

    const pBar = document.getElementById('scrollProgressBar');
    if (pBar) {
      gsap.to(pBar, {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.15 }
      });
    }

    gsap.utils.toArray('.section-header').forEach((hdr) => {
      gsap.from(hdr, {
        y: 28, opacity: 0, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: hdr, start: 'top 86%', once: true }
      });
    });

    const isDesk = window.innerWidth >= 768;
    ['#about .why-grid', '.services-grid', '#why-us .why-grid', '.clients-showcase-grid', '.reviews-grid'].forEach((sel) => {
      const wrap = document.querySelector(sel);
      if (!wrap) return;
      Array.from(wrap.children).forEach((card, i) => {
        const dir = isDesk ? i % 3 : 0;
        gsap.from(card, {
          opacity: 0, y: dir === 0 ? 34 : 18, x: dir === 1 ? -26 : dir === 2 ? 26 : 0,
          duration: 0.65, delay: (i % 4) * 0.08, ease: 'power3.out', clearProps: 'transform,opacity',
          scrollTrigger: { trigger: wrap, start: 'top 90%', once: true }
        });
      });
    });

    // Sticky Scroll Storytelling Process (vertical line draw + active readout sync)
    const timeline = document.querySelector('.process-timeline');
    const fill = document.getElementById('processTimelineFill');
    const steps = gsap.utils.toArray('.process-step-card');
    const readoutIdx = document.getElementById('processReadoutIndex');
    const readoutName = document.getElementById('processReadoutName');
    const readoutBar = document.getElementById('processReadoutBar');

    if (timeline && fill && steps.length) {
      const updateProcessStep = (activeIndex) => {
        const clamped = Math.max(0, Math.min(steps.length - 1, activeIndex));
        steps.forEach((step, idx) => {
          step.classList.toggle('is-step-active', idx <= clamped);
          step.classList.toggle('is-step-current', idx === clamped);
        });
        const currentStep = steps[clamped];
        if (currentStep && readoutIdx && readoutName) {
          readoutIdx.textContent = `${currentStep.getAttribute('data-step-index') || `0${clamped + 1}`} / 0${steps.length}`;
          readoutName.textContent = currentStep.getAttribute('data-step-title') || '';
        }
        if (readoutBar) {
          readoutBar.style.transform = `scaleX(${(clamped + 1) / steps.length})`;
        }
      };

      updateProcessStep(0);

      gsap.fromTo(fill, { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timeline,
          start: 'top 68%',
          end: 'bottom 68%',
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            const activeIdx = p >= 0.85 ? 3 : p >= 0.56 ? 2 : p >= 0.24 ? 1 : 0;
            updateProcessStep(activeIdx);
          }
        }
      });

      steps.forEach((step, idx) => {
        gsap.from(step, {
          opacity: 0,
          y: 28,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: step,
            start: 'top 86%',
            once: true
          }
        });

        ScrollTrigger.create({
          trigger: step,
          start: 'top 58%',
          end: 'bottom 42%',
          onEnter: () => updateProcessStep(idx),
          onEnterBack: () => updateProcessStep(idx)
        });
      });

      ScrollTrigger.refresh();
    }

    // Our Work clip-path reveal, scale-in & image parallax
    const pCards = gsap.utils.toArray('.portfolio-card');
    if (pCards.length) {
      gsap.from(pCards, {
        scale: 0.95, y: 26, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: '.portfolio-grid', start: 'top 86%', once: true }
      });
      pCards.forEach((card) => {
        const box = card.querySelector('.portfolio-img-box');
        if (box) {
          gsap.fromTo(box, { clipPath: 'inset(10% 0% 0% 0%)' }, {
            clipPath: 'inset(0% 0% 0% 0%)', duration: 0.85, ease: 'power4.out', clearProps: 'clipPath',
            scrollTrigger: { trigger: card, start: 'top 86%', once: true }
          });
        }
        const img = card.querySelector('.portfolio-img');
        if (!img) return;
        const pid = card.getAttribute('data-project');
        const isGraphic = pid === 'dental-house-brand' || pid === 'ats-cv' || pid === 'wedding-invite' || pid === 'elewon-web';
        gsap.fromTo(img, { yPercent: isGraphic ? -2.5 : -4.5, scale: isGraphic ? 1 : 1.05 }, {
          yPercent: isGraphic ? 2.5 : 4.5, scale: isGraphic ? 1 : 1.05, ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true }
        });
      });
    }

    // Counters (preserve exact target text)
    const countTo = (el, end, fmt, trig) => {
      const st = { v: 0 };
      gsap.to(st, { v: end, duration: 1.1, ease: 'power2.out', onUpdate: () => { el.textContent = fmt(st.v); }, scrollTrigger: { trigger: trig || el, start: 'top 90%', once: true } });
    };
    document.querySelectorAll('.why-stat-num[data-count-to]').forEach((el) => {
      const end = parseFloat(el.getAttribute('data-count-to'));
      const pad = parseInt(el.getAttribute('data-pad') || '0', 10);
      const dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const sfx = el.getAttribute('data-suffix') || '';
      if (!isNaN(end)) {
        countTo(el, end, (v) => (dec ? v.toFixed(dec) : String(Math.round(v)).padStart(pad, '0')) + sfx, '.why-stats-grid');
      }
    });
    const mv = document.querySelector('.metric-chip-val');
    if (mv && mv.textContent.trim() === '100%') countTo(mv, 100, (v) => `${Math.round(v)}%`, '.hero-metric-chips');
    document.querySelectorAll('.rating-badge').forEach((b) => { if (b.textContent.includes('5.0')) countTo(b, 5.0, (v) => `${v.toFixed(1)} Client Rating`, b); });
    document.querySelectorAll('.process-step-num').forEach((n) => { const t = parseInt(n.textContent.trim(), 10); if (!isNaN(t)) countTo(n, t, (v) => String(Math.round(v)).padStart(2, '0'), n); });
    document.querySelectorAll('.service-number').forEach((n) => {
      const parts = n.textContent.split('/');
      const t = parseInt(parts[0], 10);
      if (!isNaN(t) && parts[1]) countTo(n, t, (v) => `${String(Math.round(v)).padStart(2, '0')} /${parts[1]}`, n);
    });
  }

  /* --- PHASE 3: MICRO-INTERACTIONS, CURSOR & HERO PARTICLES --- */
  function initMicroInteractions(gsap) {
    if (!finePointer) return;

    // Magnetic hover on primary/secondary buttons
    document.querySelectorAll('.btn, .floating-whatsapp-btn').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.3, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.3, ease: 'power3.out' });
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.16);
        yTo((e.clientY - r.top - r.height / 2) * 0.16);
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.45)' });
      });
    });

    // 3D Card Tilt + Mouse-tracked border-gradient glow
    document.querySelectorAll('.service-card, .why-card, .client-feature-card, .review-card, .portfolio-card, .process-step-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        gsap.to(card, {
          rotateY: (px - 0.5) * 6,
          rotateX: (0.5 - py) * 6,
          transformPerspective: 900,
          duration: 0.35,
          ease: 'power2.out'
        });
      });
      card.addEventListener('mouseleave', () => {
        gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.45, ease: 'power3.out', clearProps: 'transform' });
      });
    });

    // Desktop-only smooth cursor follower
    const cursor = document.getElementById('veyroCursor');
    if (cursor && window.innerWidth >= 992) {
      document.documentElement.classList.add('has-custom-cursor');
      const cx = gsap.quickTo(cursor, 'x', { duration: 0.18, ease: 'power3.out' });
      const cy = gsap.quickTo(cursor, 'y', { duration: 0.18, ease: 'power3.out' });
      window.addEventListener('mousemove', (e) => {
        cursor.classList.add('is-visible');
        cx(e.clientX);
        cy(e.clientY);
        const onWork = Boolean(e.target.closest('.portfolio-card'));
        cursor.classList.toggle('is-view', onWork);
        cursor.classList.toggle('is-hovering', !onWork && Boolean(e.target.closest('a, button, .service-card, .client-feature-card')));
      }, { passive: true });
      document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
    }
  }

  function initHeroParticles() {
    const canvas = document.getElementById('heroParticles');
    if (!canvas || window.innerWidth < 768) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0, h = 0, raf = null, active = true;
    const pts = Array.from({ length: 22 }, () => ({
      x: Math.random(), y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00025, vy: (Math.random() - 0.5) * 0.00025,
      r: 1 + Math.random() * 1.3
    }));

    const resize = () => {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const draw = () => {
      if (!active) return;
      ctx.clearRect(0, 0, w, h);
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const dotClr = isDark ? 'rgba(246,245,242,0.22)' : 'rgba(11,11,12,0.16)';
      const lineBase = isDark ? '246,245,242' : '26,75,255';
      pts.forEach((p, i) => {
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
        const px = p.x * w, py = p.y * h;
        ctx.fillStyle = dotClr;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const dx = px - q.x * w, dy = py - q.y * h;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.strokeStyle = `rgba(${lineBase},${((1 - dist / 130) * 0.08).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(q.x * w, q.y * h);
            ctx.stroke();
          }
        }
      });
      raf = requestAnimationFrame(draw);
    };

    new IntersectionObserver((entries) => {
      active = entries[0].isIntersecting;
      if (active && !raf) raf = requestAnimationFrame(draw);
      else if (!active && raf) { cancelAnimationFrame(raf); raf = null; }
    }).observe(canvas);
    raf = requestAnimationFrame(draw);
  }

  /* --- BOOTSTRAP --- */
  document.addEventListener('DOMContentLoaded', () => {
    const html = document.documentElement;
    const pre = document.getElementById('veyroPreloader');
    if (reducedMotion || typeof window.gsap === 'undefined') {
      html.classList.remove('preloader-active');
      if (pre) pre.style.display = 'none';
      return;
    }
    const gsap = window.gsap;
    initOpeningAnimation(gsap);
    if (window.ScrollTrigger) initScrollAnimations(gsap, window.ScrollTrigger);
    initMicroInteractions(gsap);
    initHeroParticles();
  });
})();
