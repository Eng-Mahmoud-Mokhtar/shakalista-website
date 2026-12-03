document.documentElement.classList.add('js');

// First-visit intro: stays at least 0.9s, leaves as soon as the page is ready (max 2s).
const intro = document.getElementById('intro');
if (intro) {
  const started = performance.now();
  let closed = false;
  const closeIntro = () => {
    if (closed) return;
    closed = true;
    window.setTimeout(() => {
      intro.classList.add('is-done');
      window.setTimeout(() => intro.remove(), 700);
    }, Math.max(0, 900 - (performance.now() - started)));
    try { sessionStorage.setItem('shk-intro', '1'); } catch (error) { /* private mode */ }
  };
  if (document.documentElement.classList.contains('no-intro')) intro.remove();
  else {
    if (document.readyState === 'complete') closeIntro();
    else window.addEventListener('load', closeIntro, { once: true });
    window.setTimeout(closeIntro, 2000);
  }
}

const nav = document.querySelector('nav');
const navLogo = nav?.querySelector(':scope > a .logo-img');
if (navLogo) navLogo.src = 'assets/intro-logo.webp';
let scrollUpdatePending = false;
const setNav = () => {
  if (scrollUpdatePending) return;
  scrollUpdatePending = true;
  requestAnimationFrame(() => {
    nav?.classList.toggle('scrolled', window.scrollY > 24);
    scrollUpdatePending = false;
  });
};
window.addEventListener('scroll', setNav, { passive: true });
setNav();

const burger = document.querySelector('.burger');
const menu = document.querySelector('nav ul');
if (menu) menu.id = 'primary-menu';
function setMenuOpen(open) {
  menu?.classList.toggle('open', open);
  burger?.setAttribute('aria-expanded', open ? 'true' : 'false');
  burger?.setAttribute('aria-label', open
    ? (isArabic ? 'إغلاق القائمة' : 'Close menu')
    : (isArabic ? 'فتح القائمة' : 'Open menu'));
  burger?.setAttribute('aria-controls', 'primary-menu');
  burger?.replaceChildren(document.createTextNode(open ? '×' : '☰'));
  document.body.classList.toggle('lock', open);
}
burger?.addEventListener('click', () => setMenuOpen(menu?.classList.contains('open') !== true));
menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.classList.contains('open')) setMenuOpen(false);
});

const langButton = document.querySelector('.lang');
let isArabic = localStorage.getItem('shakalista-lang') === 'ar';
// Clear language-switch labels.
function applyLanguage(ar) {
  isArabic = ar;
  document.documentElement.dir = ar ? 'rtl' : 'ltr';
  document.body.classList.toggle('ar', ar);
  document.documentElement.lang = ar ? 'ar' : 'en';
  document.querySelectorAll('[data-en][data-ar]').forEach(el => el.textContent = el.getAttribute(ar ? 'data-ar' : 'data-en'));
  document.querySelectorAll('[data-ph-en][data-ph-ar]').forEach(el => el.placeholder = el.getAttribute(ar ? 'data-ph-ar' : 'data-ph-en'));
  document.querySelectorAll('[data-alt-en][data-alt-ar]').forEach(el => el.alt = el.getAttribute(ar ? 'data-alt-ar' : 'data-alt-en'));
  document.querySelectorAll('option[data-en][data-ar]').forEach(el => el.textContent = el.getAttribute(ar ? 'data-ar' : 'data-en'));
  if (langButton) {
    langButton.textContent = ar ? 'English · EN' : 'العربية · AR';
    langButton.setAttribute('aria-label', ar ? 'Switch to English' : 'Switch to Arabic');
  }
}

