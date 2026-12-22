/* =========================================================
   Shakalista seasonal campaigns: edit this file only.

   - A campaign turns on by itself between `start` and `end`
     (times carry Cairo's offset, +02:00, so they are the same for
     every visitor) and the site goes back to normal after `end`.
   - enabled: false switches a campaign off without deleting it.
   - countdown.target: the clock disappears once it is reached,
     while the rest of the campaign stays on until `end`.
   - effects: default snow / garland. Visitors can still turn the
     effects off with the ✦ button (remembered on their device).
   - Preview any time: add ?season=<id> to a page address.
     Hide it: ?season=off
   - Reuse for Ramadan, Eid, Easter or summer: copy a campaign,
     give it a new id, dates, colours, texts and packages.

   Packages: every field except id, title and gov is optional.
   Fill in only what the owner has approved:
     duration:   { days: 3, nights: 2 }
     itinerary:  [T('Day 1 · …', 'اليوم 1 · …'), …]
     included / excluded: [T('…', '…'), …]
     price:      { from: { USD: 350, EGP: 17000 }, basis: 'person' | 'group' | 'private' }
                 leave null to show "Request a Quote"
     availability: 'available' | 'limited' | 'full' | null (null = "Ask for availability")
   badge: christmas | newyear | winter | holiday
   types: nile | desert | redsea | culture | family | private | transfer
   dests: ids from js/destinations.js (pins on the travel map)
   gov:   id from js/governorates.js, or 'egypt' for several
   ========================================================= */
