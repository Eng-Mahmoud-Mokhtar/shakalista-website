/* =========================================================
   Shakalista motion layer
   GSAP ScrollTrigger effects that follow native scrolling
   (nothing pins, hijacks or smooths the scroll): word reveals,
   scroll-lit text, parallax, expanding image, card reveals,
   a drawn timeline and a gentle card tilt.
   Runs after main.js; everything is optional and the page
   stays fully usable without it.
   ========================================================= */
(() => {
  const root = document.documentElement;
  const body = document.body;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = Boolean(window.gsap && window.ScrollTrigger);
  const isAr = () => body.classList.contains('ar');
  document.getElementById('curtain')?.remove();

  if (reduce || !hasGsap) {
    root.classList.remove('motion');
    return;
  }
  root.classList.add('motion', 'motion-ready');

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false });

  /* ---------- Scroll progress bar ---------- */
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  body.append(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

  /* ---------- Word splitting (keeps Arabic words whole) ---------- */
  function splitWords(el) {
    const text = el.textContent;
    const fragment = document.createDocumentFragment();
    text.split(/(\s+)/).forEach(part => {
      if (!part) return;
      if (/^\s+$/.test(part)) { fragment.append(' '); return; }
      const word = document.createElement('span');
      word.className = 'sw';
      word.textContent = part;
      fragment.append(word);
    });
    el.replaceChildren(fragment);
    return el.querySelectorAll('.sw');
  }

  /* ---------- Headline reveal ----------
     Only headings that start below the fold animate. Anything already on
     screen when the page opens stays exactly as first painted, so a page
     never flashes or re-draws its title. */
  const belowFold = el => el.getBoundingClientRect().top > window.innerHeight;
  const revealTargets = [...document.querySelectorAll('h1 [data-en][data-ar], h2 [data-en][data-ar]')]
    .filter(el => !el.closest('.tvx-copy, .hero, .ph') && belowFold(el));
  revealTargets.forEach(el => {
    splitWords(el);
    el.classList.add('reveal-pending');
    ScrollTrigger.create({
      trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.fromTo(el.querySelectorAll('.sw'), { opacity: 0, yPercent: 40 }, {
        opacity: 1, yPercent: 0, duration: 0.9, ease: 'expo.out', stagger: 0.06, clearProps: 'transform',
        onStart: () => el.classList.remove('reveal-pending')
      })
    });
  });

  /* ---------- Scroll-scrubbed paragraphs ---------- */
  const scrubTweens = new Map();
  function buildScrub(el) {
    scrubTweens.get(el)?.kill();
    const words = splitWords(el.matches('[data-en]') ? el : (el.querySelector('[data-en]') || el));
    scrubTweens.set(el, gsap.to(words, {
      opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 50%', scrub: true }
    }));
  }
  const scrubTargets = [...document.querySelectorAll('.scrub')].filter(el => el.getBoundingClientRect().top > window.innerHeight);
  scrubTargets.forEach(buildScrub);

  /* ---------- Keep effects in sync with the language switch ---------- */
  if (typeof window.applyLanguage === 'function') {
    const previousApply = window.applyLanguage;
    window.applyLanguage = function (ar) {
      previousApply(ar);
      revealTargets.forEach(el => splitWords(el));
      scrubTargets.forEach(buildScrub);
      requestAnimationFrame(() => ScrollTrigger.refresh());
    };
  }

  /* ---------- Hero and page-header scroll parallax ---------- */
  const hero = document.querySelector('.hero');
  if (hero) {
    gsap.to(hero.querySelector('.in'), {
      yPercent: -22, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
    });
  }
  document.querySelectorAll('.ph').forEach(header => {
    gsap.to(header.querySelector('.wrap'), {
      yPercent: -30, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: header, start: 'top top', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- Image parallax ---------- */
  document.querySelectorAll('.home-photo img, .stack-media img').forEach(img => {
    img.classList.add('px-img');
    gsap.fromTo(img, { yPercent: -7, scale: 1.16 }, {
      yPercent: 7, scale: 1.16, ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- Marquee leans with scroll speed ---------- */
  const marquee = document.querySelector('.marq');
  if (marquee) {
    const skew = gsap.quickTo(marquee, 'skewX', { duration: 0.5, ease: 'power3.out' });
    ScrollTrigger.create({
      onUpdate: self => skew(gsap.utils.clamp(-12, 12, self.getVelocity() / -260))
    });
    ScrollTrigger.addEventListener('scrollEnd', () => skew(0));
  }

  /* ---------- Travel: image expands to full screen ---------- */
  document.querySelectorAll('.tvx').forEach(tvx => {
    const stage = tvx.querySelector('.tvx-stage');
    const media = tvx.querySelector('.tvx-media');
    const image = media?.querySelector('img');
    const copy = tvx.querySelector('.tvx-copy');
    const narrow = () => window.innerWidth < 640;
    const startClip = () => (narrow() ? 'inset(18% 8% 18% 8% round 18px)' : 'inset(14% 18% 14% 18% round 18px)');
    // Expands while the section scrolls into view; scrolling is never held.
    gsap.timeline({
      scrollTrigger: { trigger: stage, start: 'top 95%', end: 'top 5%', scrub: true, invalidateOnRefresh: true }
    })
      .fromTo(media, { clipPath: startClip }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', duration: 1 }, 0)
      .fromTo(image, { scale: 1.22 }, { scale: 1, ease: 'none', duration: 1 }, 0);
    gsap.fromTo(copy, { opacity: 0, y: 50 }, {
      opacity: 1, y: 0, duration: 1.1, ease: 'expo.out',
      scrollTrigger: { trigger: stage, start: 'top 45%', once: true }
    });
  });

  /* ---------- Travel cards rise in as they enter ---------- */
  document.querySelectorAll('.stack-card').forEach(card => {
    gsap.fromTo(card, { opacity: 0, y: 60 }, {
      opacity: 1, y: 0, duration: 1, ease: 'expo.out',
      scrollTrigger: { trigger: card, start: 'top 88%', once: true }
    });
  });

  /* ---------- Story timeline draws with the scroll ---------- */
  document.querySelectorAll('.tl').forEach(timeline => {
    const line = document.createElement('span');
    line.className = 'tl-line';
    line.setAttribute('aria-hidden', 'true');
    timeline.prepend(line);
    gsap.to(line, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: timeline, start: 'top 70%', end: 'bottom 60%', scrub: true } });
    timeline.querySelectorAll('.ev').forEach(event => {
      ScrollTrigger.create({ trigger: event, start: 'top 68%', onToggle: self => event.classList.toggle('is-lit', self.isActive || self.progress === 1), end: 'bottom -9999' });
    });
  });

  /* ---------- Gentle 3D tilt on cards (mouse only) ---------- */
  if (fine) {
    document.querySelectorAll('.card, .dsx-card, .memory-card, .contact-card').forEach(card => {
      card.addEventListener('pointerenter', () => { card.style.transition = 'border-color .4s ease, box-shadow .4s ease, opacity .6s ease'; });
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, { rotateY: x * 5, rotateX: -y * 5, y: -4, transformPerspective: 1100, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      });
      card.addEventListener('pointerleave', () => {
        gsap.to(card, { rotateY: 0, rotateX: 0, y: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
      });
    });
  }

  /* Recalculate once fonts and late images have settled */
  window.addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
