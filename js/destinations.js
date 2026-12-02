/* =========================================================
   Shakalista travel map: destinations
   lat/lon are real coordinates; the map projects them.
   side: where the name sits next to the pin ('l' or 'r').
   off: optional [dx, dy] nudge for the photo pin (map units)
   when two places are very close (a thin leader line is drawn).
   Prices and availability are never shown: confirmed on enquiry.
   ========================================================= */
(() => {
  const T = (en, ar) => ({ en, ar });
  const CC = (artist, license, source) => ({ artist, license, source });

  window.SKM_DESTINATIONS = [
    {
      id: 'alexandria', lat: 31.2001, lon: 29.9187, side: 'r', off: [0, -6], img: 'assets/places/alexandria.webp',
      gov: T('Alexandria', 'الإسكندرية'), name: T('Alexandria', 'الإسكندرية'),
      tagline: T('The bride of the Mediterranean.', 'عروس البحر المتوسط.'),
      desc: T('Founded by Alexander the Great: a long seafront Corniche, the Citadel of Qaitbay on the site of the ancient lighthouse, and the modern Bibliotheca Alexandrina.', 'المدينة التي أسسها الإسكندر الأكبر: كورنيش ممتد على البحر، وقلعة قايتباي في موقع الفنار القديم، ومكتبة الإسكندرية الحديثة.'),
      todo: T(['Citadel of Qaitbay', 'Bibliotheca Alexandrina', 'The Roman Amphitheatre', 'Seafood on the Corniche'], ['قلعة قايتباي', 'مكتبة الإسكندرية', 'المسرح الروماني', 'أسماك الكورنيش']),
      tours: T(['City day tour', 'Heritage walk', 'Seaside weekend'], ['جولة يوم في المدينة', 'جولة تراثية سيرًا', 'عطلة على البحر'])
    },
    {
      id: 'el-dabaa', lat: 31.0333, lon: 28.4333, side: 'r', off: [0, 4], img: 'assets/places/el-dabaa.webp',
      credit: CC('Fayza', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Marsa_Matrouh_city_in_Egypt_on_the_northern_coast_of_the_Mediterranean_10.JPG'),
      gov: T('Matrouh', 'مطروح'), name: T('El Dabaa', 'الضبعة'),
      tagline: T('White sand and calm turquoise water.', 'رمال بيضاء ومياه فيروزية هادئة.'),
      desc: T('A quiet stretch of the North Coast, with soft white sand, clear Mediterranean water and long summer sunsets, close to the historic battlefields of El Alamein.', 'جزء هادئ من الساحل الشمالي، برمال بيضاء ناعمة ومياه متوسطية صافية وغروب صيفي طويل، وعلى مقربة من ساحات العلمين التاريخية.'),
      todo: T(['Quiet white-sand beaches', 'Sunset on the Mediterranean', 'Day trip to the El Alamein museum', 'Fresh seafood'], ['شواطئ رملية هادئة', 'الغروب على البحر المتوسط', 'رحلة يوم إلى متحف العلمين', 'مأكولات بحرية طازجة']),
      tours: T(['Beach escape', 'Family holiday', 'History day trip'], ['عطلة شاطئية', 'إجازة عائلية', 'رحلة تاريخية ليوم'])
    },
    {
      id: 'matrouh', lat: 31.3543, lon: 27.2373, side: 'r', img: 'assets/places/matrouh.webp',
      credit: CC('Mia', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:The_Bath_of_Cleopatra,_Cleopatra_Beach,_Marsa_Matrouh,_Egypt.jpg'),
      gov: T('Matrouh', 'مطروح'), name: T('Marsa Matrouh', 'مرسى مطروح'),
      tagline: T("Egypt's clearest Mediterranean water.", 'أصفى مياه المتوسط في مصر.'),
      desc: T("Lagoons in every shade of blue and rocks shaped by the sea. Swim at Agiba, stand in Cleopatra's Bath, and visit the cave Rommel used as a headquarters.", 'بحيرات بكل درجات الأزرق وصخور شكّلها البحر. اسبح في عجيبة، وقف في حمّام كليوباترا، وزر الكهف الذي اتخذه روميل مقرًا له.'),
      todo: T(["Cleopatra's Bath", 'Agiba Beach', 'The Rommel Cave Museum', 'Boat trips over clear water'], ['حمّام كليوباترا', 'شاطئ عجيبة', 'متحف كهف روميل', 'جولات بالمركب في المياه الصافية']),
      tours: T(['Beach escape', 'Family holiday', 'Coastal road trip'], ['عطلة شاطئية', 'إجازة عائلية', 'رحلة على الطريق الساحلي'])
    },
    {
      id: 'siwa', lat: 29.2032, lon: 25.5195, side: 'r', img: 'assets/places/siwa.webp',
      gov: T('Matrouh', 'مطروح'), name: T('Siwa Oasis', 'واحة سيوة'),
      tagline: T('Silence, salt lakes and palm groves.', 'هدوء وبحيرات ملح وغابات نخيل.'),
      desc: T('A calm oasis deep in the Western Desert, between salt lakes and natural springs, the mud-brick fortress of Shali and the Temple of the Oracle that Alexander the Great once visited.', 'واحة هادئة في قلب الصحراء الغربية، بين بحيرات الملح وعيون المياه، وقلعة شالي الطينية ومعبد الوحي الذي زاره الإسكندر الأكبر.'),
      todo: T(['Shali Fortress', 'Temple of the Oracle', 'Floating in the salt lakes', "Cleopatra's Spring"], ['قلعة شالي', 'معبد الوحي (آمون)', 'الطفو في بحيرات الملح', 'عين كليوباترا']),
      tours: T(['Oasis retreat', 'Desert safari', 'Wellness escape'], ['استرخاء في الواحة', 'سفاري صحراوية', 'رحلة استشفاء'])
    },
    {
      id: 'cairo', lat: 30.0478, lon: 31.2622, side: 'r', off: [22, -26], img: 'assets/hero/khan-el-khalili.webp',
      gov: T('Cairo', 'القاهرة'), name: T('Cairo', 'القاهرة'),
      tagline: T('The city of a thousand minarets.', 'مدينة الألف مئذنة.'),
      desc: T('Historic lanes and centuries-old markets, with mosques and madrasas that tell the story of Fatimid and Mamluk Cairo. Lose yourself in Khan el-Khalili, then sip tea where Cairenes have for generations.', 'أزقة تاريخية وأسواق عمرها قرون، ومساجد ومدارس تحكي تاريخ القاهرة الفاطمية والمملوكية. تُه في خان الخليلي، ثم اشرب شايك حيث جلس أهل القاهرة لأجيال.'),
      todo: T(['Al-Muizz Street', 'Khan el-Khalili and El Fishawy café', 'The Citadel of Saladin', 'A dinner cruise on the Nile'], ['شارع المعز', 'خان الخليلي ومقهى الفيشاوي', 'قلعة صلاح الدين', 'عشاء على مركب في النيل']),
      tours: T(['Private guided tour', 'Food & market walk', 'Evening city tour'], ['جولة خاصة بمرشد', 'جولة أكل وأسواق', 'جولة مسائية في المدينة'])
    },
    {
      id: 'giza', lat: 29.9792, lon: 31.1342, side: 'l', off: [-22, 16], img: 'assets/hero/pyramids-sunset.webp',
      gov: T('Giza', 'الجيزة'), name: T('Giza Pyramids', 'أهرامات الجيزة'),
      tagline: T('The last wonder of the ancient world still standing.', 'آخر عجائب الدنيا السبع القديمة التي ما زالت قائمة.'),
      desc: T('Stand before the Great Pyramid of Khufu and the Sphinx, who has guarded the plateau for more than 4,500 years, then continue to the Grand Egyptian Museum next door.', 'قف أمام هرم خوفو الأكبر، وتأمّل أبو الهول الذي يحرس الهضبة منذ أكثر من ٤٥٠٠ عام، ثم أكمل جولتك في المتحف المصري الكبير على بُعد خطوات.'),
      todo: T(['Inside the Great Pyramid', 'The Sphinx and Valley Temple', 'A camel ride at sunset', 'The Grand Egyptian Museum'], ['من داخل الهرم الأكبر', 'أبو الهول ومعبد الوادي', 'جولة بالجمل وقت الغروب', 'المتحف المصري الكبير']),
      tours: T(['Private guided tour', 'Sunset camel ride', 'Museum & pyramids day'], ['جولة خاصة بمرشد', 'جولة بالجمل وقت الغروب', 'يوم الأهرامات والمتحف'])
    },
    {
      id: 'suez', lat: 29.9668, lon: 32.5498, side: 'r', img: 'assets/places/suez.webp',
      credit: CC('Balou46', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:EG-suez-12-bg-ismailia.jpg'),
      gov: T('Suez', 'السويس'), name: T('Suez', 'السويس'),
      tagline: T('Where the ships of the world pass by.', 'حيث تمرّ سفن العالم.'),
      desc: T('Watch giant ships glide through the Suez Canal between two continents, then head south to the beaches of Ain Sokhna on the Red Sea.', 'شاهد السفن العملاقة وهي تعبر قناة السويس بين قارتين، ثم اتجه جنوبًا إلى شواطئ العين السخنة على البحر الأحمر.'),
      todo: T(['Ships crossing the Suez Canal', 'The Suez National Museum', 'Ain Sokhna beaches', 'Seafood by the port'], ['مشاهدة السفن في قناة السويس', 'متحف السويس القومي', 'شواطئ العين السخنة', 'مأكولات بحرية على الميناء']),
      tours: T(['Day trip from Cairo', 'Beach escape', 'History tour'], ['رحلة يوم من القاهرة', 'عطلة شاطئية', 'جولة تاريخية'])
    },
    {
      id: 'beni-suef', lat: 29.0661, lon: 31.0994, side: 'l', img: 'assets/places/beni-suef.webp',
      credit: CC('Kurohito', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Meidoum03.jpg'),
      gov: T('Beni Suef', 'بني سويف'), name: T('Beni Suef', 'بني سويف'),
      tagline: T('Home of the Meidum Pyramid.', 'موطن هرم ميدوم.'),
      desc: T("A quiet Nile province with one of Egypt's most striking monuments: the Meidum Pyramid of Sneferu, an early step towards the true pyramid, rising alone above the desert edge.", 'محافظة نيلية هادئة تضم واحدًا من أكثر آثار مصر تميزًا: هرم ميدوم للملك سنفرو، خطوة مبكرة نحو الهرم الكامل، يرتفع وحيدًا على حافة الصحراء.'),
      todo: T(['The Meidum Pyramid', 'The Beni Suef Museum', 'Wadi Sannur Cave', 'Nile countryside villages'], ['هرم ميدوم', 'متحف بني سويف', 'كهف وادي سنور', 'قرى الريف على النيل']),
      tours: T(['Day trip from Cairo', 'Archaeology tour', 'Photography tour'], ['رحلة يوم من القاهرة', 'جولة أثرية', 'جولة تصوير'])
    },
    {
      id: 'minya', lat: 28.0871, lon: 30.7618, side: 'r', img: 'assets/places/minya.webp',
      credit: CC('Udimu', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Beni_hasan_tomb_of_khety.jpg'),
      gov: T('Minya', 'المنيا'), name: T('Minya', 'المنيا'),
      tagline: T('The bride of Upper Egypt.', 'عروس الصعيد.'),
      desc: T("Painted tombs cut into the cliffs at Beni Hasan, and Tell el-Amarna, the city Akhenaten built for the sun god. One of Egypt's best-kept secrets.", 'مقابر ملوّنة محفورة في الجبل ببني حسن، وتل العمارنة مدينة أخناتون التي بناها لإله الشمس. واحدة من أجمل أسرار مصر.'),
      todo: T(['The rock tombs of Beni Hasan', 'Tell el-Amarna', 'Tuna el-Gebel', 'Ancient Hermopolis'], ['مقابر بني حسن', 'تل العمارنة', 'تونا الجبل', 'الأشمونين القديمة']),
      tours: T(['Archaeology tour', 'Private guided tour', 'Nile road trip'], ['جولة أثرية', 'جولة خاصة بمرشد', 'رحلة على طريق النيل'])
    },
    {
      id: 'asyut', lat: 27.1801, lon: 31.1837, side: 'r', img: 'assets/places/asyut.webp',
      credit: CC('Hypatia Foundation', 'CC BY 3.0', 'https://commons.wikimedia.org/wiki/File:Nile_-_Assiut_%D9%86%D9%8A%D9%84_%D8%A3%D8%B3%D9%8A%D9%88%D8%B7_-_panoramio.jpg'),
      gov: T('Asyut', 'أسيوط'), name: T('Asyut', 'أسيوط'),
      tagline: T('The heart of Upper Egypt.', 'قلب الصعيد.'),
      desc: T('A lively Nile city with deep spiritual roots: the Monastery of the Virgin at Deir al-Muharraq and the hillside monastery of Durunka, both places of pilgrimage for centuries.', 'مدينة نيلية نابضة بجذور روحية عميقة: دير السيدة العذراء بالمحرق ودير درنكة على سفح الجبل، وكلاهما مقصد للزوار منذ قرون.'),
      todo: T(['Deir al-Muharraq', 'The Durunka Monastery', 'The tombs of Meir', 'The Nile Corniche'], ['دير المحرق', 'دير درنكة', 'مقابر مير', 'كورنيش النيل']),
      tours: T(['Heritage & pilgrimage', 'Private guided tour', 'Nile road trip'], ['سياحة دينية وتراثية', 'جولة خاصة بمرشد', 'رحلة على طريق النيل'])
    },
    {
      id: 'sohag', lat: 26.5591, lon: 31.6957, side: 'r', img: 'assets/places/sohag.webp',
      credit: CC('Vyacheslav Argenberg', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Temple_of_Seti_I,_Abydos,_Egypt.jpg'),
      gov: T('Sohag', 'سوهاج'), name: T('Sohag & Abydos', 'سوهاج وأبيدوس'),
      tagline: T('The most beautiful reliefs in Egypt.', 'أجمل النقوش في مصر.'),
      desc: T('The Temple of Seti I at Abydos holds some of the finest carved reliefs ever made in ancient Egypt, beside the mysterious Osireion and the White and Red Monasteries.', 'يضم معبد سيتي الأول في أبيدوس بعضًا من أروع النقوش التي صنعها المصري القديم، بجوار الأوزيريون الغامض والديرين الأبيض والأحمر.'),
      todo: T(['The Temple of Seti I', 'The Osireion', 'The White and Red Monasteries', 'The statue of Meritamun in Akhmim'], ['معبد سيتي الأول', 'الأوزيريون', 'الدير الأبيض والدير الأحمر', 'تمثال ميريت آمون في أخميم']),
      tours: T(['Archaeology tour', 'Day trip from Luxor', 'Private guided tour'], ['جولة أثرية', 'رحلة يوم من الأقصر', 'جولة خاصة بمرشد'])
    },
    {
      id: 'luxor', lat: 25.6872, lon: 32.6396, side: 'r', home: true, img: 'assets/travel/luxor-columns.webp',
      gov: T('Luxor', 'الأقصر'), name: T('Luxor', 'الأقصر'),
      tagline: T("The world's greatest open-air museum, and our home.", 'أكبر متحف مفتوح في العالم… وبيتنا.'),
      desc: T('The temples of Karnak and Luxor on the East Bank, the Valley of the Kings and the Temple of Hatshepsut on the West Bank. This is where Shakalista began, and where we know every corner.', 'معابد الكرنك والأقصر على البر الشرقي، ووادي الملوك ومعبد حتشبسوت على البر الغربي. هنا بدأت شكليستا، وهنا نعرف كل ركن.'),
      todo: T(['Karnak Temple', 'The Valley of the Kings', 'Temple of Hatshepsut', 'A balloon ride at sunrise'], ['معابد الكرنك', 'وادي الملوك', 'معبد حتشبسوت', 'منطاد عند الشروق']),
      tours: T(['Nile cruise', 'Private guided tour', 'Hot-air balloon'], ['رحلة نيلية', 'جولة خاصة بمرشد', 'رحلة منطاد'])
    },
    {
      id: 'aswan', lat: 24.0889, lon: 32.8998, side: 'r', img: 'assets/places/aswan.webp',
      gov: T('Aswan', 'أسوان'), name: T('Aswan', 'أسوان'),
      tagline: T('The most beautiful stretch of the Nile.', 'أجمل مشاهد النيل.'),
      desc: T('The Nile at its most beautiful, between islands and granite rocks: a felucca at sunset, colourful Nubian villages, and Philae Temple on its island.', 'النيل في أجمل صوره بين الجزر والصخور الجرانيتية: فلوكة عند الغروب، وقرى نوبية ملوّنة، ومعبد فيلة على جزيرته.'),
      todo: T(['Philae Temple', 'The Nubian village', 'A felucca at sunset', 'The Botanical Garden'], ['معبد فيلة', 'القرية النوبية', 'جولة بالفلوكة عند الغروب', 'الحديقة النباتية']),
      tours: T(['Nile cruise', 'Felucca sailing', 'Nubian culture day'], ['رحلة نيلية', 'إبحار بالفلوكة', 'يوم في الثقافة النوبية'])
    },
    {
      id: 'abu-simbel', lat: 22.3372, lon: 31.6258, side: 'l', img: 'assets/places/abu-simbel.webp',
      gov: T('Aswan', 'أسوان'), name: T('Abu Simbel', 'أبو سمبل'),
      tagline: T('Where the sun meets the face of Ramesses.', 'حيث تتعامد الشمس على وجه رمسيس.'),
      desc: T('The temples of Ramesses II and Nefertari, carved into the mountain and moved block by block to save them from the waters of Lake Nasser. Twice a year the sun lights the face of Ramesses deep inside.', 'معبدا رمسيس الثاني ونفرتاري المنحوتان في الجبل، اللذان نُقلا كتلةً كتلة لإنقاذهما من مياه بحيرة ناصر. ومرتين كل عام تتعامد الشمس على وجه رمسيس في قدس الأقداس.'),
      todo: T(['The Great Temple', 'Temple of Nefertari', 'The sun festival (22 Feb and 22 Oct)', 'The sound and light show'], ['المعبد الكبير', 'معبد نفرتاري', 'تعامد الشمس (٢٢ فبراير و٢٢ أكتوبر)', 'عرض الصوت والضوء']),
      tours: T(['Day trip from Aswan', 'Sun festival trip', 'Lake Nasser cruise'], ['رحلة يوم من أسوان', 'رحلة تعامد الشمس', 'رحلة في بحيرة ناصر'])
    },
    {
      id: 'bahariya', lat: 28.3492, lon: 28.8659, side: 'l', img: 'assets/places/bahariya.webp',
      credit: CC('Ahmedherz', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Black_Desert_in_Bahariya_Oasis.jpg'),
      gov: T('Giza', 'الجيزة'), name: T('Bahariya Oasis', 'الواحات البحرية'),
      tagline: T('Black volcanic hills and golden mummies.', 'تلال سوداء ومومياوات ذهبية.'),
      desc: T('The gateway to the Western Desert: the dark hills of the Black Desert, the sparkling Crystal Mountain, hot springs and the famous Golden Mummies.', 'بوابة الصحراء الغربية: تلال الصحراء السوداء، وجبل الكريستال اللامع، والعيون الساخنة، والمومياوات الذهبية الشهيرة.'),
      todo: T(['The Black Desert', 'Crystal Mountain', 'The Golden Mummies Museum', 'The hot springs'], ['الصحراء السوداء', 'جبل الكريستال', 'متحف المومياوات الذهبية', 'العيون الساخنة']),
      tours: T(['Desert safari', 'Camping under the stars', '4x4 adventure'], ['سفاري صحراوية', 'تخييم تحت النجوم', 'مغامرة بالدفع الرباعي'])
    },
    {
      id: 'farafra', lat: 27.0581, lon: 27.9697, side: 'r', img: 'assets/places/white-desert.webp',
      gov: T('New Valley', 'الوادي الجديد'), name: T('Farafra & White Desert', 'الفرافرة والصحراء البيضاء'),
      tagline: T('A landscape carved by the wind.', 'لوحة نحتتها الرياح.'),
      desc: T('White chalk formations shaped by the wind into astonishing figures. A night of camping under a sky full of stars is an experience you will never forget.', 'تكوينات طباشيرية بيضاء نحتتها الرياح على هيئة أشكال مدهشة. ليلة تخييم تحت سماء مليئة بالنجوم تجربة لن تنساها أبدًا.'),
      todo: T(['The Mushroom and Chicken rocks', 'Camping under the stars', 'The Bir Sitta hot spring', 'Old Qasr al-Farafra'], ['صخرة الفطر والدجاجة', 'التخييم تحت النجوم', 'عين بئر ستة الساخنة', 'قصر الفرافرة القديم']),
      tours: T(['Camping under the stars', 'Desert safari', 'Photography tour'], ['تخييم تحت النجوم', 'سفاري صحراوية', 'جولة تصوير'])
    },
    {
      id: 'dakhla', lat: 25.495, lon: 28.979, side: 'l', img: 'assets/places/dakhla.webp',
      credit: CC('VascoPlanet', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Al-Qasr_city_(Dakhla_Oasis).jpg'),
      gov: T('New Valley', 'الوادي الجديد'), name: T('Dakhla Oasis', 'الواحات الداخلة'),
      tagline: T('A medieval town made of earth.', 'مدينة من الطين عمرها قرون.'),
      desc: T('Walk the shaded lanes of Al-Qasr, a medieval town of mud-brick houses and carved wooden lintels, then visit the Roman-era temple of Deir el-Hagar.', 'تجوّل في أزقة القصر الظليلة، مدينة من العصور الوسطى ببيوت من الطوب اللبن وعتبات خشبية منقوشة، ثم زر معبد دير الحجر من العصر الروماني.'),
      todo: T(['The old town of Al-Qasr', 'Deir el-Hagar Temple', 'Old Balat', 'The hot springs of Mut'], ['مدينة القصر القديمة', 'معبد دير الحجر', 'بلاط القديمة', 'العيون الساخنة في موط']),
      tours: T(['Oasis road trip', 'Heritage walk', 'Desert safari'], ['رحلة بين الواحات', 'جولة تراثية سيرًا', 'سفاري صحراوية'])
    },
    {
      id: 'kharga', lat: 25.439, lon: 30.5586, side: 'r', img: 'assets/places/kharga.webp',
      credit: CC('ASartan', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Temple_of_Hibis.jpg'),
      gov: T('New Valley', 'الوادي الجديد'), name: T('Kharga Oasis', 'الواحات الخارجة'),
      tagline: T('Temples and fortresses at the edge of the sands.', 'معابد وقلاع على حافة الرمال.'),
      desc: T("The largest of the oases: the Temple of Hibis, the Christian necropolis of Bagawat with its painted domes, and the desert fortress of Qasr el-Ghueita.", 'أكبر الواحات: معبد هيبس، وجبانة البجوات المسيحية بقبابها الملوّنة، وقلعة قصر الغويطة في قلب الصحراء.'),
      todo: T(['The Temple of Hibis', 'The Bagawat necropolis', 'Qasr el-Ghueita', 'The New Valley Museum'], ['معبد هيبس', 'جبانة البجوات', 'قصر الغويطة', 'متحف الوادي الجديد']),
      tours: T(['Oasis road trip', 'Archaeology tour', 'Desert safari'], ['رحلة بين الواحات', 'جولة أثرية', 'سفاري صحراوية'])
    },
    {
      id: 'sinai', lat: 28.5559, lon: 33.976, side: 'l', off: [-16, 10], img: 'assets/places/st-catherine.webp',
      gov: T('South Sinai', 'جنوب سيناء'), name: T('Sinai & Saint Catherine', 'سيناء وسانت كاترين'),
      tagline: T('Sunrise from the summit of Mount Sinai.', 'شروق الشمس من قمة جبل موسى.'),
      desc: T("Saint Catherine's Monastery is one of the oldest continuously inhabited monasteries in the world. Climb Mount Sinai by night to watch the sun rise over the mountains of Sinai.", 'دير سانت كاترين من أقدم الأديرة المأهولة في العالم. اصعد جبل موسى ليلًا لتشاهد شروق الشمس فوق جبال سيناء.'),
      todo: T(['Sunrise on Mount Sinai', "Saint Catherine's Monastery", 'The Burning Bush', 'Bedouin nights'], ['الشروق من قمة جبل موسى', 'دير سانت كاترين', 'شجرة العُلّيقة', 'ليالٍ بدوية']),
      tours: T(['Night climb & sunrise', 'Heritage & pilgrimage', 'Bedouin camp'], ['صعود ليلي وشروق', 'سياحة دينية وتراثية', 'مخيم بدوي'])
    },
    {
      id: 'dahab', lat: 28.5091, lon: 34.5136, side: 'r', img: 'assets/places/dahab.webp',
      gov: T('South Sinai', 'جنوب سيناء'), name: T('Dahab', 'دهب'),
      tagline: T('A calm Bedouin soul between mountain and sea.', 'روح بدوية هادئة بين الجبل والبحر.'),
      desc: T('The Blue Hole, the Coloured Canyon and a seafront promenade lined with cafés. Dahab is where travellers come for a few days and stay for weeks.', 'البلو هول والكانيون الملوّن وممشى بحري مليء بالمقاهي. دهب هي المكان الذي يأتيه المسافر لأيام… فيبقى أسابيع.'),
      todo: T(['The Blue Hole', 'The Coloured Canyon', 'Camel treks', 'Windsurfing and kitesurfing'], ['البلو هول', 'الكانيون الملوّن', 'رحلات الجمال', 'ركوب الأمواج الشراعي']),
      tours: T(['Diving & snorkelling', 'Adventure week', 'Beach escape'], ['غطس وسنوركل', 'أسبوع مغامرات', 'عطلة شاطئية'])
    },
    {
      id: 'sharm', lat: 27.9158, lon: 34.33, side: 'r', img: 'assets/places/sharm.webp',
      gov: T('South Sinai', 'جنوب سيناء'), name: T('Sharm El Sheikh', 'شرم الشيخ'),
      tagline: T('World-class reefs at the tip of Sinai.', 'شعاب عالمية عند طرف سيناء.'),
      desc: T('World-class resorts and Ras Mohammed National Park, one of the most beautiful diving sites on the planet.', 'منتجعات عالمية ومحمية رأس محمد، واحدة من أجمل مواقع الغطس على كوكب الأرض.'),
      todo: T(['Ras Mohammed National Park', 'Naama Bay', 'Tiran Island', 'SOHO Square'], ['محمية رأس محمد', 'خليج نعمة', 'جزيرة تيران', 'السوهو سكوير']),
      tours: T(['Diving & snorkelling', 'Family holiday', 'Boat day trip'], ['غطس وسنوركل', 'إجازة عائلية', 'رحلة يوم بالمركب'])
    },
    {
      id: 'hurghada', lat: 27.2579, lon: 33.8116, side: 'l', img: 'assets/places/hurghada.webp',
      gov: T('Red Sea', 'البحر الأحمر'), name: T('Hurghada', 'الغردقة'),
      tagline: T('The gateway to the Red Sea.', 'بوابة البحر الأحمر.'),
      desc: T('Colourful coral reefs, sandy islands and water sports for the whole family, plus desert safaris just minutes from the shore.', 'شعاب مرجانية ملوّنة، وجزر رملية، ورياضات مائية لكل العائلة، وسفاري صحراوية على بُعد دقائق من الشاطئ.'),
      todo: T(['Diving and snorkelling', 'Giftun Island', 'Desert safari', 'El Gouna'], ['الغطس والسنوركل', 'جزيرة الجفتون', 'رحلات السفاري', 'الجونة']),
      tours: T(['Diving & snorkelling', 'Family holiday', 'Desert safari'], ['غطس وسنوركل', 'إجازة عائلية', 'سفاري صحراوية'])
    },
    {
      id: 'marsa-alam', lat: 25.0676, lon: 34.879, side: 'r', img: 'assets/places/marsa-alam.webp',
      gov: T('Red Sea', 'البحر الأحمر'), name: T('Marsa Alam', 'مرسى علم'),
      tagline: T('Swim beside the sea turtles.', 'اسبح بجوار السلاحف البحرية.'),
      desc: T('Quiet, unspoilt beaches and a real chance to swim next to sea turtles in Abu Dabbab Bay, with some of the healthiest reefs in the Red Sea.', 'شواطئ هادئة وبكر، وفرصة حقيقية للسباحة بجوار السلاحف البحرية في خليج أبو دباب، وسط بعض أجمل الشعاب في البحر الأحمر.'),
      todo: T(['The turtles of Abu Dabbab', 'Sataya Reef', 'Wadi El Gemal National Park', 'Deep-sea diving'], ['سلاحف أبو دباب', 'شعاب سطايح', 'محمية وادي الجمال', 'غطس الأعماق']),
      tours: T(['Diving & snorkelling', 'Eco escape', 'Beach escape'], ['غطس وسنوركل', 'سياحة بيئية', 'عطلة شاطئية'])
    }
  ];
})();