const arabicCopyFixes = new Map([
  ['قل مرحباً', 'يسعدنا تواصلك'],
  ['ابدأ الحديث من هنا.', 'ابدأ الحوار معنا.'],
  ['رحلات صُنعت بإتقان', 'رحلات صُممت بعناية'],
  ['كل قطعة تحمل روح النيل وروح مصر. أنت لا تشتري منتجاً فقط — بل تصبح جزءاً من حكاية بدأت على مركب في النهر.', 'كل قطعة تحمل روح النيل ونبض مصر. أنت لا تشتري قطعة فحسب، بل تصبح جزءًا من حكاية بدأت على متن مركب في النيل.'],
  ['في ذكرى محبة', 'وفاءً لذكراه'],
  ['هو بدأ الحكاية… ومعاً نحافظ على بقاءها.', 'هو بدأ الحكاية… ومعًا نحافظ على بقائها.'],
  ['إذا كانت لك ذكرى خاصة به أو تجربة مع شكليستا، يسعدنا أن تسمع حكايتك.', 'إذا كانت لك ذكرى خاصة به أو تجربة مع شكليستا، يسعدنا أن نسمع حكايتك.'],
  ['شاركوا منشوراً وحددوا حساباتنا. رجاءً ادعوا لأحمد بطيب الذكر.', 'شاركوا منشورًا وأشيروا إلى حساباتنا. نرجو أن تذكروه في دعائكم.']
]);
document.querySelectorAll('[data-ar]').forEach(el => {
  const corrected = arabicCopyFixes.get(el.getAttribute('data-ar'));
  if (corrected) el.setAttribute('data-ar', corrected);
});

const serviceOptions = [
  ['Social Media Management', 'إدارة حسابات التواصل الاجتماعي'],
  ['Digital Marketing & Advertising', 'التسويق الرقمي والإعلانات'],
  ['Website Development', 'تصميم وتطوير المواقع'],
  ['Mobile App Development', 'تطوير تطبيقات الهاتف'],
  ['E-commerce & Online Stores', 'التجارة الإلكترونية والمتاجر الرقمية'],
  ['Branding & Content Production', 'بناء الهوية وإنتاج المحتوى'],
  ['Travel & Tourism', 'السياحة والسفر'],
  ['Heritage Crafts & Products', 'الحرف والمنتجات التراثية']
];
document.querySelectorAll('select[name="service"]').forEach(select => {
  const options = serviceOptions.map(([english, arabic]) => {
    const option = document.createElement('option');
    option.value = english;
    option.dataset.en = english;
    option.dataset.ar = arabic;
    option.textContent = document.documentElement.lang === 'ar' ? arabic : english;
    return option;
  });
  select.replaceChildren(...options);
});

applyLanguage(isArabic);
langButton?.addEventListener('click', () => {
  applyLanguage(!isArabic);
  localStorage.setItem('shakalista-lang', isArabic ? 'ar' : 'en');
});

// Language switch: short code with a bidirectional switch arrow.
function applyLanguageLabel(ar) {
  if (!langButton) return;
  langButton.textContent = ar ? 'EN ⇄' : 'AR ⇄';
  langButton.setAttribute('aria-label', ar ? 'Switch to English' : 'Switch to Arabic');
}

// Reuse the existing language application, adding the compact label.
const originalApplyLanguageLabel = applyLanguage;
applyLanguage = function(ar) {
  originalApplyLanguageLabel(ar);
  applyLanguageLabel(ar);
};
applyLanguageLabel(isArabic);

const revealObserver = 'IntersectionObserver' in window
  ? new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    }), { threshold: 0.12 })
  : null;
document.querySelectorAll('.rv').forEach(el => revealObserver ? revealObserver.observe(el) : el.classList.add('visible'));

document.querySelectorAll('img').forEach(img => {
  img.addEventListener('error', () => {
    if (!img.closest('.logo-img')) img.style.opacity = '0';
  });
});

// Reliable fallbacks for missing media files.
document.querySelectorAll('img').forEach(img => {
  img.addEventListener('error', () => {
    if (!img.classList.contains('logo-img') && !img.dataset.fallback) {
      img.dataset.fallback = 'true';
      img.src = 'assets/welcome.webp';
    }
  }, { once: true });
});

