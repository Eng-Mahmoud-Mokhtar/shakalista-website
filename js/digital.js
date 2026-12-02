/* =========================================================
   Shakalista: digital marketing page
   - 3D device scene: follows the mouse, floats gently,
     and turns a little as the page scrolls.
   - Story section: the phone screen changes with each step.
   ========================================================= */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 3D scene ---------- */
  const scene = document.querySelector('[data-dg-scene]');
  const rig = scene?.querySelector('.dg-rig');
  if (scene && rig && !reduce) {
    let mx = 0; let my = 0; let cx = 0; let cy = 0; let scroll = 0; let visible = true; let frame = 0;
    if (fine) {
      window.addEventListener('pointermove', event => {
        mx = event.clientX / window.innerWidth - 0.5;
        my = event.clientY / window.innerHeight - 0.5;
      }, { passive: true });
    }
    window.addEventListener('scroll', () => {
      const r = scene.getBoundingClientRect();
      scroll = Math.max(-1, Math.min(1, -r.top / Math.max(1, r.height)));
    }, { passive: true });
    const tick = time => {
      frame = 0;
      if (!visible || document.hidden) return;
      cx += (mx - cx) * 0.06;
      cy += (my - cy) * 0.06;
      const float = Math.sin(time / 1400) * 6;
      rig.style.transform = `translateY(${float - scroll * 40}px) rotateX(${8 - cy * 10 + scroll * 10}deg) rotateY(${-16 + cx * 18 - scroll * 12}deg)`;
      rig.style.setProperty('--px', cx.toFixed(3));
      rig.style.setProperty('--py', cy.toFixed(3));
      frame = requestAnimationFrame(tick);
    };
    const start = () => { if (!frame) frame = requestAnimationFrame(tick); };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); }).observe(scene);
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
    scene.classList.add('is-live');
    start();
  }

  /* ---------- story: phone screen follows the step in view ---------- */
  const screens = [...document.querySelectorAll('.dg-story-device [data-step]')];
  const steps = [...document.querySelectorAll('.dg-step[data-step]')];
  if (screens.length && steps.length && 'IntersectionObserver' in window) {
    const show = i => {
      screens.forEach(node => node.classList.toggle('is-on', node.dataset.step === String(i)));
      steps.forEach(step => step.classList.toggle('is-on', step.dataset.step === String(i)));
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) show(entry.target.dataset.step); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(step => observer.observe(step));
    show(0);
  }
})();

/* ---------- Service videos: load and play only while on screen ---------- */
(() => {
  const videos = [...document.querySelectorAll('video.ed-video[data-src]')];
  if (!videos.length) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
  const setLabels = () => {
    const ar = document.body.classList.contains('ar');
    videos.forEach(v => v.setAttribute('aria-label', ar ? v.dataset.labelAr : v.dataset.labelEn));
  };
  setLabels();
  new MutationObserver(setLabels).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  if (calm || !('IntersectionObserver' in window)) return; // posters stay as still images
  const io = new IntersectionObserver(entries => entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting) {
      if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; }
      v.play().then(() => v.classList.add('is-playing')).catch(() => {});
    } else v.pause();
  }), { rootMargin: '120px 0px', threshold: 0.2 });
  videos.forEach(v => io.observe(v));
  document.addEventListener('visibilitychange', () => {
    videos.forEach(v => { if (document.hidden) v.pause(); });
  });
})();

/* ---------- Service devices tilt toward the mouse, like the banner ---------- */
(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('[data-dev]').forEach(fig => {
    const rig = fig.querySelector('.dev-rig');
    const zone = fig.closest('.ed') || fig;
    if (!rig) return;
    zone.addEventListener('pointermove', event => {
      const r = fig.getBoundingClientRect();
      const x = (event.clientX - r.left) / r.width - 0.5;
      const y = (event.clientY - r.top) / r.height - 0.5;
      fig.classList.add('is-tilting');
      // the AI office screen carries small text: keep its tilt gentle so it stays readable
      const k = fig.classList.contains('aio-device') ? 0.3 : 1;
      rig.style.transform = `rotateX(${(6 - y * 12) * k}deg) rotateY(${x * 22 * k}deg) translateY(-6px)`;
    });
    zone.addEventListener('pointerleave', () => { fig.classList.remove('is-tilting'); rig.style.transform = ''; });
  });
})();

