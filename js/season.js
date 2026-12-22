/* =========================================================
   Shakalista seasonal engine. Settings: js/season-config.js
   Loaded in <head> so the season is known before the page paints:
   - picks the live campaign (or ?season=<id> / ?season=off)
   - sets html.season-on + the campaign colours
   - adds the garland, the snow, the ✦ effects switch and the
     countdown, and on the home page the seasonal hero
   - exposes window.SHK_SEASON for the travel page
   ========================================================= */
(() => {
  const root = document.documentElement;
  const CFG = window.SHK_SEASON_CONFIG || { campaigns: [] };
  const campaigns = CFG.campaigns || [];

  // ---------- which campaign is live ----------
  let pick = new URLSearchParams(location.search).get('season');
  try {
    if (pick) sessionStorage.setItem('shk-season', pick); else pick = sessionStorage.getItem('shk-season');
  } catch (e) { /* private mode */ }
  const now = Date.now();
  const live = c => c.enabled !== false && now >= Date.parse(c.start) && now <= Date.parse(c.end);
  let active = null;
  if (pick !== 'off') active = campaigns.find(c => pick && c.id === pick) || campaigns.find(live) || null;

  // ---------- helpers shared with the travel page ----------
  const esc = v => String(v ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const isAr = () => root.lang === 'ar';
  const tr = o => (o ? (isAr() ? o.ar : o.en) : '');
  // a bilingual span: main.js swaps its text when the language changes
  const L = o => (o ? `<span data-en="${esc(o.en)}" data-ar="${esc(o.ar)}">${esc(tr(o))}</span>` : '');
  const T = (en, ar) => ({ en, ar });
  const langFns = [];
  const onLang = fn => langFns.push(fn);
  new MutationObserver(() => langFns.forEach(fn => fn())).observe(root, { attributes: true, attributeFilter: ['lang'] });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- countdown ----------
  const UNITS = [['d', T('Days', 'يوم')], ['h', T('Hours', 'ساعة')], ['m', T('Minutes', 'دقيقة')], ['s', T('Seconds', 'ثانية')]];
  const countdownHTML = () => {
    const cd = active && active.countdown;
    if (!cd || Date.parse(cd.target) <= Date.now()) return '';
    return `<div class="sz-count" data-sz-count role="timer" aria-live="off"><span class="sz-count-label">${L(cd.label)}</span><div class="sz-count-grid">${
      UNITS.map(([k, lab]) => `<div><b data-u="${k}">00</b>${L(lab)}</div>`).join('')}</div></div>`;
  };
  const tickCountdowns = () => {
    const els = document.querySelectorAll('[data-sz-count]');
    if (!els.length || !active.countdown) return;
    const left = Date.parse(active.countdown.target) - Date.now();
    if (left <= 0) { els.forEach(el => el.remove()); return; } // after New Year the clock goes, the campaign stays
    const t = Math.floor(left / 1000);
    const v = { d: Math.floor(t / 86400), h: Math.floor(t / 3600) % 24, m: Math.floor(t / 60) % 60, s: t % 60 };
    els.forEach(el => el.querySelectorAll('[data-u]').forEach(b => { b.textContent = String(v[b.dataset.u]).padStart(2, '0'); }));
  };

  window.SHK_SEASON = { active, esc, isAr, tr, L, T, onLang, countdownHTML, reduced };
  if (!active) return;

  // ---------- switch the theme on before the first paint ----------
  root.classList.add('season-on', `season-${active.id}`);
  const c = active.colors || {};
  [['deep', c.deep], ['gold', c.gold], ['red', c.red], ['ivory', c.ivory]].forEach(([k, v]) => { if (v) root.style.setProperty(`--sz-${k}`, v); });
  let fxOn = true;
  try { fxOn = localStorage.getItem('shk-fx') !== 'off'; } catch (e) { /* private mode */ }
  const fx = active.effects || {};
  if (!fxOn) root.classList.add('fx-off');
  if (fx.decorations === false) root.classList.add('no-deco');

  document.addEventListener('DOMContentLoaded', () => {
    const nav = document.querySelector('nav');

    // ---------- garland along the menu bar ----------
    let garland = null;
    if (nav && fx.decorations !== false) {
      garland = document.createElement('div');
      garland.className = 'sz-garland';
      garland.setAttribute('aria-hidden', 'true');
      nav.append(garland);
      const draw = () => {
        const w = nav.clientWidth; const step = w < 700 ? 72 : 96; const n = Math.max(3, Math.round(w / step)); const sw = w / n;
        let wire = 'M0 3'; let parts = '';
        for (let i = 0; i < n; i++) {
          const x = i * sw; const mid = x + sw / 2;
          wire += ` Q${mid} 19 ${x + sw} 3`;
          parts += `<circle class="sz-bulb" cx="${mid.toFixed(1)}" cy="11.5" r="2.3" style="animation-delay:${((i % 5) * 0.55).toFixed(2)}s"/>`;
          // a small evergreen sprig with a red berry where two swags meet
          parts += `<g class="sz-sprig" transform="translate(${(x + sw).toFixed(1)} 3)"><path d="M0 0 l-7 -2.5 M0 0 l7 -2.5 M0 0 l-5 3 M0 0 l5 3"/><circle r="1.6"/></g>`;
        }
        garland.innerHTML = `<svg viewBox="0 0 ${w} 22" preserveAspectRatio="none"><path class="sz-wire" d="${wire}"/>${parts}</svg>`;
      };
      draw();
      let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 160); });
    }

    // ---------- snowfall (light: one canvas, ≤ 70 flakes, paused when hidden) ----------
    const canvas = document.createElement('canvas');
    canvas.className = 'sz-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    const ctx = canvas.getContext('2d');
    let flakes = []; let raf = 0; let W = 0; let H = 0;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      flakes = Array.from({ length: Math.round(Math.min(70, Math.max(26, W / 22))) }, () => {
        const z = Math.random();
        return { x: Math.random() * W, y: Math.random() * H, r: .7 + z * 1.9, vy: .18 + z * .6, sw: Math.random() * 6.3, vs: .004 + Math.random() * .009, a: .2 + z * .5, g: Math.random() < .25 };
      });
    };
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      for (const f of flakes) {
        f.y += f.vy; f.sw += f.vs; f.x += Math.sin(f.sw) * .3;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        ctx.globalAlpha = f.a; ctx.fillStyle = f.g ? (c.gold || '#D4AF37') : (c.ivory || '#FFF8EE');
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    const snowWanted = () => fx.snow !== false && fxOn && !reduced && !document.hidden;
    const startSnow = () => { if (!raf && snowWanted()) { size(); raf = requestAnimationFrame(tick); } };
    const stopSnow = () => { cancelAnimationFrame(raf); raf = 0; ctx.clearRect(0, 0, W, H); };
    let st; addEventListener('resize', () => { clearTimeout(st); st = setTimeout(() => { if (raf) size(); }, 200); });
    document.addEventListener('visibilitychange', () => (document.hidden ? stopSnow() : startSnow()));
    // start after the intro screen so the first paint stays quick
    setTimeout(startSnow, 600);

    // ---------- ✦ effects switch ----------
    const sw = document.createElement('button');
    sw.type = 'button';
    sw.className = 'sz-fx';
    sw.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></svg>';
    const paintSwitch = () => {
      const label = fxOn ? tr(T('Turn festive effects off', 'إيقاف المؤثرات الاحتفالية')) : tr(T('Turn festive effects on', 'تشغيل المؤثرات الاحتفالية'));
      sw.setAttribute('aria-pressed', String(fxOn)); sw.setAttribute('aria-label', label); sw.title = label;
    };
    sw.addEventListener('click', () => {
      fxOn = !fxOn;
      try { localStorage.setItem('shk-fx', fxOn ? 'on' : 'off'); } catch (e) { /* private mode */ }
      root.classList.toggle('fx-off', !fxOn);
      fxOn ? startSnow() : stopSnow();
      paintSwitch();
    });
    paintSwitch(); onLang(paintSwitch);
    document.body.append(sw);

    // ---------- home: seasonal hero in place of the usual one ----------
    const hero = active.hero;
    const usual = document.querySelector('.hm-hero');
    if (hero && usual) {
      const sec = document.createElement('section');
      sec.className = 'sz-hero';
      sec.setAttribute('aria-labelledby', 'sz-hero-title');
      sec.innerHTML = `
<div class="sz-hero-bg" aria-hidden="true"><img src="${esc(hero.image)}" alt="" width="1600" height="1067" fetchpriority="high" decoding="async"></div>
<div class="sz-hero-glow" aria-hidden="true"></div>
<div class="wrap sz-hero-in">
  <div class="sz-hero-copy">
    <span class="sz-badge"><i aria-hidden="true"></i>${L(hero.badge)}</span>
    <h1 id="sz-hero-title">${L(hero.title)}</h1>
    <p class="sz-hero-sub">${L(hero.subtitle)}</p>
    <div class="sz-hero-cta"><a class="btn fill" href="${esc(hero.primary.href)}">${L(hero.primary.label)}</a><a class="btn sz-ghost" href="${esc(hero.secondary.href)}">${L(hero.secondary.label)}</a></div>
    ${countdownHTML()}
  </div>
</div>
${hero.highlights ? `<ul class="sz-hero-hl">${hero.highlights.map(h => `<li><a href="${esc(h.href)}">${L(h.label)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></li>`).join('')}</ul>` : ''}`;
      usual.before(sec);
      usual.hidden = true;
    }

    tickCountdowns();
    if (document.querySelector('[data-sz-count]')) setInterval(tickCountdowns, 1000);
    window.SHK_SEASON.tickCountdowns = tickCountdowns;
  });
})();
