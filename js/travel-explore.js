/* =========================================================
   Travel page sections built from data:
   - Holiday packages + filters + booking / WhatsApp request  (season only)
   - Featured holiday destinations, linked to the map         (season only)
   - Explore Egypt by governorate (27), linked to the map     (always)
   - Experiences: Nile, desert, Red Sea, culture, family,
     private tours, airport transfers                         (always)
   Data: js/season-config.js, js/governorates.js, js/destinations.js
   ========================================================= */
(() => {
  const S = window.SHK_SEASON;
  const mapSec = document.querySelector('[data-skm]');
  if (!S || !mapSec) return;
  const { active, esc, tr, L, T, onLang } = S;
  const DESTS = window.SKM_DESTINATIONS || [];
  const byDest = Object.fromEntries(DESTS.map(d => [d.id, d]));
  const GOVS = window.SHK_GOVERNORATES || [];
  const REGIONS = window.SHK_REGIONS || {};
  const byGov = Object.fromEntries(GOVS.map(g => [g.id, g]));
  const CFG = window.SKM_CONFIG || {};
  const waNumber = CFG.whatsappNumber || '';
  const bookingUrl = (CFG.booking && CFG.booking.url) || 'contact';
  const packages = (active && active.packages) || [];

  // map destinations that belong to a governorate (matched by name)
  const govDests = g => DESTS.filter(d => d.gov && d.gov.en === g.name.en).map(d => d.id);
  const govName = id => (id === 'egypt' ? T('Across Egypt', 'في أنحاء مصر') : (byGov[id] ? byGov[id].name : null));

  const BADGES = {
    christmas: T('Christmas Special', 'عرض الكريسماس'),
    newyear: T('New Year 2027', 'رأس السنة 2027'),
    winter: T('Winter Escape', 'هروب شتوي'),
    holiday: T('Holiday Experience', 'تجربة الأعياد'),
  };
  const TYPES = {
    nile: T('Nile cruises', 'رحلات النيل'),
    desert: T('Desert adventures', 'مغامرات الصحراء'),
    redsea: T('Red Sea holidays', 'عطلات البحر الأحمر'),
    culture: T('Cultural & historical tours', 'جولات ثقافية وتاريخية'),
    family: T('Family experiences', 'تجارب عائلية'),
    private: T('Private tours', 'جولات خاصة'),
    transfer: T('Airport transfers', 'الاستقبال والتنقلات'),
  };
  const BASIS = { person: T('per person', 'للفرد'), group: T('per group', 'للمجموعة'), private: T('private tour', 'جولة خاصة') };
  const AVAIL = {
    available: T('Available', 'متاح'), limited: T('Limited places', 'أماكن محدودة'), full: T('Fully booked', 'مكتمل'),
  };
  const ICON = {
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.6a8.4 8.4 0 0 1-12.4 7.4L3 20.3l1.4-4.4A8.4 8.4 0 1 1 20 11.6z"/><path d="M8.6 8.4c.3 2.9 2.4 5.5 5.6 6.6l1.3-1.3-1.9-1.1-.8.8c-1-.5-2-1.5-2.5-2.5l.8-.8-1.1-1.9z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/></svg>',
  };
  const contactHref = ({ dests = [], message = '', date = '', adults = '', children = '' }) => {
    const q = new URLSearchParams({ destinations: dests.join(',') });
    if (date) q.set('date', date);
    if (adults) q.set('adults', adults);
    if (children) q.set('children', children);
    if (message) q.set('message', message);
    q.set('lang', S.isAr() ? 'ar' : 'en');
    return `${bookingUrl}?${q.toString()}#form`;
  };
  const toMap = (ids, open) => {
    mapSec.scrollIntoView({ behavior: S.reduced ? 'auto' : 'smooth', block: 'start' });
    const SKM = window.SKM; if (!SKM) return;
    SKM.highlight && SKM.highlight(ids.length > 1 ? ids : []);
    setTimeout(() => { if (open && ids.length === 1) SKM.open(ids[0]); else SKM.focus && SKM.focus(ids); }, S.reduced ? 0 : 650);
    mapFilterOn(ids.length > 1);
  };

  /* =========================================================
     1 · HOLIDAY PACKAGES (season only)
     ========================================================= */
  let pkgGrid = null;
  if (active && packages.length) {
    const t = active.travel || {};
    const hasDuration = packages.some(p => p.duration && p.duration.days);
    const hasPrice = packages.some(p => p.price && p.price.from);
    const govsUsed = [...new Set(packages.map(p => p.gov))].filter(g => govName(g));
    const typesUsed = Object.keys(TYPES).filter(k => packages.some(p => (p.types || []).includes(k)));

    const sec = document.createElement('section');
    sec.className = 'sz-sec sz-pkgs';
    sec.id = 'holidays';
    sec.setAttribute('aria-labelledby', 'sz-pkgs-title');
    sec.innerHTML = `<div class="wrap">
  <header class="sz-head">
    <div><div class="kicker">${L(t.kicker)}</div><h2 id="sz-pkgs-title">${L(t.title)}</h2><p>${L(t.intro)}</p></div>
    ${S.countdownHTML()}
  </header>
  <div class="sz-filters" role="group">
    <label class="sz-field"><span>${L(T('Destination', 'الوجهة'))}</span><select data-f="gov"></select></label>
    <label class="sz-field"><span>${L(T('Experience', 'نوع التجربة'))}</span><select data-f="type"></select></label>
    ${hasDuration ? `<label class="sz-field"><span>${L(T('Duration', 'المدة'))}</span><select data-f="dur"></select></label>` : ''}
    ${hasPrice ? `<label class="sz-field"><span>${L(T('Price', 'السعر'))}</span><select data-f="sort"></select></label><div class="sz-cur" role="group"><button type="button" data-cur="USD" aria-pressed="true">USD</button><button type="button" data-cur="EGP" aria-pressed="false">EGP</button></div>` : ''}
    <p class="sz-count-res" aria-live="polite"></p>
  </div>
  <div class="sz-grid" data-sz-grid></div>
  <p class="sz-none" hidden>${L(T('No holiday trips match these filters yet. Tell us what you have in mind and we will plan it.', 'مفيش رحلات مطابقة للاختيارات دي لسه. قولنا في بالك إيه ونخططهالك.'))} <a href="${contactHref({ message: 'Holiday plan: Christmas & New Year 2027' })}">${L(T('Plan your holiday', 'خطط لرحلتك'))}</a></p>
</div>`;
    mapSec.before(sec);
    pkgGrid = sec.querySelector('[data-sz-grid]');
    const sel = k => sec.querySelector(`[data-f="${k}"]`);
    const state = { gov: '', type: '', dur: '', sort: '', cur: 'USD' };

    const fillSelects = () => {
      const opt = (v, o) => `<option value="${esc(v)}"${state[o.k] === v ? ' selected' : ''}>${esc(tr(o.l))}</option>`;
      sel('gov').innerHTML = opt('', { k: 'gov', l: T('All destinations', 'كل الوجهات') }) + govsUsed.map(g => opt(g, { k: 'gov', l: govName(g) })).join('');
      sel('type').innerHTML = opt('', { k: 'type', l: T('All experiences', 'كل التجارب') }) + typesUsed.map(k => opt(k, { k: 'type', l: TYPES[k] })).join('');
      if (sel('dur')) sel('dur').innerHTML = [['', T('Any length', 'أي مدة')], ['s', T('1–3 days', '1–3 أيام')], ['m', T('4–7 days', '4–7 أيام')], ['l', T('8 days or more', '8 أيام أو أكتر')]].map(([v, l]) => opt(v, { k: 'dur', l })).join('');
      if (sel('sort')) sel('sort').innerHTML = [['', T('Featured first', 'المختار أولًا')], ['asc', T('Lowest price first', 'الأقل سعرًا أولًا')], ['desc', T('Highest price first', 'الأعلى سعرًا أولًا')]].map(([v, l]) => opt(v, { k: 'sort', l })).join('');
    };

    const priceHTML = p => {
      const from = p.price && p.price.from;
      const amount = from && (from[state.cur] ?? from.USD ?? from.EGP);
      const cur = from && (from[state.cur] != null ? state.cur : (from.USD != null ? 'USD' : 'EGP'));
      if (amount == null) return `<span class="sz-quote">${L(T('Request a Quote', 'اطلب عرض سعر'))}</span>`;
      const num = new Intl.NumberFormat(S.isAr() ? 'ar-EG' : 'en-US').format(amount);
      return `<span class="sz-price"><small>${L(T('Starting from', 'يبدأ من'))}</small><b>${esc(cur)} ${esc(num)}</b>${p.price.basis && BASIS[p.price.basis] ? `<small>${L(BASIS[p.price.basis])}</small>` : ''}</span>`;
    };
    const card = (p, i) => {
      const dests = (p.dests || []).filter(id => byDest[id]);
      const where = [govName(p.gov), ...dests.map(id => byDest[id].name).filter(n => n.en !== (govName(p.gov) || {}).en)].filter(Boolean);
      const dur = p.duration && p.duration.days
        ? T(`${p.duration.days} days${p.duration.nights ? ` · ${p.duration.nights} nights` : ''}`, `${p.duration.days} أيام${p.duration.nights ? ` · ${p.duration.nights} ليالي` : ''}`)
        : T('Flexible, on request', 'مرنة حسب طلبك');
      const avail = p.availability && AVAIL[p.availability] ? AVAIL[p.availability] : T('Ask for availability', 'اسأل عن المتاح');
      const list = (title, items) => (items && items.length ? `<h4>${L(title)}</h4><ul>${items.map(x => `<li>${L(x)}</li>`).join('')}</ul>` : '');
      const details = list(T('Itinerary', 'البرنامج'), p.itinerary) + list(T('Included', 'يشمل'), p.included) + list(T('Not included', 'لا يشمل'), p.excluded);
      return `<article class="sz-pkg" id="pkg-${esc(p.id)}" data-id="${esc(p.id)}" style="--i:${i}">
  <div class="sz-pkg-media">${p.img ? `<img src="${esc(p.img)}" alt="${esc(tr(p.title))}" loading="lazy" decoding="async" width="800" height="533">` : `<span class="sz-pkg-ph" aria-hidden="true">${esc(tr(govName(p.gov) || p.title))}</span>`}
    ${BADGES[p.badge] ? `<span class="sz-tag sz-tag-${esc(p.badge)}">${L(BADGES[p.badge])}</span>` : ''}
    ${dests.length ? `<button type="button" class="sz-onmap" data-map="${esc(dests.join(','))}" aria-label="${esc(tr(T('Show on the map', 'اعرضها على الخريطة')))}">${ICON.map}</button>` : ''}</div>
  <div class="sz-pkg-body">
    <span class="sz-loc">${ICON.pin}${where.map(L).join(' · ')}</span>
    <h3>${L(p.title)}</h3>
    <p>${L(p.desc)}</p>
    <dl class="sz-facts"><div><dt>${L(T('Duration', 'المدة'))}</dt><dd>${L(dur)}</dd></div><div><dt>${L(T('Availability', 'المتاح'))}</dt><dd>${L(avail)}</dd></div></dl>
    <details class="sz-more"><summary>${L(T('Itinerary & what’s included', 'البرنامج والخدمات'))}</summary><div>${details || `<p>${L(T('The detailed itinerary, inclusions and price are sent with your quote, built around your dates.', 'البرنامج التفصيلي والخدمات والسعر بيوصلوك مع عرض السعر، حسب مواعيدك.'))}</p>`}</div></details>
    <div class="sz-pkg-foot">${priceHTML(p)}<div class="sz-actions"><button type="button" class="btn fill sz-book" data-book="${esc(p.id)}">${L(T('Book', 'احجز'))}</button><button type="button" class="sz-wa" data-wa="${esc(p.id)}" aria-label="${esc(tr(T('Ask on WhatsApp', 'اسأل على واتساب')))}">${ICON.wa}</button></div></div>
  </div>
</article>`;
    };
    const bucket = d => (!d ? '' : d <= 3 ? 's' : d <= 7 ? 'm' : 'l');
    const render = () => {
      let list = packages.filter(p => (!state.gov || p.gov === state.gov) && (!state.type || (p.types || []).includes(state.type))
        && (!state.dur || bucket(p.duration && p.duration.days) === state.dur));
      if (state.sort) {
        const val = p => { const f = p.price && p.price.from; const v = f && (f[state.cur] ?? f.USD ?? f.EGP); return v == null ? Infinity : v; };
        list = [...list].sort((a, b) => (state.sort === 'asc' ? val(a) - val(b) : (val(b) === Infinity ? -1 : val(a) === Infinity ? 1 : val(b) - val(a))));
      }
      pkgGrid.innerHTML = list.map(card).join('');
      sec.querySelector('.sz-none').hidden = list.length > 0;
      sec.querySelector('.sz-count-res').textContent = tr(T(`${list.length} of ${packages.length} holiday trips`, `${list.length} من ${packages.length} رحلة`));
    };
    sec.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.f; if (k) { state[k] = e.target.value; render(); } });
    sec.addEventListener('click', e => {
      const cur = e.target.closest('[data-cur]');
      if (cur) { state.cur = cur.dataset.cur; sec.querySelectorAll('[data-cur]').forEach(b => b.setAttribute('aria-pressed', String(b === cur))); render(); return; }
      const m = e.target.closest('[data-map]');
      if (m) { const ids = m.dataset.map.split(','); toMap(ids, ids.length === 1); return; }
      const b = e.target.closest('[data-book],[data-wa]');
      if (b) openInquiry(packages.find(p => p.id === (b.dataset.book || b.dataset.wa)), b.dataset.wa ? 'wa' : 'book', b);
    });
    fillSelects(); render();
    onLang(() => { fillSelects(); render(); });

    /* ---------- featured destinations ---------- */
    const feat = (active.featured || []).filter(id => byDest[id]);
    if (feat.length) {
      const fs = document.createElement('section');
      fs.className = 'sz-sec sz-feat';
      fs.id = 'featured';
      fs.setAttribute('aria-labelledby', 'sz-feat-title');
      const draw = () => {
        fs.innerHTML = `<div class="wrap"><h2 class="sz-feat-title" id="sz-feat-title">${L(t.featuredTitle)}</h2><div class="sz-feat-row">${feat.map(id => {
          const d = byDest[id];
          return `<button type="button" class="sz-dest" data-dest="${esc(id)}"><span class="sz-dest-img"><img src="${esc(d.img)}" alt="" loading="lazy" decoding="async" width="320" height="400"></span><span class="sz-dest-txt"><small>${L(d.gov)}</small><strong>${L(d.name)}</strong><em>${L(T('Holiday pick', 'اختيار الأعياد'))}</em></span></button>`;
        }).join('')}</div></div>`;
      };
      draw(); onLang(draw);
      fs.addEventListener('click', e => { const b = e.target.closest('[data-dest]'); if (b) toMap([b.dataset.dest], true); });
      mapSec.before(fs);
    }

    /* ---------- structured data for search engines ---------- */
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({
      '@context': 'https://schema.org', '@type': 'ItemList', name: active.name.en,
      itemListElement: packages.map((p, i) => ({
        '@type': 'ListItem', position: i + 1,
        item: Object.assign({ '@type': 'TouristTrip', name: p.title.en, description: p.desc.en, url: `${location.origin}${location.pathname}#pkg-${p.id}`,
          provider: { '@type': 'TravelAgency', name: 'Shakalista', url: 'https://shakalista.com/' } },
        p.img ? { image: new URL(p.img, location.href).href } : {},
        p.price && p.price.from && p.price.from.USD != null ? { offers: { '@type': 'Offer', priceCurrency: 'USD', price: p.price.from.USD } } : {}),
      })),
    });
    document.head.append(ld);
  }

  /* =========================================================
     2 · INQUIRY DIALOG: booking request or WhatsApp message
     ========================================================= */
  let dlg = null; let dlgPkg = null; let dlgFrom = null;
  function openInquiry(p, mode, from) {
    if (!p) return;
    dlgPkg = p; dlgFrom = from;
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.className = 'sz-dlg';
      dlg.setAttribute('aria-labelledby', 'sz-dlg-title');
      document.body.append(dlg);
      dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
      dlg.addEventListener('input', updateLinks);
      dlg.addEventListener('close', () => dlgFrom && dlgFrom.focus({ preventScroll: true }));
    }
    const today = new Date(); const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dlg.innerHTML = `<form method="dialog" class="sz-dlg-box">
  <button type="button" class="sz-dlg-x" data-close aria-label="${esc(tr(T('Close', 'إغلاق')))}">×</button>
  <span class="sz-tag sz-tag-${esc(p.badge)}">${L(BADGES[p.badge] || BADGES.holiday)}</span>
  <h3 id="sz-dlg-title">${L(p.title)}</h3>
  <p class="sz-dlg-sub">${L(T('Tell us your dates and group. We reply with the programme and a quote.', 'قولنا مواعيدك وعددكم، ونرد عليك بالبرنامج وعرض السعر.'))}</p>
  <div class="sz-dlg-grid">
    <label class="sz-field sz-wide"><span>${L(T('Preferred travel date', 'تاريخ السفر المفضّل'))}</span><input type="date" name="date" min="${iso}"></label>
    <label class="sz-field"><span>${L(T('Adults', 'البالغون'))}</span><input type="number" name="adults" min="1" max="60" value="2" inputmode="numeric"></label>
    <label class="sz-field"><span>${L(T('Children', 'الأطفال'))}</span><input type="number" name="children" min="0" max="40" value="0" inputmode="numeric"></label>
  </div>
  <div class="sz-dlg-actions">
    <a class="btn fill" data-go="wa" target="_blank" rel="noopener">${ICON.wa}${L(T('Send on WhatsApp', 'ابعت على واتساب'))}</a>
    <a class="btn sz-ghost-dark" data-go="book">${L(T('Send a booking request', 'ابعت طلب حجز'))}</a>
  </div>
</form>`;
    updateLinks();
    dlg.showModal();
    dlg.querySelector(mode === 'wa' ? '[data-go="wa"]' : 'input[name="date"]').focus();
  }
  function updateLinks() {
    if (!dlg || !dlgPkg) return;
    const f = dlg.querySelector('form').elements;
    const p = dlgPkg; const ar = S.isAr();
    const name = tr(p.title);
    const dests = (p.dests || []).filter(id => byDest[id]);
    const where = [govName(p.gov), ...dests.map(id => byDest[id].name)].filter(Boolean).map(tr).filter((v, i, a) => a.indexOf(v) === i).join(ar ? '، ' : ', ');
    const tpl = (active && active.whatsapp) || {};
    const lines = [(ar ? tpl.ar : tpl.en || '').replace(ar ? '[اسم الرحلة]' : '[Package Name]', name)];
    if (where) lines.push(`${ar ? 'الوجهة' : 'Destination'}: ${where}`);
    if (f.date.value) lines.push(`${ar ? 'تاريخ السفر المفضّل' : 'Preferred travel date'}: ${f.date.value}`);
    const a = Math.max(0, parseInt(f.adults.value, 10) || 0); const c = Math.max(0, parseInt(f.children.value, 10) || 0);
    lines.push(`${ar ? 'عدد المسافرين' : 'Travellers'}: ${a} ${ar ? 'بالغ' : a === 1 ? 'adult' : 'adults'}${c ? `، ${c} ${ar ? 'طفل' : c === 1 ? 'child' : 'children'}`.replace('،', ar ? '،' : ',') : ''}`);
    lines.push(`${ar ? 'اللغة' : 'Language'}: ${ar ? 'العربية' : 'English'}`);
    dlg.querySelector('[data-go="wa"]').href = `https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    dlg.querySelector('[data-go="book"]').href = contactHref({
      dests, date: f.date.value, adults: String(a), children: String(c),
      message: `${ar ? 'البرنامج' : 'Package'}: ${name}${where ? ` (${where})` : ''}`,
    });
  }

  /* =========================================================
     3 · EXPLORE EGYPT BY GOVERNORATE (always)
     ========================================================= */
  const gx = document.createElement('section');
  gx.className = 'sec gx';
  gx.id = 'governorates';
  gx.setAttribute('aria-labelledby', 'gx-title');
  const gstate = { region: '', q: '' };
  const holidayGovs = new Set(packages.map(p => p.gov));
  const placesOf = g => {
    if (g.places && g.places.length) return g.places;
    const seen = new Set(); const out = [];
    govDests(g).forEach(id => {
      const d = byDest[id]; const en = (d.todo && d.todo.en) || []; const arr = (d.todo && d.todo.ar) || [];
      en.forEach((x, i) => { if (!seen.has(x)) { seen.add(x); out.push(T(x, arr[i] || x)); } });
    });
    return out;
  };
  gx.innerHTML = `<div class="wrap">
  <header class="gx-head"><div><div class="kicker">${L(T('All of Egypt', 'مصر كلها'))}</div><h2 id="gx-title">${L(T('Explore Egypt by governorate', 'اكتشف مصر حسب المحافظة'))}</h2><p>${L(T('All 27 governorates, grouped by region. Pick one to see its places and show it on the map.', 'المحافظات الـ 27 مقسّمة حسب الإقليم. اختار محافظة تشوف أماكنها وتعرضها على الخريطة.'))}</p></div>
    <label class="gx-search"><span class="sr-only">${L(T('Search governorates and places', 'ابحث في المحافظات والأماكن'))}</span><input type="search" data-gx-q></label></header>
  <div class="gx-chips" role="group" data-gx-chips></div>
  <div class="gx-grid" data-gx-grid></div>
  <p class="gx-none" hidden>${L(T('Nothing matches your search.', 'مفيش نتايج للبحث ده.'))}</p>
</div>`;
  mapSec.after(gx);
  const gxGrid = gx.querySelector('[data-gx-grid]');
  const gxChips = gx.querySelector('[data-gx-chips]');
  const gxQ = gx.querySelector('[data-gx-q]');
  const norm = s => String(s).toLowerCase().normalize('NFKD').replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const drawChips = () => {
    gxChips.innerHTML = [['', T('All regions', 'كل الأقاليم')], ...Object.entries(REGIONS)].map(([k, l]) => `<button type="button" data-region="${esc(k)}" aria-pressed="${gstate.region === k}">${L(l)}</button>`).join('');
    gxQ.placeholder = tr(T('Search a governorate or place…', 'ابحث عن محافظة أو مكان…'));
  };
  const drawGovs = () => {
    const q = norm(gstate.q.trim());
    const list = GOVS.filter(g => (!gstate.region || g.region === gstate.region) && (!q || [g.name.en, g.name.ar, ...placesOf(g).flatMap(p => [p.en, p.ar])].some(v => norm(v).includes(q))));
    gxGrid.innerHTML = list.map(g => {
      const places = placesOf(g); const dests = govDests(g); const shown = places.slice(0, 8);
      return `<article class="gx-card${active && holidayGovs.has(g.id) ? ' is-holiday' : ''}" data-gov="${esc(g.id)}">
  <header><small>${L(REGIONS[g.region])}</small><h3>${L(g.name)}</h3>${active && holidayGovs.has(g.id) ? `<span class="gx-hol">${L(T('Holiday trips', 'رحلات الأعياد'))}</span>` : ''}</header>
  ${shown.length ? `<ul>${shown.map(p => `<li>${L(p)}</li>`).join('')}${places.length > shown.length ? `<li class="gx-more">+${places.length - shown.length}</li>` : ''}</ul>` : `<p class="gx-empty">${L(T('Programmes on request.', 'البرامج حسب الطلب.'))}</p>`}
  <footer>${dests.length ? `<button type="button" class="gx-map" data-map="${esc(dests.join(','))}">${ICON.map}${L(T('Show on map', 'اعرض على الخريطة'))}</button>` : ''}<a class="gx-ask" href="${esc(contactHref({ dests, message: `${tr(T('Trip idea', 'فكرة رحلة'))}: ${tr(g.name)}` }))}">${L(T('Ask about a trip', 'اسأل عن رحلة'))}${ICON.arrow}</a></footer>
</article>`;
    }).join('');
    gx.querySelector('.gx-none').hidden = list.length > 0;
  };
  gx.addEventListener('click', e => {
    const r = e.target.closest('[data-region]');
    if (r) { gstate.region = r.dataset.region; gxChips.querySelectorAll('[data-region]').forEach(b => b.setAttribute('aria-pressed', String(b === r))); drawGovs(); return; }
    const m = e.target.closest('[data-map]');
    if (m) { const ids = m.dataset.map.split(','); toMap(ids, ids.length === 1); }
  });
  gxQ.addEventListener('input', () => { gstate.q = gxQ.value; drawGovs(); });
  drawChips(); drawGovs();
  onLang(() => { drawChips(); drawGovs(); });

  /* ---------- "show all" chip on the map while a governorate is highlighted ---------- */
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'gx-clear';
  clear.hidden = true;
  const paintClear = () => { clear.innerHTML = `${L(T('Show all destinations', 'اعرض كل الوجهات'))} ×`; };
  paintClear(); onLang(paintClear);
  clear.addEventListener('click', () => { window.SKM && window.SKM.highlight([]); window.SKM && window.SKM.focus([]); mapFilterOn(false); });
  mapSec.append(clear);
  function mapFilterOn(on) { clear.hidden = !on; }

  /* =========================================================
     4 · EXPERIENCES (always) — anchors #exp-nile, #exp-desert …
     ========================================================= */
  const EXP = [
    { k: 'nile', img: 'assets/travel/felucca-sunset.webp', dests: ['luxor', 'aswan'],
      text: T('Sail between Luxor and Aswan on a cruise ship, a dahabiya or a traditional felucca, stopping at the temples along the river.', 'أبحر بين الأقصر وأسوان على مركب سياحي أو دهبية أو فلوكة تقليدية، مع زيارة المعابد على ضفاف النهر.') },
    { k: 'desert', img: 'assets/places/white-desert.webp', dests: ['siwa', 'bahariya', 'farafra', 'dakhla', 'kharga'],
      text: T('The White and Black Deserts, the oases of the Western Desert, Siwa and Faiyum: camping, sandboarding and nights under the stars.', 'الصحراء البيضاء والسوداء، وواحات الصحراء الغربية، وسيوة والفيوم: تخييم وتزلج على الرمال وليالي تحت النجوم.') },
    { k: 'redsea', img: 'assets/places/hurghada.webp', dests: ['hurghada', 'marsa-alam', 'sharm', 'dahab'],
      text: T('Hurghada, El Gouna, Marsa Alam, Sharm El Sheikh and Dahab: coral reefs, islands, diving and winter sun.', 'الغردقة والجونة ومرسى علم وشرم الشيخ ودهب: شعاب مرجانية وجزر وغوص وشمس الشتا.') },
    { k: 'culture', img: 'assets/heritage/karnak-columns.webp', dests: ['cairo', 'giza', 'luxor', 'aswan', 'abu-simbel', 'alexandria'],
      text: T('The Pyramids, Egypt’s great museums, historic Cairo, Luxor, Aswan and Alexandria, with guides who know every story.', 'الأهرامات ومتاحف مصر الكبرى والقاهرة التاريخية والأقصر وأسوان والإسكندرية، مع مرشدين عارفين كل حكاية.') },
    { k: 'family', img: 'assets/hero/pyramids-camels.webp', dests: ['giza', 'alexandria', 'hurghada', 'sharm'],
      text: T('Holidays planned around the whole family, from young children to grandparents, at a pace that suits everyone.', 'عطلات متخططة للعيلة كلها، من الأطفال للجدود، بإيقاع يناسب الكل.') },
    { k: 'private', img: 'assets/travel/luxor-columns.webp', dests: [],
      text: T('Your own guide, car and schedule, for couples, families and small groups.', 'مرشد وعربية وبرنامج خاصين بيك، للأزواج والعائلات والمجموعات الصغيرة.') },
    { k: 'transfer', img: 'assets/travel/private-transfer.webp', dests: [],
      text: T('A warm welcome at the airport and private transfers to your hotel, your cruise or your next destination.', 'استقبال في المطار وتنقلات خاصة لفندقك أو مركبك أو وجهتك الجاية.') },
  ];
  const xp = document.createElement('section');
  xp.className = 'sec xp';
  xp.id = 'experiences';
  xp.setAttribute('aria-labelledby', 'xp-title');
  let xpOn = 'nile';
  const drawXp = () => {
    xp.innerHTML = `<div class="wrap">
  <header class="xp-head"><div class="kicker">${L(T('Ways to travel', 'طرق السفر'))}</div><h2 id="xp-title">${L(T('Choose your experience', 'اختار تجربتك'))}</h2></header>
  <div class="xp-tabs" role="tablist">${EXP.map(x => `<button type="button" role="tab" id="exp-tab-${x.k}" aria-controls="exp-${x.k}" aria-selected="${x.k === xpOn}" tabindex="${x.k === xpOn ? 0 : -1}" data-xp="${x.k}">${L(TYPES[x.k])}</button>`).join('')}</div>
  ${EXP.map(x => {
    const pk = packages.filter(p => (p.types || []).includes(x.k));
    return `<div class="xp-panel" role="tabpanel" id="exp-${x.k}" aria-labelledby="exp-tab-${x.k}"${x.k === xpOn ? '' : ' hidden'}>
    <div class="xp-media"><img src="${esc(x.img)}" alt="" loading="lazy" decoding="async" width="900" height="600"></div>
    <div class="xp-body"><h3>${L(TYPES[x.k])}</h3><p>${L(x.text)}</p>
      ${x.dests.length ? `<div class="xp-dests">${x.dests.filter(id => byDest[id]).map(id => `<button type="button" data-map="${esc(id)}">${ICON.pin}${L(byDest[id].name)}</button>`).join('')}</div>` : ''}
      ${pk.length ? `<div class="xp-pk"><h4>${L(T('Holiday trips', 'رحلات الأعياد'))}</h4><ul>${pk.map(p => `<li><a href="#pkg-${esc(p.id)}">${L(p.title)}${ICON.arrow}</a></li>`).join('')}</ul></div>` : ''}
      <a class="btn fill" href="${esc(contactHref({ dests: x.dests.filter(id => byDest[id]), message: `${tr(T('Experience', 'التجربة'))}: ${tr(TYPES[x.k])}` }))}">${L(T('Plan this experience', 'خطط للتجربة دي'))}</a>
    </div></div>`;
  }).join('')}
</div>`;
  };
  const showXp = (k, focus) => {
    if (!EXP.some(x => x.k === k)) return;
    xpOn = k;
    xp.querySelectorAll('[data-xp]').forEach(b => { const on = b.dataset.xp === k; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); });
    xp.querySelectorAll('.xp-panel').forEach(p => { p.hidden = p.id !== `exp-${k}`; });
  };
  xp.addEventListener('click', e => {
    const b = e.target.closest('[data-xp]'); if (b) { showXp(b.dataset.xp); return; }
    const m = e.target.closest('[data-map]'); if (m) toMap([m.dataset.map], true);
  });
  xp.addEventListener('keydown', e => {
    const b = e.target.closest('[data-xp]'); if (!b || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const keys = EXP.map(x => x.k); let i = keys.indexOf(b.dataset.xp);
    const fwd = (e.key === 'ArrowRight') !== S.isAr();
    i = e.key === 'Home' ? 0 : e.key === 'End' ? keys.length - 1 : (i + (fwd ? 1 : -1) + keys.length) % keys.length;
    showXp(keys[i], true);
  });
  drawXp();
  onLang(() => { const k = xpOn; drawXp(); showXp(k); });
  gx.after(xp);
  // the existing services block (Nile, flights, transfers) follows the experiences

  /* ---------- deep links: travel#holidays, #exp-desert, #governorates, #pkg-… ---------- */
  const jump = () => {
    const h = decodeURIComponent(location.hash.slice(1));
    if (h.startsWith('exp-')) showXp(h.slice(4));
    const el = h && /^(holidays|featured|governorates|experiences|exp-|pkg-)/.test(h) ? document.getElementById(h.startsWith('exp-') ? 'experiences' : h) : null;
    if (el) setTimeout(() => el.scrollIntoView({ block: 'start' }), 60);
  };
  addEventListener('hashchange', jump);
  addEventListener('load', jump);

  /* ---------- map ⇄ cards ---------- */
  const syncMarks = () => { if (window.SKM && window.SKM.mark) window.SKM.mark(active ? (active.featured || []) : [], 'is-season'); };
  syncMarks();
  mapSec.addEventListener('skm:open', e => {
    const id = e.detail.id;
    document.querySelectorAll('.sz-pkg').forEach(c => { const p = packages.find(x => x.id === c.dataset.id); c.classList.toggle('is-linked', !!p && (p.dests || []).includes(id)); });
    const gov = byDest[id] && GOVS.find(g => g.name.en === byDest[id].gov.en);
    document.querySelectorAll('.gx-card').forEach(c => c.classList.toggle('is-linked', !!gov && c.dataset.gov === gov.id));
  });
})();