// Remove broken hero video requests and keep the animated canvas fallback.
document.querySelectorAll('video').forEach(video => {
  video.addEventListener('error', () => video.remove());
});

// Official portrait logo used for every visible logo and browser tab.
const newLogo = 'assets/brand-mark.webp';
document.querySelectorAll('img').forEach(img => {
  if (img === navLogo) return;
  if (img.classList.contains('logo-img') || img.src.includes('WhatsApp_Image_2026-11-24')) {
    img.src = newLogo;
  }
});

document.querySelectorAll('.story-legacy-logo').forEach(img => {
  img.src = 'assets/Shakalista Egypt Logo Portrait.webp';
});

const form = document.querySelector('form:not([data-ct-form])');
form?.addEventListener('submit', event => {
  event.preventEventDefault?.();
  event.preventDefault();
  const button = form.querySelector('button');
  if (!button) return;
  button.textContent = document.documentElement.lang === 'ar' ? 'تم إرسال الرسالة' : 'Message sent';
  button.disabled = true;
  setTimeout(() => { button.textContent = document.documentElement.lang === 'ar' ? 'إرسال' : 'Send'; button.disabled = false; form.reset(); }, 2500);
});

function applyArabicMenuOrder(ar) {
  const menu = document.querySelector('nav ul');
  if (!menu) return;
  const langItem = menu.querySelector('.lang')?.closest('li');
  const linkItems = [...menu.querySelectorAll('li')].filter(item => item !== langItem);
  const getItem = (href) => linkItems.find(item => item.querySelector(`a[href="${href}"]`));
  const desired = [getItem('./'), getItem('story'), getItem('digital'), getItem('travel'), getItem('contact'), langItem];
  desired.filter(Boolean).forEach(item => menu.appendChild(item));
}

const originalApplyMenuLanguage = applyLanguage;
applyLanguage = function(ar) {
  originalApplyMenuLanguage(ar);
  applyArabicMenuOrder(ar);
};
applyArabicMenuOrder(isArabic);

// Clean addresses: an old link like /digital.html shows as /digital (and /index.html as /)
if (/\.html$/.test(location.pathname)) {
  history.replaceState(history.state, '', location.pathname.replace(/index\.html$/, '').replace(/\.html$/, '') + location.search + location.hash);
}
const pageName = window.location.pathname.split('/').pop()?.replace('.html', '') || 'index';
document.querySelector('.ph')?.classList.add(`ph-${pageName}`);

const photo = (url, altEn, altAr, credit) => {
  const image = document.createElement('img');
  image.src = url.startsWith('http') || url.startsWith('assets/')
    ? url
    : `https://images.unsplash.com/${url}?auto=format&fit=crop&w=900&q=76`;
  image.alt = altEn;
  image.dataset.altEn = altEn;
  image.dataset.altAr = altAr;
  image.loading = 'lazy';
  image.decoding = 'async';
  image.fetchPriority = 'low';
  if (credit) {
    image.dataset.credit = `${credit.artist} · ${credit.license}`;
    image.dataset.creditUrl = credit.source;
  }
  image.addEventListener('error', () => {
    const wrapper = image.parentElement;
    image.remove();
    wrapper?.classList.add('media-fallback');
  }, { once: true });
  return image;
};

function addPhotoCredit(parent, image) {
  const credit = image.dataset.credit;
  const url = image.dataset.creditUrl;
  if (!credit || !url) return;
  const link = document.createElement('a');
  link.className = 'photo-credit';
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = credit;
  link.setAttribute('aria-label', `Image credit: ${credit}`);
  parent.append(link);
}

