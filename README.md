<div align="center">

<img src="assets/brand-mark.webp" alt="Shakalista" width="110">

# Shakalista · شكليستا

**From Egypt to the World — من مصر إلى العالم**

A bilingual (Arabic / English) website for Shakalista: Egypt travel & trips from Luxor, and digital marketing services.

موقع ثنائي اللغة (عربي / إنجليزي) لشكليستا: رحلات وسفر داخل مصر انطلاقًا من الأقصر، وخدمات تسويق رقمي.

**Live site:** https://eng-mahmoud-mokhtar.github.io/shakalista-website/

![Shakalista — home page](docs/screenshots/home-desktop.webp)

</div>

## عن المشروع

شكليستا علامة مصرية من الأقصر تجمع بين **السفر والرحلات** و**التسويق الرقمي**. الموقع مبني بالكامل كصفحات ثابتة (HTML / CSS / JavaScript) بدون أي إطار عمل، ويدعم العربية والإنجليزية مع التبديل الفوري بينهما.

## الصفحات

| الصفحة | الوصف |
| --- | --- |
| `index.html` | الرئيسية: البانر، عوالم شكليستا، خريطة مصر، الحلول الرقمية والهدايا |
| `travel.html` | السفر والرحلات: خريطة تفاعلية لـ 23 وجهة مع «رحلتي»، وخدمات الرحلات النيلية والطيران والتنقلات |
| `digital.html` | التسويق الرقمي: إدارة منصات التواصل، الحملات الإعلانية، المواقع، التطبيقات والهوية البصرية، ومن أعمالنا: **Shakalista AI Office** |
| `story.html` | قصتنا: حكاية أحمد «شَكَل» وإرث شكليستا |
| `contact.html` | تواصل معنا: نموذج يصل مباشرة إلى البريد، مع واتساب وفيسبوك وإنستجرام |

## Screenshots · لقطات

| Travel map · خريطة الرحلات | Digital marketing · التسويق الرقمي |
| --- | --- |
| ![Travel page](docs/screenshots/travel-desktop.webp) | ![Digital page](docs/screenshots/digital-desktop.webp) |

| Home (mobile) | Travel (mobile) | Story (mobile) |
| --- | --- | --- |
| <img src="docs/screenshots/home-mobile.webp" width="240" alt="Home on mobile"> | <img src="docs/screenshots/travel-mobile.webp" width="240" alt="Travel on mobile"> | <img src="docs/screenshots/story-mobile.webp" width="240" alt="Story on mobile"> |

## Features · المميزات

- **Arabic & English** with full RTL/LTR switching, remembered between visits.
- **Interactive map of Egypt** (`js/shakalista-map.js`): 23 destinations, search, details for each place, and a personal “My journey” planner with nights per stop, shareable through WhatsApp.
- **Contact form → email**: messages are sent straight to the team inbox through [FormSubmit](https://formsubmit.co), with WhatsApp as a fallback.
- **Motion** with GSAP + ScrollTrigger, respecting `prefers-reduced-motion`; heavy ambient effects are turned off on phones.
- **Performance**: WebP images sized to their display, small copies for device mock-ups, preloaded fonts, no horizontal overflow on any screen size.
- **Responsive**: checked at 390px (phone), 768px (tablet) and desktop.

## Deployment · النشر

The site deploys automatically to **GitHub Pages** on every push to `main`, through [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds `dist/` and publishes it.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Build · البناء

```bash
node scripts/build.mjs
```

Creates `dist/`: the five pages, `js/`, minified CSS, and only the assets the site references. The build fails if a page points to a missing file.

## Run locally · التشغيل محليًا

No build step. Serve the folder with any static server:

```bash
python -m http.server 5500
# then open http://localhost:5500
```

## Configuration · الإعدادات

All site settings live in [`js/config.js`](js/config.js):

| Setting | Purpose |
| --- | --- |
| `whatsappNumber` | WhatsApp number (international format, digits only) |
| `contactEmail` | Inbox that receives contact-form messages. The first message sends a one-time FormSubmit activation link to this inbox. |
| `defaultNights`, `maxNights` | Defaults for the journey planner |

Destinations and their content are in [`js/destinations.js`](js/destinations.js).

## Project structure · هيكل المشروع

```
├── index.html, travel.html, digital.html, story.html, contact.html
├── css/        style.css (base), pages.css (pages & components), motion.css
├── js/         main.js, digital.js, motion.js, shakalista-map.js, destinations.js, egypt-map-data.js, config.js
│   └── vendor/ gsap.min.js, ScrollTrigger.min.js
├── assets/     images (WebP), fonts (Reem Kufi, Tajawal), small mock-up copies in assets/mini/
└── docs/       README screenshots
```

## Credits

- Fonts: Reem Kufi and Tajawal (SIL Open Font License).
- Animation: [GSAP](https://gsap.com) and ScrollTrigger.
- Some travel photos from [Unsplash](https://unsplash.com) (Unsplash License).

---

<div align="center">© 2026 Shakalista · <a href="https://shakalista-eg.com">shakalista-eg.com</a></div>