(() => {
  const T = (en, ar) => ({ en, ar });

  window.SHK_SEASON_CONFIG = {
    campaigns: [
      {
        id: 'xmas-2027',
        enabled: true,
        name: T('Shakalista — Christmas & New Year 2027', 'شكليستا — الكريسماس ورأس السنة 2027'),
        start: '2026-12-22T00:00:00+02:00',
        end: '2027-01-08T23:59:59+02:00',
        countdown: { target: '2027-01-01T00:00:00+02:00', label: T('Countdown to 2027', 'العد التنازلي لعام 2027') },
        effects: { snow: true, decorations: true },
        colors: { deep: '#0B3026', gold: '#D4AF37', red: '#A6192E', ivory: '#FFF8EE' },

        hero: {
          image: 'assets/hero/pyramids-sunset.webp',
          badge: T('Christmas & New Year 2027', 'الكريسماس ورأس السنة 2027'),
          title: T('Celebrate Christmas & New Year in Egypt', 'احتفل بالكريسماس ورأس السنة في مصر'),
          subtitle: T('Discover unforgettable destinations, magical Nile cruises, desert adventures, and extraordinary holiday experiences with Shakalista.',
            'اكتشف أجمل الوجهات السياحية واستمتع برحلات النيل والمغامرات الصحراوية وتجارب استثنائية مع شكلستا.'),
          primary: { label: T('Explore Holiday Trips', 'اكتشف رحلات الأعياد'), href: 'travel#holidays' },
          secondary: { label: T('Plan Your Holiday', 'خطط لرحلتك'), href: 'contact?destinations=&message=Holiday%20plan%3A%20Christmas%20%26%20New%20Year%202027#form' },
          highlights: [
            { label: T('Nile cruises', 'رحلات النيل'), href: 'travel#exp-nile' },
            { label: T('Desert adventures', 'مغامرات الصحراء'), href: 'travel#exp-desert' },
            { label: T('Red Sea holidays', 'عطلات البحر الأحمر'), href: 'travel#exp-redsea' },
          ],
        },

        travel: {
          kicker: T('Christmas & New Year 2027', 'الكريسماس ورأس السنة 2027'),
          title: T('Christmas & New Year experiences', 'تجارب الكريسماس ورأس السنة'),
          intro: T('Holiday journeys across Egypt, from the Pyramids and the Nile to the oases and the Red Sea. Every programme is arranged around your dates.',
            'رحلات الأعياد في كل مصر، من الأهرامات والنيل إلى الواحات والبحر الأحمر. كل برنامج بيتنسّق حسب مواعيدك.'),
          featuredTitle: T('Featured holiday destinations', 'وجهات مختارة للأعياد'),
        },

        featured: ['giza', 'luxor', 'aswan', 'siwa', 'farafra', 'sharm', 'hurghada', 'alexandria'],

        whatsapp: {
          en: "Hello Shakalista! I'm interested in booking [Package Name] for the Christmas and New Year holiday season. Could you please provide more details?",
          ar: 'مرحبًا شكلستا، أرغب في الاستفسار عن حجز برنامج [اسم الرحلة] خلال فترة الكريسماس ورأس السنة. برجاء إرسال التفاصيل.',
        },

        packages: [
          { id: 'christmas-pyramids', badge: 'christmas', types: ['culture', 'family', 'private'], gov: 'giza', dests: ['giza', 'cairo'],
            img: 'assets/hero/pyramids-sunset.webp',
            title: T('Christmas at the Pyramids', 'الكريسماس عند الأهرامات'),
            desc: T('Christmas beside the Pyramids of Giza and the Great Sphinx, with time for the Grand Egyptian Museum.', 'الكريسماس جنب أهرامات الجيزة وأبو الهول، مع زيارة المتحف المصري الكبير.') },
          { id: 'ny-nile-cruise', badge: 'newyear', types: ['nile'], gov: 'luxor', dests: ['luxor', 'aswan'],
            img: 'assets/hero/nile-sunset-feluccas.webp',
            title: T("New Year's Eve Nile Cruise", 'رحلة نيلية ليلة رأس السنة'),
            desc: T('Welcome 2027 on the Nile, sailing between Luxor and Aswan.', 'استقبل 2027 على النيل في رحلة بين الأقصر وأسوان.') },
          { id: 'luxor-aswan-festive', badge: 'holiday', types: ['culture', 'nile', 'family'], gov: 'luxor', dests: ['luxor', 'aswan', 'abu-simbel'],
            img: 'assets/travel/luxor-columns.webp',
            title: T('Luxor & Aswan Festive Journey', 'رحلة الأعياد بين الأقصر وأسوان'),
            desc: T('Karnak, the Valley of the Kings, Philae and Abu Simbel in one holiday journey through Upper Egypt.', 'الكرنك ووادي الملوك وفيلة وأبو سمبل في رحلة أعياد واحدة في صعيد مصر.') },
          { id: 'christmas-sharm', badge: 'christmas', types: ['redsea', 'family'], gov: 'south-sinai', dests: ['sharm'],
            img: 'assets/places/sharm.webp',
            title: T('Christmas in Sharm El Sheikh', 'الكريسماس في شرم الشيخ'),
            desc: T('Winter sun on the Red Sea, with snorkelling and a day at Ras Mohammed.', 'شمس الشتا على البحر الأحمر، مع سنوركل ويوم في رأس محمد.') },
          { id: 'ny-hurghada', badge: 'newyear', types: ['redsea', 'family'], gov: 'red-sea', dests: ['hurghada'],
            img: 'assets/places/hurghada.webp',
            title: T('New Year in Hurghada', 'رأس السنة في الغردقة'),
            desc: T('Ring in 2027 by the Red Sea, with island trips and diving off Hurghada.', 'استقبل 2027 على البحر الأحمر، مع رحلات الجزر والغوص في الغردقة.') },
          { id: 'siwa-escape', badge: 'winter', types: ['desert', 'culture'], gov: 'matrouh', dests: ['siwa'],
            img: 'assets/places/siwa.webp',
            title: T('Magical Siwa Escape', 'هروب ساحر إلى سيوة'),
            desc: T('Salt lakes, Cleopatra Spring and the old Shali fortress in Egypt’s far western oasis.', 'البحيرات المالحة وعين كليوباترا وقلعة شالي القديمة في أبعد واحات مصر غربًا.') },
          { id: 'white-desert-ny', badge: 'newyear', types: ['desert', 'private'], gov: 'new-valley', dests: ['farafra'],
            img: 'assets/places/white-desert.webp',
            title: T('White Desert New Year Camping', 'تخييم رأس السنة في الصحراء البيضاء'),
            desc: T('See in the New Year under the stars among the chalk formations of the White Desert.', 'استقبل السنة الجديدة تحت النجوم وسط تكوينات الصحراء البيضاء.') },
          { id: 'christmas-alexandria', badge: 'christmas', types: ['culture', 'family'], gov: 'alexandria', dests: ['alexandria'],
            img: 'assets/places/alexandria.webp',
            title: T('Christmas in Alexandria', 'الكريسماس في الإسكندرية'),
            desc: T('The Mediterranean in winter: the Bibliotheca Alexandrina, Qaitbay Citadel and the Corniche.', 'البحر المتوسط في الشتا: مكتبة الإسكندرية وقلعة قايتباي والكورنيش.') },
          { id: 'fayoum-winter', badge: 'winter', types: ['desert', 'family'], gov: 'fayoum', dests: [],
            img: '',
            title: T('Fayoum Winter Adventure', 'مغامرة شتوية في الفيوم'),
            desc: T('Wadi El Rayan, Wadi El Hitan, Tunis Village and sandboarding, close to Cairo.', 'وادي الريان ووادي الحيتان وقرية تونس والتزلج على الرمال، قريب من القاهرة.') },
          { id: 'nubian-christmas', badge: 'christmas', types: ['culture', 'nile', 'family'], gov: 'aswan', dests: ['aswan'],
            img: 'assets/places/aswan.webp',
            title: T('Nubian Christmas Experience', 'تجربة الكريسماس النوبية'),
            desc: T('Christmas in Aswan with a Nubian village, Philae Temple and the Nile by boat.', 'الكريسماس في أسوان مع زيارة قرية نوبية ومعبد فيلة وجولة بالمركب في النيل.') },
          { id: 'private-family', badge: 'holiday', types: ['family', 'private', 'transfer'], gov: 'egypt', dests: [],
            img: 'assets/hero/pyramids-camels.webp',
            title: T('Private Family Holiday in Egypt', 'عطلة عائلية خاصة في مصر'),
            desc: T('A private holiday planned around your family: you choose the cities, the pace and the stays.', 'عطلة خاصة متصممة لعيلتك: انت تختار المدن والإيقاع وأماكن الإقامة.') },
        ],
      },
    ],
  };
})();