const bannerCredits = {};
const bannerCredit = bannerCredits[pageName];
const pageBanner = document.querySelector('.ph');
if (bannerCredit && pageBanner) {
  const link = document.createElement('a');
  link.className = 'banner-credit';
  link.href = bannerCredit[1];
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = `Image: ${bannerCredit[0]} · Wikimedia Commons`;
  pageBanner.append(link);
}
// Home hero film: chosen per screen size, starts after load, pauses off-screen,
// and fades over the loop seam. The poster stays if video can't play.
const heroVideo = document.querySelector('.hero-video');
if (heroVideo) {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData;
  if (!calm && !saveData) {
    heroVideo.src = window.innerWidth < 760 ? heroVideo.dataset.srcSm : heroVideo.dataset.src;
    heroVideo.preload = 'auto';
    const show = () => heroVideo.classList.add('is-ready');
    heroVideo.addEventListener('playing', show);
    heroVideo.addEventListener('timeupdate', () => {
      const left = heroVideo.duration - heroVideo.currentTime;
      heroVideo.classList.toggle('is-seam', left < 0.7 || heroVideo.currentTime < 0.35);
    });
    const play = () => heroVideo.play().catch(() => {});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : heroVideo.pause())).observe(heroVideo);
    } else {
      play();
    }
    document.addEventListener('visibilitychange', () => (document.hidden ? heroVideo.pause() : play()));
  }
}

document.querySelectorAll('.ph').forEach(header => {
  const motifs = document.createElement('div');
  motifs.className = 'pharaonic-motifs';
  motifs.setAttribute('aria-hidden', 'true');
  ['𓋹', '𓂀', '𓆣', '𓇳'].forEach((symbol, index) => {
    const glyph = document.createElement('span');
    glyph.textContent = symbol;
    glyph.style.left = `${10 + index * 23}%`;
    glyph.style.top = index % 2 ? '67%' : '23%';
    glyph.style.animationDelay = `${index * -.9}s`;
    motifs.append(glyph);
  });
  header.append(motifs);
});

const heritage = {
  tutankhamun: {
    url: 'assets/heritage/tutankhamun-mask.webp',
    credit: { artist: 'Egyptiankeng', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:The_golden_mask_of_Pharaoh_Tutankhamun_(GEM).jpg' }
  },
  karnak: {
    url: 'assets/heritage/karnak-columns.webp',
    credit: { artist: 'Tim Adams', license: 'CC BY 3.0', source: 'https://commons.wikimedia.org/wiki/File:Columns_at_Hypostyle_hall_of_Karnak_Temple_in_Luxor_Egypt.jpg' }
  },
  alabaster: {
    url: 'assets/heritage/alabaster-vase.webp',
    credit: { artist: 'BrokenSphere', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Egyptian_alabaster_vase_REM.JPG' }
  },
  perfumeJar: {
    url: 'assets/heritage/perfume-vessel.webp',
    credit: { artist: 'SpeakingArch', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Alabastron,_Egyptian_perfume_jar,_Ptolemaic_Period_(332-30_BCE);_Napoli,_Made_of_alabaster.jpg' }
  },
  nubianPottery: {
    url: 'assets/heritage/nubian-pottery.webp',
    credit: { artist: 'Silar', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:02022_1359_Nubian_pottery_from_the_cemeteries_of_el-Kubanieh_and_Turah,_H_Junker.jpg' }
  },
  papyrus: {
    url: 'assets/heritage/papyrus-ani.webp',
    credit: { artist: 'British Museum facsimile · Public domain', license: 'Public domain', source: 'https://commons.wikimedia.org/wiki/File:Papyrus_of_Ani,_plate_31_-_Basti.jpg' }
  },
  scarab: {
    url: 'assets/heritage/scarab.webp',
    credit: { artist: 'The Walters Art Museum · Public domain', license: 'Public domain', source: 'https://commons.wikimedia.org/wiki/File:Egyptian_-_Heart_Scarab_-_Walters_4281_-_Impression.jpg' }
  },
  linen: {
    url: 'assets/heritage/egyptian-linen.webp',
    credit: { artist: 'Daderot', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Fragment_of_a_tunic,_Egypt,_Byzantine_Period,_5th-6th_centuries_AD,_linen,_pigment_-_Oriental_Institute_Museum,_University_of_Chicago_-_DSC07899.JPG' }
  },
  herbs: {
    url: 'assets/heritage/egyptian-herbs.webp',
    credit: { artist: 'Effeietsanders', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Egypt_042.JPG' }
  }
};

// Digital services: cursor spotlight (one rAF per frame, fine pointers only)
if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.dsx-card').forEach(card => {
    let frame = 0;
    card.addEventListener('pointermove', event => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
        frame = 0;
      });
    }, { passive: true });
  });
}