/* ---------- Home hero: kinetic headline + layered scene ----------
   1. The headline is split into masked words (again after a language switch).
   2. The entrance plays once the intro loader is gone (.is-go).
   3. Layers drift with the mouse at their own depth; devices tilt slightly.
   4. Everything pauses while the hero is off screen. */
(() => {
  const hero = document.querySelector('[data-hc]');
  if (!hero) return;
  const title = hero.querySelector('.hc-title');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const split = () => {
    let n = 0;
    title.querySelectorAll('[data-split]').forEach(host => {
      const words = host.textContent.trim().split(/\s+/);
      host.textContent = '';
      words.forEach((word, i) => {
        const mask = document.createElement('span');
        mask.className = i === words.length - 1 ? 'hc-w hc-key' : 'hc-w';
        const inner = document.createElement('span');
        inner.className = 'hc-wi';
        inner.textContent = word;
        inner.style.setProperty('--i', n++);
        mask.appendChild(inner);
        host.appendChild(mask);
        if (i < words.length - 1) host.appendChild(document.createTextNode(' '));
      });
    });
    hero.classList.add('is-split');
  };
  split();
  // main.js rewrites the text when the language changes: split it again.
  let lang = document.body.classList.contains('ar');
  new MutationObserver(() => {
    const now = document.body.classList.contains('ar');
    if (now !== lang) { lang = now; split(); }
  }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // entrance waits for the first-visit intro to leave
  const go = () => requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-go')));
  const intro = document.getElementById('intro');
  if (intro && !intro.classList.contains('is-done')) {
    const watch = new MutationObserver(() => {
      if (intro.classList.contains('is-done')) { watch.disconnect(); go(); }
    });
    watch.observe(intro, { attributes: true, attributeFilter: ['class'] });
    setTimeout(go, 3200);
  } else go();

  // depth parallax
  const layers = [...hero.querySelectorAll('.hc-l[data-depth]')].map(el => ({ el, d: parseFloat(el.dataset.depth), tilt: el.hasAttribute('data-tilt') }));
  let mx = 0; let my = 0; let cx = 0; let cy = 0; let sy = 0; let raf = 0; let visible = true;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches && window.innerWidth > 1024;
  function tick() {
    raf = 0;
    cx += (mx - cx) * 0.07;
    cy += (my - cy) * 0.07;
    layers.forEach(({ el, d, tilt }) => {
      let t = `translate3d(${(-cx * 46 * d).toFixed(2)}px, ${(-cy * 30 * d - sy * d * 0.18).toFixed(2)}px, 0)`;
      if (tilt) t += ` rotateY(${(cx * 9).toFixed(2)}deg) rotateX(${(-cy * 7).toFixed(2)}deg)`;
      el.style.transform = t;
    });
    if (visible && (Math.abs(mx - cx) > 0.0008 || Math.abs(my - cy) > 0.0008)) start();
  }
  function start() { if (!raf && visible) raf = requestAnimationFrame(tick); }
  if (!calm && fine) {
    window.addEventListener('pointermove', event => {
      mx = event.clientX / window.innerWidth - 0.5;
      my = event.clientY / window.innerHeight - 0.5;
      start();
    }, { passive: true });
    window.addEventListener('scroll', () => { sy = Math.min(window.scrollY, window.innerHeight); start(); }, { passive: true });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      hero.classList.toggle('is-paused', !visible);
      if (visible) start();
    }).observe(hero);
  }
  document.addEventListener('visibilitychange', () => hero.classList.toggle('is-paused', document.hidden || !visible));
})();

/* ---------- Home "three worlds": the panel under the mouse (or keyboard focus) opens ---------- */
(() => {
  const deck = document.querySelector('[data-w3-deck]');
  if (!deck) return;
  const panels = [...deck.querySelectorAll('.w3p')];
  const open = panel => panels.forEach(p => p.classList.toggle('is-on', p === panel));
  panels.forEach(panel => {
    panel.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') open(panel); });
    panel.addEventListener('focus', () => open(panel));
  });
})();

