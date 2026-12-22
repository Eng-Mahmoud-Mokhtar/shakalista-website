/* =========================================================
   Shakalista: Egypt's 27 governorates, grouped by region.
   - name.en must match the `gov` name used in js/destinations.js,
     so each governorate links to its pins on the travel map.
   - places: well-known sites and experiences. Leave a list empty
     when nothing is confirmed yet; the page then shows the map
     destinations of that governorate (from destinations.js) or
     "Programmes on request". Never add coordinates here: map pins
     live only in destinations.js, with verified coordinates.
   ========================================================= */
(() => {
  const T = (en, ar) => ({ en, ar });
  const L = (...pairs) => pairs.map(([en, ar]) => T(en, ar));

  window.SHK_REGIONS = {
    'greater-cairo': T('Greater Cairo', 'القاهرة الكبرى'),
    'north-coast': T('Alexandria & the North Coast', 'الإسكندرية والساحل الشمالي'),
    delta: T('Nile Delta', 'الدلتا'),
    canal: T('Suez Canal & Sinai', 'القناة وسيناء'),
    'red-sea': T('Red Sea', 'البحر الأحمر'),
    'western-desert': T('Western Desert & Oases', 'الصحراء الغربية والواحات'),
    'middle-egypt': T('Middle Egypt', 'مصر الوسطى'),
    'upper-egypt': T('Upper Egypt', 'صعيد مصر'),
  };

  window.SHK_GOVERNORATES = [
    { id: 'cairo', region: 'greater-cairo', name: T('Cairo', 'القاهرة'), places: L(
      ['Egyptian Museum', 'المتحف المصري'], ['National Museum of Egyptian Civilization', 'المتحف القومي للحضارة المصرية'],
      ['Salah El-Din Citadel', 'قلعة صلاح الدين'], ['Khan El Khalili', 'خان الخليلي'], ['Al-Muizz Street', 'شارع المعز'],
      ['Religious Complex', 'مجمع الأديان'], ['Cairo Tower', 'برج القاهرة'], ['Nile dinner cruises', 'عشاء على مركب في النيل']) },
    { id: 'giza', region: 'greater-cairo', name: T('Giza', 'الجيزة'), places: L(
      ['Giza Pyramids', 'أهرامات الجيزة'], ['Great Sphinx', 'أبو الهول'], ['Grand Egyptian Museum', 'المتحف المصري الكبير'],
      ['Saqqara', 'سقارة'], ['Dahshur', 'دهشور'], ['Memphis', 'ميت رهينة (منف)']) },
    { id: 'qalyubia', region: 'greater-cairo', name: T('Qalyubia', 'القليوبية'), places: [] },

    { id: 'alexandria', region: 'north-coast', name: T('Alexandria', 'الإسكندرية'), places: L(
      ['Bibliotheca Alexandrina', 'مكتبة الإسكندرية'], ['Citadel of Qaitbay', 'قلعة قايتباي'], ['Montaza Gardens', 'حدائق المنتزه'],
      ['Roman Amphitheatre', 'المسرح الروماني'], ['Catacombs of Kom El Shoqafa', 'مقابر كوم الشقافة']) },
    { id: 'matrouh', region: 'north-coast', name: T('Matrouh', 'مطروح'), places: L(
      ['Marsa Matrouh', 'مرسى مطروح'], ['Siwa Oasis', 'واحة سيوة'], ['Salt lakes', 'البحيرات المالحة'],
      ['Cleopatra Spring', 'عين كليوباترا'], ['Great Sand Sea', 'بحر الرمال الأعظم'], ['Shali Fortress', 'قلعة شالي']) },
    { id: 'beheira', region: 'north-coast', name: T('Beheira', 'البحيرة'), places: [] },

    { id: 'dakahlia', region: 'delta', name: T('Dakahlia', 'الدقهلية'), places: [] },
    { id: 'gharbia', region: 'delta', name: T('Gharbia', 'الغربية'), places: [] },
    { id: 'monufia', region: 'delta', name: T('Monufia', 'المنوفية'), places: [] },
    { id: 'sharqia', region: 'delta', name: T('Sharqia', 'الشرقية'), places: [] },
    { id: 'kafr-el-sheikh', region: 'delta', name: T('Kafr El Sheikh', 'كفر الشيخ'), places: [] },
    { id: 'damietta', region: 'delta', name: T('Damietta', 'دمياط'), places: [] },

    { id: 'port-said', region: 'canal', name: T('Port Said', 'بورسعيد'), places: [] },
    { id: 'ismailia', region: 'canal', name: T('Ismailia', 'الإسماعيلية'), places: [] },
    { id: 'suez', region: 'canal', name: T('Suez', 'السويس'), places: [] },
    { id: 'north-sinai', region: 'canal', name: T('North Sinai', 'شمال سيناء'), places: [] },
    { id: 'south-sinai', region: 'canal', name: T('South Sinai', 'جنوب سيناء'), places: L(
      ['Sharm El Sheikh', 'شرم الشيخ'], ['Dahab', 'دهب'], ['Ras Mohammed', 'رأس محمد'], ['Saint Catherine', 'سانت كاترين'],
      ['Mount Sinai', 'جبل موسى'], ['Nuweiba', 'نويبع'], ['Taba', 'طابا']) },

    { id: 'red-sea', region: 'red-sea', name: T('Red Sea', 'البحر الأحمر'), places: L(
      ['Hurghada', 'الغردقة'], ['El Gouna', 'الجونة'], ['Sahl Hasheesh', 'سهل حشيش'], ['Marsa Alam', 'مرسى علم'],
      ['Makadi Bay', 'خليج مكادي'], ['Snorkelling & diving', 'السنوركل والغوص'], ['Island trips', 'رحلات الجزر']) },

    { id: 'new-valley', region: 'western-desert', name: T('New Valley', 'الوادي الجديد'), places: L(
      ['White Desert', 'الصحراء البيضاء'], ['Black Desert', 'الصحراء السوداء'], ['Farafra Oasis', 'واحة الفرافرة'],
      ['Dakhla Oasis', 'واحة الداخلة'], ['Kharga Oasis', 'واحة الخارجة']) },

    { id: 'fayoum', region: 'middle-egypt', name: T('Faiyum', 'الفيوم'), places: L(
      ['Tunis Village', 'قرية تونس'], ['Wadi El Rayan', 'وادي الريان'], ['Wadi El Hitan', 'وادي الحيتان'],
      ['Magic Lake', 'البحيرة المسحورة'], ['Sandboarding', 'التزلج على الرمال'], ['Desert camping', 'التخييم في الصحراء']) },
    { id: 'beni-suef', region: 'middle-egypt', name: T('Beni Suef', 'بني سويف'), places: [] },
    { id: 'minya', region: 'middle-egypt', name: T('Minya', 'المنيا'), places: [] },
    { id: 'asyut', region: 'middle-egypt', name: T('Asyut', 'أسيوط'), places: [] },

    { id: 'sohag', region: 'upper-egypt', name: T('Sohag', 'سوهاج'), places: [] },
    { id: 'qena', region: 'upper-egypt', name: T('Qena', 'قنا'), places: [] },
    { id: 'luxor', region: 'upper-egypt', name: T('Luxor', 'الأقصر'), places: L(
      ['Karnak Temple', 'معبد الكرنك'], ['Luxor Temple', 'معبد الأقصر'], ['Valley of the Kings', 'وادي الملوك'],
      ['Hatshepsut Temple', 'معبد حتشبسوت'], ['Medinet Habu', 'مدينة هابو'], ['Colossi of Memnon', 'تمثالا ممنون'],
      ['Hot-air balloon rides', 'رحلات المنطاد'], ['Nile felucca trips', 'رحلات الفلوكة في النيل']) },
    { id: 'aswan', region: 'upper-egypt', name: T('Aswan', 'أسوان'), places: L(
      ['Philae Temple', 'معبد فيلة'], ['Abu Simbel', 'أبو سمبل'], ['Nubian village', 'القرية النوبية'], ['High Dam', 'السد العالي'],
      ['Botanical Garden', 'الحديقة النباتية'], ['Elephantine Island', 'جزيرة إلفنتين'], ['Nile cruises', 'الرحلات النيلية']) },
  ];
})();