const contactIcons = {
  Website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
  WhatsApp: '<path d="M5 19l1-3a8 8 0 1 1 3 3z"/><path d="M9 9c1 3 2 4 5 5l1-1 2 1-1 2c-4 0-8-4-8-8l2-1 1 2z"/>',
  Facebook: '<path d="M14 21v-8h3l.5-3H14V8c0-1 .4-2 2-2h2V3h-3c-3 0-4 2-4 5v2H8v3h3v8z"/>',
  Instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="solid" cx="18" cy="6" r="1"/>'
};
document.querySelectorAll('.split > .rv p').forEach(paragraph => {
  const method = paragraph.querySelector('[data-en]')?.getAttribute('data-en')?.replace(':', '');
  const path = method ? contactIcons[method] : null;
  if (!path) return;
  paragraph.classList.add('contact-method');
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('class', 'contact-icon');
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = path;
  paragraph.prepend(icon);
});

const previousLanguageApply = applyLanguage;
applyLanguage = function(ar) {
  previousLanguageApply(ar);
  document.querySelectorAll('[data-alt-en][data-alt-ar]').forEach(el => el.alt = el.getAttribute(ar ? 'data-alt-ar' : 'data-alt-en'));
};

function localizedText(en, ar) {
  const span = document.createElement('span');
  span.dataset.en = en;
  span.dataset.ar = ar;
  span.textContent = isArabic ? ar : en;
  return span;
}

function footerLink(labelEn, labelAr, href, external = false) {
  const link = document.createElement('a');
  link.href = href;
  link.append(localizedText(labelEn, labelAr));
  if (external) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
  return link;
}

function footerColumn(titleEn, titleAr, links) {
  const column = document.createElement('div');
  const heading = document.createElement('h3');
  heading.append(localizedText(titleEn, titleAr));
  column.append(heading);
  links.forEach(link => column.append(footerLink(...link)));
  return column;
}