/* ---------- Contact form: emailed to the team inbox (WhatsApp as fallback) ---------- */
(() => {
  const form = document.querySelector('[data-ct-form]');
  if (!form) return;
  const ar = () => document.body.classList.contains('ar');
  const $ = name => form.elements[name];
  const number = (window.SKM_CONFIG && window.SKM_CONFIG.whatsappNumber) || '201006089554';

  // A journey request from the travel map arrives as query parameters.
  const q = new URLSearchParams(location.search);
  if (q.has('destinations') || q.has('name')) {
    ['name', 'email', 'phone'].forEach(k => { if (q.get(k)) $(k).value = q.get(k); });
    const list = window.SKM_DESTINATIONS || [];
    const nameOf = id => { const d = list.find(x => x.id === id); return d ? (ar() ? d.name.ar : d.name.en) : id; };
    const ids = (q.get('destinations') || '').split(',').filter(Boolean);
    const nights = (q.get('nights') || '').split(',');
    const lines = [];
    if (ids.length) {
      const stops = ids.map((id, i) => nights[i] ? `${nameOf(id)} (${ar() ? 'عدد الليالي' : 'nights'}: ${nights[i]})` : nameOf(id));
      lines.push(`${ar() ? 'طلب رحلة' : 'Journey request'}: ${stops.join(ar() ? '، ' : ', ')}`);
    }
    if (q.get('date')) lines.push(`${ar() ? 'تاريخ السفر' : 'Travel date'}: ${q.get('date')}`);
    if (q.get('adults') || q.get('children')) lines.push(`${ar() ? 'البالغون' : 'Adults'}: ${q.get('adults') || 0} · ${ar() ? 'الأطفال' : 'Children'}: ${q.get('children') || 0}`);
    if (q.get('message')) lines.push(q.get('message'));
    $('message').value = lines.join('\n');
    // the service list is filled by main.js; pick travel once it exists
    const pickTravel = () => { const o = [...$('service').options].find(x => x.value === 'Travel & Tourism'); if (o) $('service').value = o.value; };
    pickTravel(); setTimeout(pickTravel, 0);
  }

  const err = form.querySelector('.ct-err');
  const fail = (field, en, arMsg) => {
    err.textContent = ar() ? arMsg : en; err.hidden = false;
    field.setAttribute('aria-invalid', 'true'); field.focus();
  };
  form.addEventListener('input', event => { event.target.removeAttribute('aria-invalid'); err.hidden = true; });
  const inbox = window.SKM_CONFIG && window.SKM_CONFIG.contactEmail;
  const sendBtn = form.querySelector('.ct-send');
  const status = form.querySelector('.ct-status');
  const tt = (en, arMsg) => (ar() ? arMsg : en);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (form.elements._honey && form.elements._honey.value) return; // bots
    const name = $('name').value.trim(); const email = $('email').value.trim();
    const phone = $('phone').value.trim(); const message = $('message').value.trim();
    if (!name) return fail($('name'), 'Please write your name.', 'من فضلك اكتب اسمك.');
    if (!email && !phone) return fail($('email'), 'Please add an email or a phone number so we can reply.', 'من فضلك أضف بريدًا إلكترونيًا أو رقم هاتف لنرد عليك.');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail($('email'), 'Please check your email address.', 'من فضلك تأكد من البريد الإلكتروني.');
    if (!message) return fail($('message'), 'Please write your message.', 'من فضلك اكتب رسالتك.');
    const service = $('service').selectedOptions[0]?.textContent || '';
    const waText = [tt('Hello Shakalista,', 'مرحبًا شكليستا،'), `${tt('Name', 'الاسم')}: ${name}`, email && `${tt('Email', 'البريد')}: ${email}`,
      phone && `${tt('Phone', 'الهاتف')}: ${phone}`, service && `${tt('Service', 'الخدمة')}: ${service}`, '', message].filter(x => x || x === '').join('\n');
    const waHref = `https://wa.me/${number}?text=${encodeURIComponent(waText)}`;
    if (!inbox) { window.open(waHref, '_blank', 'noopener'); return; }

    const label = sendBtn.innerHTML;
    sendBtn.disabled = true;
    sendBtn.textContent = tt('Sending…', 'جارٍ الإرسال…');
    status.hidden = true; status.className = 'ct-status';
    const payload = {
      _subject: `رسالة جديدة من موقع شكليستا — ${name}${service ? ` · ${service}` : ''}`,
      _template: 'table',
      _captcha: 'false',
      'الاسم / Name': name,
      'البريد / Email': email || '—',
      'الهاتف / Phone': phone || '—',
      'الخدمة / Service': service || '—',
      'الرسالة / Message': message,
      'لغة الزائر / Language': ar() ? 'العربية' : 'English',
      'الوقت / Sent at': new Date().toLocaleString('en-GB', { timeZone: 'Africa/Cairo' }) + ' (Cairo)'
    };
    if (email) { payload.email = email; payload._replyto = email; }
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(inbox)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) === 'false') throw new Error(data.message || res.status);
      form.reset();
      status.classList.add('is-ok');
      status.textContent = tt('Thank you! Your message reached our team. We will reply very soon.', 'شكرًا لك! وصلت رسالتك إلى فريقنا، وسنرد عليك قريبًا جدًا.');
    } catch (e) {
      status.classList.add('is-bad');
      status.innerHTML = '';
      status.append(tt('We could not send your message right now. ', 'تعذّر إرسال رسالتك الآن. '));
      const a = document.createElement('a');
      a.href = waHref; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = tt('Send it on WhatsApp instead', 'أرسلها عبر واتساب بدلًا من ذلك');
      status.append(a);
    } finally {
      status.hidden = false;
      sendBtn.disabled = false; sendBtn.innerHTML = label;
    }
  });
})();

