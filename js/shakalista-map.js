/* =========================================================
   Shakalista: interactive animated tourism map
   Vanilla JS + SVG. Reads window.EGYPT_MAP (outline data),
   window.SKM_DESTINATIONS (content) and
   window.SKM_CONFIG (WhatsApp + booking settings).
   Public API: SKM.open(id), SKM.add(id),
               SKM.setLang('ar'|'en'), SKM.journey()
   ========================================================= */
(() => {
  const MAP = window.EGYPT_MAP;
  const DESTS = window.SKM_DESTINATIONS || [];
  const CFG = Object.assign({ whatsappNumber: '', booking: { url: 'contact', endpoint: '' }, defaultNights: 2, maxNights: 14, storageKey: 'shakalista-journey' }, window.SKM_CONFIG || {});
  if (!MAP || !DESTS.length) return;

  const W = MAP.w;
  const H = MAP.h;
  const P = (lat, lon) => [(lon - 24.2) * 0.892586 * 85.52217, (32.1 - lat) * 85.52217];
  const byId = Object.fromEntries(DESTS.map(d => [d.id, d]));
  const thumb = d => d.thumb || `assets/thumbs/${d.id}.webp`;
  const SVGNS = 'http://www.w3.org/2000/svg';
  const isAr = () => document.body.classList.contains('ar');
  const tr = obj => (obj ? (isAr() ? obj.ar : obj.en) : '');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const arDigits = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const num = n => (isAr() ? arDigits(n) : String(n));

  /* ---------- UI strings ---------- */
  const S = {
    brand: ['Shakalista', 'شكليستا'], slogan: ['From the Banks of the Nile to the World', 'من ضفاف النيل إلى العالم'],
    explore: ['Explore', 'استكشف'], journey: ['My journey', 'رحلتي'],
    search: ['Search destinations…', 'ابحث عن وجهة…'], noResults: ['No destinations match your search.', 'لا توجد وجهات تطابق بحثك.'],
    add: ['Add to journey', 'أضف إلى رحلتي'], added: ['In your journey', 'في رحلتك'], addShort: ['Add', 'أضف'],
    open: ['Open', 'افتح'],
    nights: ['nights', 'ليالٍ'], night: ['night', 'ليلة'],
    emptyJourney: ['Your journey is empty. Add destinations from the list, the map or any popup.', 'رحلتك فارغة. أضف وجهات من القائمة أو من الخريطة أو من أي نافذة.'],
    pick: ['Pick on the map', 'اختر من الخريطة'], picking: ['Tap places on the map to add them. Tap again to finish.', 'اضغط على الأماكن في الخريطة لإضافتها، واضغط الزر مرة أخرى للإنهاء.'],
    whatsapp: ['Ask on WhatsApp', 'اسأل على واتساب'],
    
    remove: ['Remove', 'إزالة'], less: ['One night less', 'ليلة أقل'], more: ['One night more', 'ليلة أكثر'],
    onMap: ['Show on map', 'اعرضها على الخريطة'], prev: ['Previous', 'السابق'], next: ['Next', 'التالي'], close: ['Close', 'إغلاق'],
    todo: ['Things to do', 'ماذا تفعل هناك'], tours: ['Tour styles', 'أنماط الرحلات'],
    priceNote: ['Prices and availability are confirmed on enquiry.', 'الأسعار والتوافر يتم تأكيدها عند الاستفسار.'],
    zoomIn: ['Zoom in', 'تكبير'], zoomOut: ['Zoom out', 'تصغير'], home: ['Reset view', 'العرض الكامل'], full: ['Full screen', 'ملء الشاشة'],
    hint: ['Drag to move · scroll or pinch to zoom', 'اسحب للتنقل · مرّر أو قرّب بإصبعين للتكبير'],
    ourHome: ['our home', 'مقرّنا'], photo: ['Photo', 'صورة'],
    waHello: ['Hello Shakalista, I would like to ask about a trip:', 'مرحبًا شكليستا، أرغب في الاستفسار عن رحلة:'],
    waName: ['Name', 'الاسم'], waDate: ['Arrival', 'الوصول'], waPeople: ['Travellers', 'المسافرون'], waAdults: ['adults', 'بالغين'], waChildren: ['children', 'أطفال']
  };
  const s = key => (S[key] ? S[key][isAr() ? 1 : 0] : key);
  const nightsLabel = n => (isAr() ? `${arDigits(n)} ${n === 1 ? 'ليلة' : n === 2 ? 'ليلتان' : n <= 10 ? 'ليالٍ' : 'ليلة'}` : `${n} ${n === 1 ? 'night' : 'nights'}`);

  /* ---------- helpers ---------- */
  const h = (tag, attrs = {}, ...kids) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v === false || v == null) return;
      if (k === 'class') node.className = v;
      else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, v === true ? '' : v);
    });
    kids.flat().forEach(kid => kid != null && node.append(kid.nodeType ? kid : document.createTextNode(kid)));
    return node;
  };
  const sv = (tag, attrs = {}, parent) => {
    const node = document.createElementNS(SVGNS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    if (parent) parent.append(node);
    return node;
  };
  const icon = name => {
    const paths = {
      plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', home: 'M4 11l8-7 8 7M6 10v10h12V10', full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
      close: 'M6 6l12 12M18 6L6 18', check: 'M5 12l5 5 9-10', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
      pin: 'M12 21s-7-6.5-7-12a7 7 0 1 1 14 0c0 5.5-7 12-7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
      search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
      chat: 'M5 19l1.5-3.5A8 8 0 1 1 9 18.5z', compass: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z', calendar: 'M5 6h14v14H5zM5 10h14M9 3v4M15 3v4', arrowL: 'M15 6l-6 6 6 6', arrowR: 'M9 6l6 6-6 6'
    };
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'skm-ico');
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', paths[name] || '');
    svg.append(p);
    return svg;
  };

  /* =========================================================
     MAP ARTWORK (shared by the full map and the home teaser)
     ========================================================= */
  function drawMap(svg, { animated }) {
    const defs = sv('defs', {}, svg);
    const sea = sv('linearGradient', { id: 'skm-sea', x1: 0, y1: 0, x2: 0.4, y2: 1 }, defs);
    sv('stop', { offset: 0, 'stop-color': '#2c7d99' }, sea);
    sv('stop', { offset: 1, 'stop-color': '#174f66' }, sea);
    const land = sv('linearGradient', { id: 'skm-land', x1: 0, y1: 0, x2: 0.3, y2: 1 }, defs);
    sv('stop', { offset: 0, 'stop-color': '#5a4a30' }, land);
    sv('stop', { offset: 1, 'stop-color': '#3e3222' }, land);
    const cloud = sv('radialGradient', { id: 'skm-cloud' }, defs);
    sv('stop', { offset: 0, 'stop-color': '#fffaf0', 'stop-opacity': 0.55 }, cloud);
    sv('stop', { offset: 1, 'stop-color': '#fffaf0', 'stop-opacity': 0 }, cloud);
    const shade = sv('radialGradient', { id: 'skm-shade' }, defs);
    sv('stop', { offset: 0, 'stop-color': '#000', 'stop-opacity': 0.35 }, shade);
    sv('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': 0 }, shade);
    const sun = sv('radialGradient', { id: 'skm-sun' }, defs);
    sv('stop', { offset: 0, 'stop-color': '#dfc47f', 'stop-opacity': 0.22 }, sun);
    sv('stop', { offset: 1, 'stop-color': '#dfc47f', 'stop-opacity': 0 }, sun);
    // palm tree symbol (trunk + fronds), drawn facing up from its base at 0,0
    const palm = sv('symbol', { id: 'skm-palm', viewBox: '-12 -26 24 28', overflow: 'visible' }, defs);
    sv('path', { d: 'M0 0 Q1.5 -9 0.5 -18', class: 'palm-trunk' }, palm);
    sv('path', { d: 'M0.5 -18 Q-6 -21 -10 -16 M0.5 -18 Q6 -22 10 -16 M0.5 -18 Q-3 -25 -8 -24 M0.5 -18 Q4 -26 8 -24 M0.5 -18 Q0 -24 1 -26', class: 'palm-fronds' }, palm);
    // boats, pointing along +x
    const felucca = sv('symbol', { id: 'skm-felucca', viewBox: '-14 -20 28 26', overflow: 'visible' }, defs);
    sv('path', { d: 'M-11 2 Q0 7 11 2 L9 0 L-9 0 Z', class: 'boat-hull' }, felucca);
    sv('path', { d: 'M-2 0 L6 -19 L-8 -1 Z', class: 'boat-sail' }, felucca);
    const ship = sv('symbol', { id: 'skm-ship', viewBox: '-16 -10 32 16', overflow: 'visible' }, defs);
    sv('path', { d: 'M-15 1 L13 1 L16 -3 L-13 -3 Z', class: 'boat-hull' }, ship);
    sv('path', { d: 'M-8 -3 L-8 -8 L4 -8 L4 -3 Z', class: 'boat-cabin' }, ship);
    const yacht = sv('symbol', { id: 'skm-yacht', viewBox: '-12 -14 24 20', overflow: 'visible' }, defs);
    sv('path', { d: 'M-11 1 L10 1 L12 -2 L-9 -2 Z', class: 'boat-hull' }, yacht);
    sv('path', { d: 'M-1 -2 L-1 -13 L7 -3 Z', class: 'boat-sail' }, yacht);

    const g = (cls, parent = svg) => sv('g', { class: cls }, parent);
    // the Mediterranean and the Red Sea: everything that is not land
    sv('rect', { x: -W, y: -H, width: W * 3, height: H * 3, class: 'm-sea', fill: 'url(#skm-sea)' }, svg);
    const neighbors = g('m-neighbors');
    MAP.neighbors.forEach(d => sv('path', { d }, neighbors));
    if (animated) sv('ellipse', { cx: 260, cy: 470, rx: 260, ry: 210, fill: 'url(#skm-sun)', class: 'm-sunlight' }, svg);
    sv('path', { d: MAP.egypt, class: 'm-land', fill: 'url(#skm-land)' }, svg);
    if (animated) sv('ellipse', { cx: 300, cy: 480, rx: 230, ry: 190, fill: 'url(#skm-sun)', class: 'm-sunlight m-sunlight-2' }, svg);
    sv('path', { d: MAP.egypt, class: 'm-border', pathLength: 1 }, svg);
    const water = g('m-water');
    MAP.lakes.forEach(d => sv('path', { d }, water));

    // The Nile: glow, core and (animated) flowing dashes. Flow always runs northward.
    const nile = g('m-nile');
    let mainId = null;
    MAP.nile.forEach((d, i) => {
      const pts = d.match(/-?[\d.]+,-?[\d.]+/g) || [];
      const y0 = parseFloat(pts[0].split(',')[1]);
      const y1 = parseFloat(pts[pts.length - 1].split(',')[1]);
      const north = y1 < y0;
      sv('path', { d, class: 'glow' }, nile);
      const core = sv('path', { d, class: 'core', pathLength: 1 }, nile);
      if (animated) sv('path', { d, class: `flow${north ? '' : ' rev'}` }, nile);
      if (pts.length > 140 && north && !mainId) { mainId = `skm-nile-${i}`; core.setAttribute('id', mainId); }
    });

    if (!animated) return { mainId };

    // Palms along the valley, the delta and the oases. Each sways; the breeze travels west to east.
    const palms = g('m-palms');
    [[470, 122], [565, 118], [522, 232], [512, 320], [528, 404], [578, 488], [626, 560], [672, 622], [650, 702], [104, 262], [124, 232], [358, 336], [300, 446], [372, 530], [498, 584], [540, 160]].forEach(([x, y], i) => {
      const u = sv('use', { href: '#skm-palm', x: x - 6, y: y - 14, width: 12, height: 14, class: 'm-palm', style: `--d:${(x / 1000) * 4 + (i % 3) * 0.3}s` }, palms);
      u.setAttribute('transform-origin', `${x} ${y}`);
    });

    // Sea waves, shimmer and sparkles
    const waves = g('m-waves');
    const wave = 'm0 0 q5 -4 10 0 t10 0 t10 0';
    [[90, 22], [210, 30], [340, 18], [470, 34], [600, 22], [720, 34], [150, 48], [660, 52], [790, 450], [820, 520], [850, 600], [880, 680], [912, 760], [760, 460], [610, 300]].forEach(([x, y], i) => {
      sv('path', { d: `M${x} ${y} ${wave}`, class: 'm-wave', style: `--d:${(i % 5) * -1.3}s` }, waves);
    });
    sv('rect', { x: 0, y: 8, width: 760, height: 40, class: 'm-shimmer' }, waves);
    [[130, 36], [280, 26], [520, 16], [700, 26], [805, 560], [870, 640], [900, 740], [775, 500]].forEach(([x, y], i) => {
      sv('path', { d: `M${x} ${y - 4} L${x + 1} ${y - 1} L${x + 4} ${y} L${x + 1} ${y + 1} L${x} ${y + 4} L${x - 1} ${y + 1} L${x - 4} ${y} L${x - 1} ${y - 1} Z`, class: 'm-sparkle', style: `--d:${i * -0.7}s` }, waves);
    });

    // Boats drift along their paths and turn to face the way they travel
    const boats = g('m-boats');
    const sail = (sym, pathD, dur, w, hgt, extra = {}) => {
      const u = sv('use', { href: `#${sym}`, x: -w / 2, y: -hgt / 2, width: w, height: hgt, class: 'm-boat' }, boats);
      const motion = sv('animateMotion', Object.assign({ dur, repeatCount: 'indefinite', rotate: 'auto' }, extra), u);
      if (pathD) motion.setAttribute('path', pathD);
      sv('animate', { attributeName: 'opacity', values: '0;1;1;0', keyTimes: '0;0.08;0.92;1', dur, repeatCount: 'indefinite' }, u);
      return motion;
    };
    sail('skm-ship', 'M40 30 L760 40', '140s', 26, 13);
    sail('skm-yacht', 'M775 440 Q820 560 930 800', '95s', 20, 16);
    sail('skm-yacht', 'M600 46 L120 30', '160s', 18, 14, { begin: '-60s' });
    if (mainId) {
      const m = sail('skm-felucca', null, '80s', 18, 17, { keyPoints: '0.02;0.32', keyTimes: '0;1', calcMode: 'linear' });
      const mp = sv('mpath', {}, m);
      mp.setAttribute('href', `#${mainId}`);
      // sun glint travelling north on the water
      const glint = sv('circle', { r: 3.2, class: 'm-glint' }, svg);
      const gm = sv('animateMotion', { dur: '28s', repeatCount: 'indefinite' }, glint);
      sv('mpath', { href: `#${mainId}` }, gm);
    }

    // Drifting clouds with their shadows, and desert dust
    const clouds = g('m-clouds');
    [[120, 'c1'], [430, 'c2'], [720, 'c3']].forEach(([y, cls]) => {
      const c = sv('g', { class: `m-cloud ${cls}` }, clouds);
      const sh = sv('g', { class: 'shadow', transform: 'translate(22 34)' }, c);
      [[0, 0, 70, 22], [40, -10, 50, 20], [-38, 4, 44, 16]].forEach(([dx, dy, rx, ry]) => sv('ellipse', { cx: dx, cy: y + dy, rx, ry, fill: 'url(#skm-shade)' }, sh));
      [[0, 0, 70, 22], [40, -10, 50, 20], [-38, 4, 44, 16]].forEach(([dx, dy, rx, ry]) => sv('ellipse', { cx: dx, cy: y + dy, rx, ry, fill: 'url(#skm-cloud)' }, c));
    });
    const dust = g('m-dust');
    for (let i = 0; i < 14; i += 1) {
      sv('circle', { cx: 120 + ((i * 97) % 420), cy: 260 + ((i * 61) % 440), r: 1.4 + (i % 3) * 0.5, style: `--d:${i * -1.7}s` }, dust);
    }
    return { mainId };
  }

  /* =========================================================
     FULL INTERACTIVE MAP (travel.html)
     ========================================================= */
  function mountApp(root) {
    const state = { tab: 'explore', query: '', picking: false, current: null, journey: [] };
    const motionOn = !reduce && !saveData;
    if (!motionOn) root.classList.add('is-static');

    /* ---------- skeleton ---------- */
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'skm-svg', 'aria-hidden': 'true' });
    const { mainId } = drawMap(svg, { animated: motionOn });
    const leaders = sv('g', { class: 'm-leaders' }, svg);
    const journeyLayer = sv('g', { class: 'm-journey' }, svg);
    const pinsLayer = h('div', { class: 'skm-pins' });
    const canvas = h('div', { class: 'skm-canvas' }, svg, pinsLayer);
    const pickBanner = h('div', { class: 'skm-pickbar', hidden: true });
    const ctrl = (name, label, fn) => h('button', { type: 'button', class: `skm-ctrl skm-${name}`, 'data-label': label, onclick: fn }, icon(name));
    const controls = h('div', { class: 'skm-controls' },
      ctrl('plus', 'zoomIn', () => zoomBy(1.6)), ctrl('minus', 'zoomOut', () => zoomBy(1 / 1.6)), ctrl('home', 'home', () => goHome(true)), ctrl('full', 'full', toggleFull));
    const stage = h('div', { class: 'skm-stage', tabindex: 0 }, canvas, controls, pickBanner);
    const tabs = h('div', { class: 'skm-tabs', role: 'tablist' });
    const panes = h('div', { class: 'skm-panes' });
    const side = h('aside', { class: 'skm-side' }, h('button', { type: 'button', class: 'skm-sheet-close', onclick: () => root.classList.remove('sheet-open') }, icon('close')), tabs, panes);
    const tabbar = h('div', { class: 'skm-tabbar', role: 'tablist' });
    const toast = h('div', { class: 'skm-toast', role: 'status', 'aria-live': 'polite' });
    const dialog = h('div', { class: 'skm-dialog', role: 'dialog', 'aria-modal': 'true', hidden: true });
    root.append(stage, side, tabbar, dialog, toast);

    /* ---------- pins & photo cards ---------- */
    const order = [...DESTS].sort((a, b) => b.lat - a.lat).map(d => d.id); // north → south for the intro
    const pinEls = {};
    DESTS.forEach(d => {
      const [x, y] = P(d.lat, d.lon);
      const [dx, dy] = d.off || [0, 0];
      const cx = x + dx;
      const cy = y + dy;
      if (dx || dy) sv('line', { x1: x, y1: y, x2: cx, y2: cy, class: 'm-leader' }, leaders);
      const dot = h('span', { class: 'skm-dot', style: `left:${(x / W) * 100}%;top:${(y / H) * 100}%` });
      const card = h('button', {
        type: 'button', class: `skm-card side-${d.side}${d.home ? ' is-home' : ''}`, 'data-id': d.id,
        style: `left:${(cx / W) * 100}%;top:${(cy / H) * 100}%;--o:${order.indexOf(d.id)}`
      }, h('span', { class: 'skm-card-ph' }, h('img', { src: thumb(d), alt: '', width: 42, height: 42, decoding: 'async' })), h('span', { class: 'skm-card-name' }), h('span', { class: 'skm-card-num', hidden: true }));
      card.addEventListener('click', event => {
        if (dragMoved) { event.preventDefault(); return; }
        if (state.picking) toggleStop(d.id); else openDest(d.id, card);
      });
      if (!coarse) {
        card.addEventListener('pointermove', event => {
          const r = card.getBoundingClientRect();
          card.style.setProperty('--rx', `${((event.clientY - r.top) / r.height - 0.5) * -16}deg`);
          card.style.setProperty('--ry', `${((event.clientX - r.left) / r.width - 0.5) * 16}deg`);
        });
        card.addEventListener('pointerleave', () => { card.style.removeProperty('--rx'); card.style.removeProperty('--ry'); });
      }
      pinsLayer.append(dot, card);
      pinEls[d.id] = { card, dot, x, y };
    });

    /* ---------- pan & zoom ---------- */
    let B = 0; let view = { s: 1, x: 0, y: 0 }; let target = { s: 1, x: 0, y: 0 }; let raf = 0; let dragMoved = false;
    const MAX = 6;
    const stageSize = () => ({ w: stage.clientWidth, h: stage.clientHeight });
    // the whole map always fits on screen; zoom in from there
    const minScale = () => 1;
    function fitBase() {
      const { w, h: hh } = stageSize();
      B = Math.min(w, hh * W / H);
      canvas.style.width = `${B}px`;
      canvas.style.height = `${B * H / W}px`;
    }
    function clamp(v) {
      const { w, h: hh } = stageSize();
      const s2 = Math.min(MAX, Math.max(minScale(), v.s));
      const cw = B * s2; const ch = B * H / W * s2;
      const x = cw <= w ? (w - cw) / 2 : Math.min(0, Math.max(w - cw, v.x));
      const y = ch <= hh ? (hh - ch) / 2 : Math.min(0, Math.max(hh - ch, v.y));
      return { s: s2, x, y };
    }
    function render() {
      canvas.style.transform = `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.s})`;
      root.style.setProperty('--inv', (1 / view.s).toFixed(4));
      root.classList.toggle('is-zoomed', view.s > 1.6);
      // zoomed in: one finger drags the map; at full view one finger scrolls the page
      root.classList.toggle('is-panning', view.s > minScale() + 0.02);
    }
    function animateTo(next, instant = false) {
      target = clamp(next);
      if (instant || !motionOn) { view = { ...target }; render(); return; }
      cancelAnimationFrame(raf);
      const step = () => {
        const k = 0.18;
        view = { s: view.s + (target.s - view.s) * k, x: view.x + (target.x - view.x) * k, y: view.y + (target.y - view.y) * k };
        if (Math.abs(target.s - view.s) < 0.001 && Math.abs(target.x - view.x) < 0.3 && Math.abs(target.y - view.y) < 0.3) view = { ...target };
        else raf = requestAnimationFrame(step);
        render();
      };
      raf = requestAnimationFrame(step);
    }
    function zoomAt(px, py, s2, instant) {
      const base = instant ? view : target;
      const ns = Math.min(MAX, Math.max(minScale(), s2));
      animateTo({ s: ns, x: px - (px - base.x) * (ns / base.s), y: py - (py - base.y) * (ns / base.s) }, instant);
    }
    function zoomBy(f) { const { w, h: hh } = stageSize(); zoomAt(w / 2, hh / 2, target.s * f); }
    function goHome(smooth) {
      fitBase();
      const s2 = minScale();
      const { w, h: hh } = stageSize();
      const cx = W / 2; const cy = H / 2;
      animateTo({ s: s2, x: w / 2 - (cx / W) * B * s2, y: hh / 2 - (cy / W) * B * s2 }, !smooth);
    }
    function focusPoints(ids, pad = 120) {
      const pts = ids.map(id => pinEls[id]).filter(Boolean);
      if (!pts.length) return;
      const xs = pts.map(p => p.x); const ys = pts.map(p => p.y);
      const minX = Math.min(...xs) - pad; const maxX = Math.max(...xs) + pad; const minY = Math.min(...ys) - pad; const maxY = Math.max(...ys) + pad;
      const { w, h: hh } = stageSize();
      const k = B / W;
      const s2 = Math.min(3.2, Math.max(minScale(), Math.min(w / ((maxX - minX) * k), hh / ((maxY - minY) * k))));
      const cx = (minX + maxX) / 2; const cy = (minY + maxY) / 2;
      animateTo({ s: s2, x: w / 2 - cx * k * s2, y: hh / 2 - cy * k * s2 });
    }

    // The map shares the page with the scroll: one finger (or a plain mouse wheel) scrolls the page,
    // two fingers (or Ctrl/⌘ + wheel, or a trackpad pinch) move and zoom the map. Full screen takes every gesture.
    const mapOwnsGestures = () => root.classList.contains('is-full') || (document.fullscreenElement || document.webkitFullscreenElement) === root;
    // with two fingers down, stop the page from scrolling so the pinch/pan reaches the map
    stage.addEventListener('touchmove', event => { if (event.touches.length > 1) event.preventDefault(); }, { passive: false });

    stage.addEventListener('wheel', event => {
      if (!mapOwnsGestures() && !event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const r = stage.getBoundingClientRect();
      zoomAt(event.clientX - r.left, event.clientY - r.top, target.s * Math.exp(-event.deltaY * 0.0018));
    }, { passive: false });

    const pointers = new Map();
    let drag = null; let pinch = null; let lastTap = 0; let vel = { x: 0, y: 0 }; let inertia = 0;
    stage.addEventListener('pointerdown', event => {
      if (event.target.closest('.skm-controls, .skm-pickbar')) return;
      cancelAnimationFrame(inertia);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      dragMoved = false;
      if (pointers.size === 1) {
        drag = { x: event.clientX, y: event.clientY, vx: view.x, vy: view.y, t: performance.now(), touch: event.pointerType === 'touch' };
        target = { ...view }; cancelAnimationFrame(raf);
      } else if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: view.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, vx: view.x, vy: view.y };
        drag = null;
      }
    });
    stage.addEventListener('pointermove', event => {
      if (!pointers.has(event.pointerId)) return;
      const prev = pointers.get(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      const r = stage.getBoundingClientRect();
      if (pinch && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2;
        const ns = Math.min(MAX, Math.max(minScale(), pinch.s * d / pinch.d));
        const px = pinch.mx - r.left; const py = pinch.my - r.top;
        view = clamp({ s: ns, x: px - (px - pinch.vx) * (ns / pinch.s) + (mx - pinch.mx), y: py - (py - pinch.vy) * (ns / pinch.s) + (my - pinch.my) });
        target = { ...view }; dragMoved = true; render();
      } else if (drag) {
        const dx = event.clientX - drag.x; const dy = event.clientY - drag.y;
        if (drag.touch && !mapOwnsGestures() && !root.classList.contains('is-panning')) {
          // sideways swipes move the map; up/down swipes are left to the page scroll
          if (!drag.axis && Math.abs(dx) + Math.abs(dy) > 6) drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
          if (drag.axis !== 'x') return;
        }
        if (!dragMoved && Math.abs(dx) + Math.abs(dy) > 5) { dragMoved = true; try { stage.setPointerCapture(event.pointerId); } catch (e) { /* ignore */ } }
        if (!dragMoved) return;
        const now = performance.now();
        const dt = Math.max(1, now - (drag.lt || drag.t));
        vel = { x: (event.clientX - prev.x) / dt, y: (event.clientY - prev.y) / dt };
        drag.lt = now;
        view = clamp({ s: view.s, x: drag.vx + dx, y: drag.vy + dy });
        target = { ...view }; render();
        stage.classList.add('is-dragging');
      }
    });
    const endPointer = event => {
      if (!pointers.has(event.pointerId)) return;
      pointers.delete(event.pointerId);
      stage.classList.remove('is-dragging');
      if (pointers.size < 2) pinch = null;
      if (drag && dragMoved && motionOn) {
        let vx = vel.x * 16; let vy = vel.y * 16;
        const glide = () => {
          vx *= 0.92; vy *= 0.92;
          view = clamp({ s: view.s, x: view.x + vx, y: view.y + vy }); target = { ...view }; render();
          if (Math.abs(vx) + Math.abs(vy) > 0.4) inertia = requestAnimationFrame(glide);
        };
        inertia = requestAnimationFrame(glide);
      }
      // double-tap to zoom on touch
      if (event.pointerType === 'touch' && !dragMoved && !event.target.closest('.skm-card')) {
        const now = performance.now();
        if (now - lastTap < 300) { const r = stage.getBoundingClientRect(); zoomAt(event.clientX - r.left, event.clientY - r.top, target.s * 1.8); lastTap = 0; } else lastTap = now;
      }
      drag = null;
      window.setTimeout(() => { dragMoved = false; }, 0);
    };
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);
    stage.addEventListener('dblclick', event => {
      if (event.target.closest('.skm-card, .skm-controls')) return;
      const r = stage.getBoundingClientRect();
      zoomAt(event.clientX - r.left, event.clientY - r.top, target.s * 1.8);
    });
    stage.addEventListener('keydown', event => {
      const step = 60;
      const keys = { '+': () => zoomBy(1.4), '=': () => zoomBy(1.4), '-': () => zoomBy(1 / 1.4), '0': () => goHome(true),
        ArrowLeft: () => animateTo({ ...target, x: target.x + step }), ArrowRight: () => animateTo({ ...target, x: target.x - step }),
        ArrowUp: () => animateTo({ ...target, y: target.y + step }), ArrowDown: () => animateTo({ ...target, y: target.y - step }) };
      if (keys[event.key] && !event.target.closest('.skm-card')) { event.preventDefault(); keys[event.key](); }
    });
    if ('ResizeObserver' in window) {
      let first = true;
      new ResizeObserver(() => {
        if (first) { first = false; return; }
        const rel = { s: view.s, cx: (stageSize().w / 2 - view.x) / (B * view.s), cy: (stageSize().h / 2 - view.y) / (B * view.s) };
        fitBase();
        animateTo({ s: rel.s, x: stageSize().w / 2 - rel.cx * B * rel.s, y: stageSize().h / 2 - rel.cy * B * rel.s }, true);
      }).observe(stage);
    }

    /* ---------- fullscreen ---------- */
    function toggleFull() {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl || root.classList.contains('is-full')) {
        if (fsEl) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        root.classList.remove('is-full'); document.body.classList.remove('skm-lock');
        return;
      }
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (req) req.call(root).catch?.(() => { root.classList.add('is-full'); document.body.classList.add('skm-lock'); });
      else { root.classList.add('is-full'); document.body.classList.add('skm-lock'); }
    }
    ['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => {
      root.classList.toggle('is-fs', Boolean(document.fullscreenElement || document.webkitFullscreenElement));
      window.setTimeout(() => goHome(false), 60);
    }));

    /* ---------- journey ---------- */
    const save = () => { try { localStorage.setItem(CFG.storageKey, JSON.stringify(state.journey)); } catch (e) { /* storage blocked */ } };
    const inJourney = id => state.journey.some(j => j.id === id);
    function toggleStop(id, { quiet } = {}) {
      if (inJourney(id)) state.journey = state.journey.filter(j => j.id !== id);
      else state.journey.push({ id, nights: CFG.defaultNights });
      save(); renderJourney(); renderExplore(); drawJourney();
      if (!quiet) flash(inJourney(id) ? `${tr(byId[id].name)} ✓` : tr(byId[id].name));
      if (state.current === id) renderDialog();
    }
    function setJourney(list) {
      state.journey = list.filter(j => byId[j.id]).map(j => ({ id: j.id, nights: Math.min(CFG.maxNights, Math.max(1, j.nights | 0 || CFG.defaultNights)) }));
      save(); renderJourney(); renderExplore(); drawJourney();
    }
    function parseJourney(hash) {
      let rest = hash.replace(/^#?journey-/, '');
      const ids = Object.keys(byId).sort((a, b) => b.length - a.length);
      const out = [];
      while (rest.length) {
        const id = ids.find(k => rest.startsWith(k));
        if (!id) break;
        rest = rest.slice(id.length);
        const m = rest.match(/^(\d+)/);
        const n = m ? parseInt(m[1], 10) : CFG.defaultNights;
        rest = rest.slice(m ? m[1].length : 0).replace(/^-/, '');
        out.push({ id, nights: n });
      }
      return out;
    }
    function drawJourney() {
      journeyLayer.replaceChildren();
      Object.values(pinEls).forEach(p => { p.card.classList.remove('in-journey'); const n = p.card.querySelector('.skm-card-num'); n.hidden = true; });
      const pts = state.journey.map(j => pinEls[j.id]).filter(Boolean);
      pts.forEach((p, i) => { p.card.classList.add('in-journey'); const n = p.card.querySelector('.skm-card-num'); n.hidden = false; n.textContent = num(i + 1); });
      if (pts.length < 2) return;
      let d = `M${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i += 1) {
        const a = pts[i - 1]; const b = pts[i];
        const mx = (a.x + b.x) / 2; const my = (a.y + b.y) / 2;
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        const nx = -(b.y - a.y) / (len || 1); const ny = (b.x - a.x) / (len || 1);
        d += ` Q${(mx + nx * len * 0.18).toFixed(1)} ${(my + ny * len * 0.18).toFixed(1)} ${b.x} ${b.y}`;
      }
      sv('path', { d, class: 'j-shadow' }, journeyLayer);
      sv('path', { d, class: 'j-line', pathLength: 1 }, journeyLayer);
      sv('path', { d, class: 'j-flow' }, journeyLayer);
    }

    /* ---------- side panel ---------- */
    const TABS = [['explore', 'compass'], ['journey', 'pin']];
    function renderTabs() {
      const mk = (cls, withBadge) => TABS.map(([k, ic]) => h('button', {
        type: 'button', role: 'tab', class: `${cls}${state.tab === k ? ' is-active' : ''}`, 'aria-selected': state.tab === k ? 'true' : 'false',
        onclick: () => { state.tab = k; renderTabs(); renderPanes(); if (cls === 'skm-tb') root.classList.add('sheet-open'); }
      }, icon(ic), h('span', {}, s(k)), withBadge && k === 'journey' && state.journey.length ? h('b', { class: 'skm-badge' }, num(state.journey.length)) : null));
      tabs.replaceChildren(...mk('skm-tab', true));
      tabbar.replaceChildren(...mk('skm-tb', true));
    }
    const paneExplore = h('div', { class: 'skm-pane', 'data-pane': 'explore' });
    const paneJourney = h('div', { class: 'skm-pane', 'data-pane': 'journey' });
    panes.append(paneExplore, paneJourney);
    const searchInput = h('input', { type: 'search', class: 'skm-search', autocomplete: 'off' });
    searchInput.addEventListener('input', () => { state.query = searchInput.value.trim().toLowerCase(); renderExploreList(); });
    const exploreList = h('ul', { class: 'skm-list' });
    paneExplore.append(h('label', { class: 'skm-searchwrap' }, icon('search'), searchInput), exploreList);
    function renderExploreList() {
      const q = state.query;
      const items = DESTS.filter(d => !q || [d.name.en, d.name.ar, d.gov.en, d.gov.ar].some(v => v.toLowerCase().includes(q)));
      exploreList.replaceChildren(...(items.length ? items.map(d => h('li', { class: 'skm-row' },
        h('button', { type: 'button', class: 'skm-row-main', onclick: () => openDest(d.id) }, h('img', { src: thumb(d), alt: '', width: 48, height: 48, loading: 'lazy', decoding: 'async' }), h('span', {}, h('strong', {}, tr(d.name)), h('small', {}, tr(d.gov)))),
        h('button', { type: 'button', class: `skm-add${inJourney(d.id) ? ' is-in' : ''}`, 'aria-label': `${s(inJourney(d.id) ? 'added' : 'add')}: ${tr(d.name)}`, onclick: () => toggleStop(d.id) }, icon(inJourney(d.id) ? 'check' : 'plus'))
      )) : [h('li', { class: 'skm-empty' }, s('noResults'))]));
    }
    function renderExplore() { searchInput.placeholder = s('search'); searchInput.setAttribute('aria-label', s('search')); renderExploreList(); }
    function renderJourney() {
      const pickBtn = h('button', { type: 'button', class: `skm-btn ghost${state.picking ? ' is-on' : ''}`, onclick: () => setPicking(!state.picking) }, icon('pin'), s('pick'));
      const list = state.journey.length ? h('ol', { class: 'skm-jlist' }, state.journey.map((j, i) => {
        const d = byId[j.id];
        const btn = (ic, label, fn, dis) => h('button', { type: 'button', class: 'skm-ib', 'aria-label': s(label), title: s(label), disabled: dis || null, onclick: fn }, icon(ic));
        return h('li', { class: 'skm-jrow' },
          h('span', { class: 'skm-jnum' }, num(i + 1)),
          h('img', { src: thumb(d), alt: '', width: 46, height: 46, decoding: 'async' }),
          h('div', { class: 'skm-jbody' }, h('strong', {}, tr(d.name)),
            h('div', { class: 'skm-nights' },
              btn('minus', 'less', () => { j.nights = Math.max(1, j.nights - 1); save(); renderJourney(); }, j.nights <= 1),
              h('span', {}, nightsLabel(j.nights)),
              btn('plus', 'more', () => { j.nights = Math.min(CFG.maxNights, j.nights + 1); save(); renderJourney(); }, j.nights >= CFG.maxNights))),
          h('div', { class: 'skm-jtools' },
            btn('trash', 'remove', () => toggleStop(j.id, { quiet: true }))));
      })) : h('p', { class: 'skm-empty' }, s('emptyJourney'));
      const actions = state.journey.length ? h('div', { class: 'skm-jactions' },
        h('a', { class: 'skm-btn wa', href: waLink(), target: '_blank', rel: 'noopener' }, icon('chat'), s('whatsapp'))) : null;
      paneJourney.replaceChildren(pickBtn, list, actions || '', h('p', { class: 'skm-note' }, s('priceNote')));
      renderTabs();
    }
    function renderPanes() {
      [paneExplore, paneJourney].forEach(p => { p.hidden = p.dataset.pane !== state.tab; });
    }
    function setPicking(on) {
      state.picking = on;
      root.classList.toggle('is-picking', on);
      pickBanner.hidden = !on;
      pickBanner.replaceChildren(h('span', {}, s('picking')), h('button', { type: 'button', onclick: () => setPicking(false) }, icon('check')));
      if (on) root.classList.remove('sheet-open');
      renderJourney();
    }
    let toastTimer = 0;
    function flash(msg) { toast.textContent = msg; toast.classList.add('is-on'); clearTimeout(toastTimer); toastTimer = window.setTimeout(() => toast.classList.remove('is-on'), 2200); }

    /* ---------- WhatsApp & booking ---------- */
    function tripLines(single) {
      const list = single ? [{ id: single, nights: null }] : state.journey;
      return list.map((j, i) => `${single ? '•' : `${num(i + 1)}.`} ${tr(byId[j.id].name)}${j.nights ? ` (${nightsLabel(j.nights)})` : ''}`);
    }
    function waLink(single, extra = {}) {
      const lines = [s('waHello'), ...tripLines(single)];
      if (extra.name) lines.push(`${s('waName')}: ${extra.name}`);
      if (extra.date) lines.push(`${s('waDate')}: ${extra.date}`);
      if (extra.adults || extra.children) lines.push(`${s('waPeople')}: ${extra.adults || 0} ${s('waAdults')}, ${extra.children || 0} ${s('waChildren')}`);
      if (extra.message) lines.push(extra.message);
      return `https://wa.me/${CFG.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
    }
    let lastFocus = null;

    /* ---------- destination popup ---------- */
    function openDest(id, from) {
      if (!byId[id]) return;
      if (dialog.hidden) lastFocus = from || document.activeElement;
      state.current = id;
      Object.values(pinEls).forEach(p => p.card.classList.toggle('is-active', p.card.dataset.id === id));
      renderDialog();
      dialog.hidden = false;
      document.body.classList.add('skm-lock');
      history.replaceState(null, '', `#${id}`);
      root.dispatchEvent(new CustomEvent('skm:open', { bubbles: true, detail: { id } }));
      const box = dialog.querySelector('.skm-dialog-box'); if (box) box.scrollTop = 0;
      window.setTimeout(() => { dialog.querySelector('.skm-x')?.focus({ preventScroll: true }); if (box) box.scrollTop = 0; }, 30);
    }
    function closeDest() {
      dialog.hidden = true; state.current = null;
      Object.values(pinEls).forEach(p => p.card.classList.remove('is-active'));
      document.body.classList.remove('skm-lock');
      history.replaceState(null, '', location.pathname + location.search);
      lastFocus?.focus?.({ preventScroll: true });
    }
    function step(dir) { const i = DESTS.findIndex(d => d.id === state.current); openDest(DESTS[(i + dir + DESTS.length) % DESTS.length].id); }
    function renderDialog() {
      const d = byId[state.current];
      if (!d) return;
      const i = DESTS.indexOf(d);
      const list = items => h('ul', {}, items.map(t => h('li', {}, t)));
      const credit = d.credit ? h('a', { class: 'skm-credit', href: d.credit.source, target: '_blank', rel: 'noopener noreferrer' }, `${s('photo')}: ${d.credit.artist} · ${d.credit.license} · Wikimedia Commons`) : null;
      const added = inJourney(d.id);
      dialog.setAttribute('aria-label', tr(d.name));
      dialog.replaceChildren(h('div', { class: 'skm-dialog-box skm-dest' },
        h('button', { type: 'button', class: 'skm-x', 'aria-label': s('close'), onclick: closeDest }, icon('close')),
        h('figure', { class: 'skm-dest-media' }, h('img', { src: d.img, alt: tr(d.name) }), credit),
        h('div', { class: 'skm-dest-body' },
          h('span', { class: 'skm-gov' }, tr(d.gov)),
          h('h2', {}, tr(d.name), d.home ? h('small', {}, ` · ${s('ourHome')}`) : null),
          h('p', { class: 'skm-tagline' }, tr(d.tagline)),
          h('p', { class: 'skm-desc' }, tr(d.desc)),
          h('div', { class: 'skm-cols' }, h('div', {}, h('h3', {}, s('todo')), list(tr(d.todo))), h('div', {}, h('h3', {}, s('tours')), list(tr(d.tours)))),
          h('p', { class: 'skm-note' }, s('priceNote')),
          h('div', { class: 'skm-dest-actions' },
            h('a', { class: 'skm-btn wa', href: waLink(d.id), target: '_blank', rel: 'noopener' }, icon('chat'), s('whatsapp')),
            h('button', { type: 'button', class: `skm-btn ghost${added ? ' is-on' : ''}`, onclick: () => toggleStop(d.id) }, icon(added ? 'check' : 'plus'), s(added ? 'added' : 'add')),
            h('button', { type: 'button', class: 'skm-btn ghost', onclick: () => { const id2 = d.id; closeDest(); focusPoints([id2], 60); pinEls[id2].card.classList.add('is-active'); } }, icon('pin'), s('onMap'))),
          h('div', { class: 'skm-dest-nav' },
            h('button', { type: 'button', class: 'skm-ib', 'aria-label': s('prev'), onclick: () => step(-1) }, icon(isAr() ? 'arrowR' : 'arrowL')),
            h('span', {}, `${num(i + 1)} / ${num(DESTS.length)}`),
            h('button', { type: 'button', class: 'skm-ib', 'aria-label': s('next'), onclick: () => step(1) }, icon(isAr() ? 'arrowL' : 'arrowR'))))));
    }
    // focus trap + Escape for the destination dialog
    document.addEventListener('keydown', event => {
      const open = !dialog.hidden ? dialog : null;
      if (!open) return;
      if (event.key === 'Escape') { event.preventDefault(); closeDest(); return; }
      if (event.key === 'Tab') {
        const f = [...open.querySelectorAll('button, a[href], input, textarea, select')].filter(n => !n.disabled && n.offsetParent !== null);
        if (!f.length) return;
        if (event.shiftKey && document.activeElement === f[0]) { event.preventDefault(); f[f.length - 1].focus(); } else if (!event.shiftKey && document.activeElement === f[f.length - 1]) { event.preventDefault(); f[0].focus(); }
      }
    });
    dialog.addEventListener('click', event => { if (event.target === dialog) closeDest(); });

    /* ---------- text in the active language ---------- */
    function renderText() {
      root.setAttribute('dir', isAr() ? 'rtl' : 'ltr');
      controls.querySelectorAll('.skm-ctrl').forEach(b => { b.setAttribute('aria-label', s(b.dataset.label)); b.title = s(b.dataset.label); });
      stage.setAttribute('aria-label', isAr() ? 'خريطة مصر التفاعلية' : 'Interactive map of Egypt');
      DESTS.forEach(d => {
        const { card } = pinEls[d.id];
        card.querySelector('.skm-card-name').textContent = tr(d.name) + (d.home ? ` · ${s('ourHome')}` : '');
        card.setAttribute('aria-label', tr(d.name));
      });
      renderTabs(); renderPanes(); renderExplore(); renderJourney(); drawJourney();
      if (!dialog.hidden) renderDialog();
      if (!pickBanner.hidden) setPicking(true);
    }
    const hadAr = v => (v || '').split(/\s+/).includes('ar');
    new MutationObserver(muts => { if (muts.some(m => hadAr(m.oldValue) !== document.body.classList.contains('ar'))) renderText(); })
      .observe(document.body, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });

    /* ---------- pause animation when hidden or off-screen ---------- */
    const pause = on => {
      root.classList.toggle('is-paused', on);
      try { on ? svg.pauseAnimations() : svg.unpauseAnimations(); } catch (e) { /* older browsers */ }
    };
    if (!motionOn) pause(true);
    else {
      let onScreen = true;
      if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; pause(!onScreen || document.hidden); }, { threshold: 0.05 }).observe(root);
      document.addEventListener('visibilitychange', () => pause(document.hidden || !onScreen));
    }

    /* ---------- start ---------- */
    try { const saved = JSON.parse(localStorage.getItem(CFG.storageKey) || '[]'); if (Array.isArray(saved)) state.journey = saved.filter(j => byId[j.id]); } catch (e) { /* ignore */ }
    fitBase();
    goHome(false);
    renderText();
    window.requestAnimationFrame(() => root.classList.add('is-ready'));
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash.startsWith('journey-')) {
      const parsed = parseJourney(hash);
      if (parsed.length) { setJourney(parsed); state.tab = 'journey'; renderTabs(); renderPanes(); window.setTimeout(() => focusPoints(parsed.map(j => j.id), 90), 900); }
    } else if (byId[hash]) window.setTimeout(() => openDest(hash), motionOn ? 1600 : 0);

    /* ---------- public API ---------- */
    window.SKM = {
      open: id => openDest(id),
      add: id => { if (byId[id] && !inJourney(id)) toggleStop(id); },
      setLang: lang => { const ar = lang === 'ar'; if (ar !== isAr() && typeof window.applyLanguage === 'function') { window.applyLanguage(ar); try { localStorage.setItem('shakalista-lang', ar ? 'ar' : 'en'); } catch (e) { /* ignore */ } } },
      journey: () => state.journey.map(j => ({ ...j })),
      // used by the travel page sections (governorates, packages)
      focus: ids => { const ok = (ids || []).filter(i => byId[i]); if (ok.length) focusPoints(ok, ok.length > 1 ? 110 : 60); else goHome(true); },
      highlight: ids => {
        const set = ids && ids.length ? new Set(ids) : null;
        Object.values(pinEls).forEach(p => { const dim = !!set && !set.has(p.card.dataset.id); p.card.classList.toggle('is-dim', dim); p.dot.classList.toggle('is-dim', dim); });
      },
      mark: (ids, cls) => Object.values(pinEls).forEach(p => p.card.classList.toggle(cls, (ids || []).includes(p.card.dataset.id)))
    };
    root.dispatchEvent(new CustomEvent('skm:ready', { bubbles: true }));
  }

  /* =========================================================
     HOME TEASER: static artwork + dots that link to the map
     ========================================================= */
  function mountTeaser(host) {
    const svg = sv('svg', { viewBox: `0 0 ${W} ${H}`, class: 'skm-svg teaser', role: 'img' });
    drawMap(svg, { animated: !reduce && !saveData });
    const dots = sv('g', { class: 't-dots' }, svg);
    const labels = [];
    DESTS.forEach((d, i) => {
      const [x, y] = P(d.lat, d.lon);
      const a = sv('a', { href: `travel#${d.id}`, class: `t-dot${d.home ? ' is-home' : ''}`, style: `--i:${i}` }, dots);
      sv('circle', { cx: x, cy: y, r: 16, class: 'hit' }, a);
      sv('circle', { cx: x, cy: y, r: 6, class: 'dot' }, a);
      const t = sv('text', { x: x + (d.side === 'l' ? -12 : 12), y: y + 5, 'text-anchor': d.side === 'l' ? 'end' : 'start' }, a);
      labels.push([t, d]);
    });
    const paint = () => { svg.setAttribute('aria-label', isAr() ? 'خريطة وجهات شكليستا في مصر' : 'Map of Shakalista destinations in Egypt'); labels.forEach(([t, d]) => { t.textContent = tr(d.name); }); };
    paint();
    host.append(svg);
    new MutationObserver(paint).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        host.classList.toggle('is-on', e.isIntersecting);
        try { e.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations(); } catch (err) { /* ignore */ }
      }, { threshold: 0.1 }).observe(host);
    }
  }

  document.querySelectorAll('[data-skm]').forEach(mountApp);
  document.querySelectorAll('[data-skm-teaser]').forEach(mountTeaser);
})();