const siteFooter = document.querySelector('footer');
if (siteFooter) {
  siteFooter.classList.add('site-footer');
  const content = document.createElement('div');
  content.className = 'wrap';

  const brand = document.createElement('div');
  brand.className = 'footer-brand';
  const logo = document.createElement('img');
  logo.className = 'logo-img';
  logo.src = newLogo;
  logo.alt = 'Shakalista';
  brand.append(logo);
  const tagline = document.createElement('p');
  tagline.className = 'footer-tagline';
  tagline.append(localizedText('From Luxor to the world, with the soul of Egypt.', 'من الأقصر إلى العالم… بروح مصر.'));
  const description = document.createElement('p');
  description.append(localizedText(
    'We carry Egypt into a piece you keep, a journey you live, and a digital presence worthy of your brand.',
    'نحمل لك مصر في قطعة تقتنيها، ورحلة تعيشها، وحضور رقمي يليق بعلامتك.'
  ));
  brand.append(tagline, description);

  const explore = footerColumn('Explore', 'استكشفوا', [
    ['Home', 'الرئيسية', './'],
    ['Our Story', 'قصتنا', 'story'],
    ['Digital Marketing', 'التسويق الرقمي', 'digital'],
    ['Travel & Trips', 'السفر والرحلات', 'travel'],
    ['Contact', 'تواصلوا معنا', 'contact']
  ]);
  const discover = footerColumn('Discover', 'اكتشفوا', [
    ['Egypt on the map', 'مصر على الخريطة', 'travel'],
    ['Nile cruises & tours', 'رحلات النيل والجولات', 'travel'],
    ['Social media & ads', 'السوشيال ميديا والإعلانات', 'digital'],
    ['Websites & apps', 'المواقع والتطبيقات', 'digital'],
    ['Handmade gifts & keepsakes', 'الهدايا والتذكارات اليدوية', 'travel#gifts']
  ]);
  // Get in touch: icons only, each with an accessible name
  const contact = footerColumn('Get in touch', 'تواصلوا معنا', []);
  const socials = document.createElement('div');
  socials.className = 'footer-socials';
  [
    ['Website', 'Shakalista-eg.com', 'https://shakalista-eg.com', 'is-web'],
    ['WhatsApp', 'WhatsApp', 'https://wa.me/201006089554', 'is-wa'],
    ['Facebook', 'Facebook', 'https://www.facebook.com/profile.php?id=61583147832233', 'is-fb'],
    ['Instagram', 'Instagram @shak_alist', 'https://www.instagram.com/shak_alist', 'is-ig']
  ].forEach(([icon, label, href, cls]) => {
    const a = document.createElement('a');
    a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
    a.className = `footer-social ${cls}`;
    a.setAttribute('aria-label', label); a.title = label;
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${contactIcons[icon]}</svg>`;
    socials.append(a);
  });
  contact.append(socials);
  content.append(brand, explore, discover, contact);
  siteFooter.replaceChildren(content);

  const copyright = document.createElement('p');
  copyright.className = 'cp';
  copyright.append(localizedText('© 2026 Shakalista · From Egypt to the world.', '© 2026 شكليستا · من مصر إلى العالم.'));
  siteFooter.append(copyright);
}

applyLanguage(isArabic);
document.documentElement.classList.remove('pre-ar');
window.addEventListener('pageshow', () => {
  const savedLanguage = localStorage.getItem('shakalista-lang') === 'ar';
  if (savedLanguage !== isArabic) applyLanguage(savedLanguage);
});
window.addEventListener('storage', event => {
  if (event.key === 'shakalista-lang') applyLanguage(event.newValue === 'ar');
});
// Prefetch internal pages on hover/touch so the next page opens instantly.
const prefetched = new Set();
const prefetchPage = event => {
  const link = event.target.closest?.('a[href]');
  if (!link || link.target === '_blank') return;
  const url = new URL(link.href, location.href);
  // only our own pages (clean names like "story", or the home "./"), not files such as images
  const isPage = !/\.[a-z0-9]+$/i.test(url.pathname) || url.pathname.endsWith('.html');
  if (!isPage || url.origin !== location.origin || url.pathname === location.pathname || prefetched.has(url.pathname)) return;
  prefetched.add(url.pathname);
  const hint = document.createElement('link');
  hint.rel = 'prefetch';
  hint.href = url.pathname;
  document.head.append(hint);
};
document.addEventListener('pointerover', prefetchPage, { passive: true });
document.addEventListener('touchstart', prefetchPage, { passive: true });

// Services page: highlight the tab of the section currently on screen.
const sectionTabs = [...document.querySelectorAll('.svc-tabs a[href^="#"]')];
if (sectionTabs.length && 'IntersectionObserver' in window) {
  const tabFor = new Map(sectionTabs.map(tab => [tab.getAttribute('href').slice(1), tab]));
  const setActive = id => sectionTabs.forEach(tab => tab.classList.toggle('is-active', tab === tabFor.get(id)));
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.dataset.tab); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('[data-tab]').forEach(section => sectionObserver.observe(section));
  // Keep the active tab visible inside the scrollable tab bar on phones.
  sectionTabs.forEach(tab => tab.addEventListener('click', () => setActive(tab.getAttribute('href').slice(1))));
}