/* ---------- Story hero: the three phones pass their stories along, calmly ---------- */
(() => {
  const scene = document.querySelector('[data-stx-scene]');
  if (!scene) return;
  const screens = [...scene.querySelectorAll('[data-stx]')];
  const STEP = 4500;
  let turn = 0; let timer = 0;
  const show = () => {
    screens.forEach(screen => {
      // all three stories move one screen along, in order
      const k = (Number(screen.dataset.stx) + turn) % 3;
      screen.querySelectorAll('.stx-layer').forEach(layer => layer.classList.toggle('is-on', Number(layer.dataset.k) === k));
      screen.classList.toggle('is-white', k === 1);
      screen.querySelectorAll('.stx-bars i').forEach((bar, i) => {
        bar.classList.remove('run');
        bar.classList.toggle('done', i < k);
      });
      const bar = screen.querySelectorAll('.stx-bars i')[k];
      if (bar) { void bar.offsetWidth; bar.classList.add('run'); }
    });
  };
  show();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  scene.style.setProperty('--stx-t', `${STEP}ms`);
  const tick = () => { turn = (turn + 1) % 3; show(); };
  const play = () => { if (!timer) timer = setInterval(tick, STEP); };
  const stop = () => { clearInterval(timer); timer = 0; };
  const hero = scene.closest('[data-hc]') || scene;
  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible && !document.hidden ? play() : stop(); }).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden || !visible ? stop() : play()));
  play();
})();

