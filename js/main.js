/* ═══════════════════════════════════════════════════════════
   AppManageSphere — Main JavaScript
═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─────────────────────────────────────────────────────────
     1. NAVBAR — scroll shadow + hamburger
  ───────────────────────────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  const burger = document.getElementById('burger');
  const mobNav = document.getElementById('mobNav');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    mobNav.classList.toggle('open');
    document.body.style.overflow = mobNav.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile nav on link click
  mobNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('open');
    mobNav.classList.remove('open');
    document.body.style.overflow = '';
  }));

  // Close on outside click
  document.addEventListener('click', e => {
    if (mobNav.classList.contains('open') &&
        !mobNav.contains(e.target) && !burger.contains(e.target)) {
      burger.classList.remove('open');
      mobNav.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  /* ─────────────────────────────────────────────────────────
     2. HERO CAROUSEL
  ───────────────────────────────────────────────────────── */
  const SLIDE_DURATION = 5500; // ms per slide
  const track    = document.getElementById('carouselTrack');
  const dots     = document.querySelectorAll('.c-dot');
  const progress = document.getElementById('cProgress');
  const counter  = document.getElementById('cCounter');
  const prevBtn  = document.getElementById('cPrev');
  const nextBtn  = document.getElementById('cNext');
  const TOTAL    = track ? track.querySelectorAll('.carousel-slide').length : 0;

  let current = 0;
  let autoTimer = null;
  let progressTimer = null;
  let progressStart = null;
  let progressVal = 0;
  let paused = false;

  function goTo(i, dir) {
    current = ((i % TOTAL) + TOTAL) % TOTAL;
    if (track) track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, idx) => d.classList.toggle('on', idx === current));
    if (counter) {
      counter.innerHTML = `<span>${String(current + 1).padStart(2,'0')}</span> / ${String(TOTAL).padStart(2,'0')}`;
    }
    resetProgress();
  }

  function startProgress() {
    if (!progress) return;
    progressStart = performance.now() - (progressVal * SLIDE_DURATION);
    cancelAnimationFrame(progressTimer);
    function tick(now) {
      if (paused) return;
      const elapsed = now - progressStart;
      progressVal = Math.min(elapsed / SLIDE_DURATION, 1);
      progress.style.width = (progressVal * 100) + '%';
      if (progressVal < 1) {
        progressTimer = requestAnimationFrame(tick);
      }
    }
    progressTimer = requestAnimationFrame(tick);
  }

  function resetProgress() {
    progressVal = 0;
    if (progress) {
      progress.style.transition = 'none';
      progress.style.width = '0%';
    }
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => goTo(current + 1), SLIDE_DURATION);
    startProgress();
  }

  if (TOTAL > 0) {
    goTo(0);
    resetProgress();

    prevBtn.addEventListener('click', () => goTo(current - 1));
    nextBtn.addEventListener('click', () => goTo(current + 1));
    dots.forEach(d => d.addEventListener('click', () => goTo(+d.dataset.i)));

    // Touch / swipe
    let touchX = 0;
    const heroEl = document.getElementById('heroSection');
    if (heroEl) {
      heroEl.addEventListener('touchstart', e => {
        touchX = e.touches[0].clientX;
        paused = true;
      }, { passive: true });
      heroEl.addEventListener('touchend', e => {
        const diff = touchX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) goTo(current + (diff > 0 ? 1 : -1));
        paused = false;
        startProgress();
      }, { passive: true });
    }

    // Pause on hover
    if (heroEl) {
      heroEl.addEventListener('mouseenter', () => { paused = true; clearTimeout(autoTimer); });
      heroEl.addEventListener('mouseleave', () => {
        paused = false;
        clearTimeout(autoTimer);
        autoTimer = setTimeout(() => goTo(current + 1), SLIDE_DURATION);
        startProgress();
      });
    }
  }

  /* ─────────────────────────────────────────────────────────
     3. TESTIMONIALS SLIDER
  ───────────────────────────────────────────────────────── */
  const tTrack  = document.getElementById('tTrack');
  const tDots   = document.querySelectorAll('.t-dot');
  const tPrev   = document.getElementById('tPrev');
  const tNext   = document.getElementById('tNext');
  let ti = 0;
  let tTimer;

  function perView() { return window.innerWidth < 820 ? 1 : 2; }

  function tGoTo(i) {
    if (!tTrack) return;
    const cards = tTrack.querySelectorAll('.t-card');
    const max   = cards.length - perView();
    ti = Math.max(0, Math.min(i, max));
    const w = cards[0] ? cards[0].offsetWidth + 20 : 0;
    tTrack.style.transform = `translateX(-${ti * w}px)`;
    tDots.forEach((d, idx) => d.classList.toggle('on', idx === ti));
  }

  function tAuto() {
    clearInterval(tTimer);
    tTimer = setInterval(() => {
      const cards = tTrack ? tTrack.querySelectorAll('.t-card') : [];
      const max   = cards.length - perView();
      tGoTo(ti >= max ? 0 : ti + 1);
    }, 4200);
  }

  if (tTrack) {
    tPrev.addEventListener('click', () => { tGoTo(ti - 1); tAuto(); });
    tNext.addEventListener('click', () => { tGoTo(ti + 1); tAuto(); });
    tDots.forEach(d => d.addEventListener('click', () => { tGoTo(+d.dataset.i); tAuto(); }));
    window.addEventListener('resize', () => tGoTo(ti), { passive: true });
    tAuto();
  }

  /* ─────────────────────────────────────────────────────────
     4. COUNTER ANIMATION
  ───────────────────────────────────────────────────────── */
  const counted = new WeakSet();

  function animateCount(el) {
    if (counted.has(el)) return;
    counted.add(el);
    const target = +el.dataset.count;
    const dur    = 1800;
    const fps    = 60;
    const inc    = target / (dur / (1000 / fps));
    let val = 0;
    const id = setInterval(() => {
      val += inc;
      if (val >= target) { val = target; clearInterval(id); }
      el.textContent = Math.floor(val);
    }, 1000 / fps);
  }

  /* ─────────────────────────────────────────────────────────
     5. INTERSECTION OBSERVER — reveal + counters
  ───────────────────────────────────────────────────────── */
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('in');
      el.querySelectorAll('[data-count]').forEach(animateCount);
      io.unobserve(el);
    });
  }, { threshold: 0.12 });

  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  // Stats bar counters
  const statsBar = document.querySelector('.stats-bar');
  if (statsBar) {
    const sio = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.querySelectorAll('[data-count]').forEach(animateCount);
        sio.unobserve(entry.target);
      });
    }, { threshold: 0.25 });
    sio.observe(statsBar);
  }

  /* ─────────────────────────────────────────────────────────
     6. ACTIVE NAV LINK on scroll
  ───────────────────────────────────────────────────────── */
  const sections = document.querySelectorAll('section[id]');
  const navAs    = document.querySelectorAll('.nav-links a, .mob-nav a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 100) current = sec.id;
    });
    navAs.forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });
  }, { passive: true });

})();