/* ---------- Our work: the AI office plays a real request, step by step ---------- */
(() => {
  const office = document.querySelector('[data-aio]');
  if (!office) return;
  const agents = Object.fromEntries([...office.querySelectorAll('[data-agent]')].map(a => [a.dataset.agent, a]));
  const pcs = Object.fromEntries([...office.querySelectorAll('[data-pc]')].map(p => [p.dataset.pc, p]));
  const loads = Object.fromEntries([...office.querySelectorAll('[data-load]')].map(l => [l.dataset.load, l]));
  const kpi = Object.fromEntries([...office.querySelectorAll('[data-kpi]')].map(k => [k.dataset.kpi, k]));
  const feed = office.querySelector('.ao-feed');
  const tpl = [...office.querySelectorAll('.ao-tpl li')];
  // background work keeps marketing busy; the trip request moves through the office
  const plan = [
    { say: 0, work: ['cs', 'mkt'] },
    { say: 1, done: ['cs'], work: ['ceo', 'mkt'] },
    { say: 2, done: ['cs', 'ceo'], work: ['tour', 'mkt'] },
    { say: 3, done: ['cs', 'ceo', 'tour'], work: ['fl', 'ops'] },
    { say: 4, done: ['cs', 'ceo', 'tour', 'fl', 'ops'], work: ['acc', 'mkt'] },
    { say: 5, done: ['cs', 'ceo', 'tour', 'fl', 'ops', 'acc'], work: ['sales'] },
    { say: 6, done: ['cs', 'fl', 'ops', 'acc'], meet: ['ceo', 'tour', 'sales'], work: ['mkt'] },
    { say: 7, done: ['cs', 'fl', 'ops', 'acc', 'tour', 'sales'], wait: ['ceo'], approval: true },
    { say: 8, done: ['cs', 'fl', 'ops', 'acc', 'tour', 'sales', 'ceo'], approved: true, finished: true }
  ];
  const holds = [2200, 2000, 2200, 2200, 2000, 2200, 3200, 3400, 3000];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ar = () => document.body.classList.contains('ar');
  const num = n => (ar() ? String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(n));
  const busy = Object.fromEntries(Object.keys(agents).map(k => [k, 10 + Math.round(Math.random() * 15)]));
  let doneToday = 14; let i = 0; let timer = 0; let visible = false;
  const setKpi = (k, v) => {
    if (kpi[k].dataset.v === String(v)) return;
    kpi[k].dataset.v = String(v); kpi[k].textContent = num(v);
    const box = kpi[k].parentElement; box.classList.remove('is-bump'); void box.offsetWidth; box.classList.add('is-bump');
  };
  const say = k => {
    feed.prepend(tpl[k].cloneNode(true));
    while (feed.children.length > 3) feed.lastElementChild.remove();
  };
  const show = (n, quiet) => {
    const s = plan[n];
    Object.entries(agents).forEach(([key, a]) => {
      ['work', 'wait', 'done', 'meet'].forEach(state => a.classList.toggle(`is-${state}`, (s[state] || []).includes(key)));
      const working = (s.work || []).includes(key) || (s.meet || []).includes(key);
      pcs[key].classList.toggle('is-on', (s.work || []).includes(key));
      pcs[key].classList.toggle('is-wait', (s.wait || []).includes(key));
      busy[key] = working ? Math.min(96, busy[key] + 22 + Math.round(Math.random() * 14)) : Math.max(8, busy[key] - 9);
      loads[key].style.setProperty('--w', `${busy[key]}%`);
      loads[key].classList.toggle('is-work', working);
    });
    if (s.finished) doneToday += 1;
    setKpi('people', Object.keys(agents).length);
    setKpi('working', (s.work || []).length + (s.meet || []).length);
    setKpi('waiting', s.approval ? 1 : 0);
    setKpi('done', doneToday);
    office.classList.toggle('is-approval', Boolean(s.approval));
    office.classList.toggle('is-approved', Boolean(s.approved));
    if (!quiet) say(s.say);
  };
  const tick = () => {
    if (i === 0) feed.replaceChildren();
    show(i);
    timer = setTimeout(tick, holds[i]);
    i = (i + 1) % plan.length;
  };
  if (reduce) { [0, 3, 5].forEach(k => say(k)); show(7, true); say(7); return; }
  const start = () => { if (!timer && visible) tick(); };
  const stop = () => { clearTimeout(timer); timer = 0; };
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; visible ? start() : stop(); }, { threshold: .2 }).observe(office);
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
  // keep the numbers in the right script when the language switches
  new MutationObserver(() => Object.values(kpi).forEach(k => { if (k.dataset.v) k.textContent = num(k.dataset.v); }))
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  show(0, true);
})();

/* ---------- AI office tour: the laptop walks through every part of the system ---------- */
(() => {
  const office = document.querySelector('[data-aio]');
  if (!office) return;
  const order = [['office', 11000], ['employees', 7500], ['meetings', 9000], ['approvals', 7500], ['reports', 8000]];
  const views = Object.fromEntries([...office.querySelectorAll('[data-view]')].map(v => [v.dataset.view, v]));
  const tabs = [...office.querySelectorAll('[data-tab]')];
  const caps = [...office.querySelectorAll('[data-cap]')];
  const dots = [...office.querySelectorAll('[data-dot]')];
  const box = office.querySelector('.ao-caps');
  let i = 0; let timer = 0; let visible = false;
  const go = n => {
    const [key, ms] = order[n];
    Object.entries(views).forEach(([k, v]) => v.classList.toggle('is-on', k === key));
    tabs.forEach(t => t.classList.toggle('is-on', t.dataset.tab === key));
    caps.forEach(c => c.classList.toggle('is-on', c.dataset.cap === key));
    dots.forEach(d => d.classList.toggle('is-on', d.dataset.dot === key));
    box.style.setProperty('--t', `${ms}ms`);
    box.classList.remove('is-run'); void box.offsetWidth; box.classList.add('is-run');
    timer = setTimeout(() => { i = (n + 1) % order.length; go(i); }, ms);
  };
  const start = () => { if (!timer && visible) go(i); };
  const stop = () => { clearTimeout(timer); timer = 0; box.classList.remove('is-run'); };
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; visible ? start() : stop(); }, { threshold: .2 }).observe(office);
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
})();
