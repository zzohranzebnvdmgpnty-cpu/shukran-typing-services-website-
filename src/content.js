// ─────────────────────────────────────────────────────────────
//  EVERYTHING THE SHOP MAY WANT TO CHANGE IS IN THIS FILE.
//  After a change run:  npm run build
// ─────────────────────────────────────────────────────────────
export const shop = {
  phoneShown: '055 994 5680',
  phoneIntl: '971559945680',
  owner: 'Naveed Rashid',
  // Add the building and shop number here when confirmed.
  address: {
    en: 'Al Nasserya, Sharjah, United Arab Emirates',
    ar: 'الناصرية، الشارقة، الإمارات العربية المتحدة',
  },
  mapQuery: 'Shukran Typing Services, Al Nasserya, Sharjah',
};

export const prices = [
  { id: 'poa', aed: 250, en: 'Power of attorney', ar: 'الوكالة' },
  { id: 'typing', aed: 250, en: 'Typing', ar: 'الطباعة' },
  { id: 'moa', aed: 500, en: 'MOA drafting', ar: 'صياغة عقد التأسيس' },
  { id: 'mofa', aed: 500, en: 'MOFA attestation', ar: 'تصديق وزارة الخارجية' },
  { id: 'gold', aed: 12500, en: 'Golden Visa', ar: 'الإقامة الذهبية' },
];

export const ui = {
  en: {
    name: 'Shukran Typing Services', call: 'Call', whatsapp: 'WhatsApp', menu: 'Menu', close: 'Close',
    play: 'Play the journey', pause: 'Pause', playNote: '5 minutes, hands free',
    soundOn: 'Sound on', soundOff: 'Sound off', other: 'العربية', prices: 'Prices', contact: 'Contact',
    skip: 'Skip to prices', journey: 'The journey', scroll: 'Scroll slowly',
    priceTitle: 'What it costs', feeNote: 'Contact us to confirm the final price including fees.',
    contactTitle: 'Come and see us, or just send a message', office: 'Office', map: 'Open in Google Maps',
    phone: 'Phone and WhatsApp', owner: 'Owner', order: 'Order now', again: 'Travel again from the start',
    install: 'Install the app', installed: 'The app is installed.', iosHow: 'On iPhone or iPad: tap the Share button, then “Add to Home Screen”.', appTitle: 'Keep Shukran on your phone', offline: 'It opens from your home screen and still works without internet.',
    orderText: (s, p) => `Hello Shukran Typing Services, I would like to order: ${s} (AED ${p}). Please tell me which documents you need.`,
  },
  ar: {
    name: 'شكراً لخدمات الطباعة', call: 'اتصال', whatsapp: 'واتساب', menu: 'القائمة', close: 'إغلاق',
    play: 'شغّل الرحلة', pause: 'إيقاف', playNote: '٥ دقائق دون لمس',
    soundOn: 'الصوت يعمل', soundOff: 'الصوت مغلق', other: 'English', prices: 'الأسعار', contact: 'التواصل',
    skip: 'انتقل إلى الأسعار', journey: 'الرحلة', scroll: 'مرّر ببطء',
    priceTitle: 'الأسعار', feeNote: 'تواصل معنا لتأكيد السعر النهائي شاملاً الرسوم.',
    contactTitle: 'زرنا، أو أرسل لنا رسالة', office: 'المكتب', map: 'افتح في خرائط جوجل',
    phone: 'الهاتف وواتساب', owner: 'المالك', order: 'اطلب الآن', again: 'أعد الرحلة من البداية',
    install: 'ثبّت التطبيق', installed: 'تم تثبيت التطبيق.', iosHow: 'على آيفون أو آيباد: اضغط على زر المشاركة، ثم «إضافة إلى الشاشة الرئيسية».', appTitle: 'احتفظ بشكراً على هاتفك', offline: 'يُفتح من الشاشة الرئيسية ويعمل حتى دون إنترنت.',
    orderText: (s, p) => `مرحباً شكراً لخدمات الطباعة، أود طلب خدمة: ${s} (${p} درهم). ما هي المستندات المطلوبة؟`,
  },
};

// len = how many screens of scrolling the chapter lasts.
// beats: [from, to, english, arabic, options]   from/to are 0..1 inside the chapter
export const chapters = [
  { id: 'blank', len: 5, en: 'The blank page', ar: 'الصفحة البيضاء', beats: [
    [-1, .17, 'Shukran Typing Services', 'شكراً لخدمات الطباعة', { h1: 1 }],
    [.25, .44, 'Every paper begins with one key.', 'كل ورقة تبدأ بضغطة واحدة.'],
    [.5, .7, 'And one word. Thank you.', 'وبكلمة واحدة: شكراً.'],
    [.76, .95, 'Follow this sheet. It has a long way to go.', 'اتبع هذه الورقة، فأمامها طريق طويل.'],
  ]},
  { id: 'keys', len: 6, en: 'Inside the typewriter', ar: 'داخل الآلة الكاتبة', beats: [
    [.08, .27, 'Down here, a letter is as big as a house.', 'هنا في الأسفل، الحرف بحجم بيت.'],
    [.32, .5, 'Go on, press one.', 'هيا، اضغط على أحدها.', { small: ['Tap any key', 'المس أي مفتاح'] }],
    [.55, .74, 'Metal arms rise and fall.', 'أذرع معدنية ترتفع وتهبط.'],
    [.79, .95, 'Each one lands exactly where it should.', 'وكل واحدة تصيب مكانها تماماً.'],
  ]},
  { id: 'sea', len: 5.5, en: 'The sea of ink', ar: 'بحر الحبر', beats: [
    [.08, .24, 'Then the ink becomes a sea.', 'ثم يصبح الحبر بحراً.'],
    [.3, .48, 'So the paper folds itself into a boat.', 'فتطوي الورقة نفسها قارباً.'],
    [.54, .72, 'Letters jump beside it in the moonlight.', 'والحروف تقفز بجانبها تحت ضوء القمر.'],
    [.78, .94, 'There is a shore ahead.', 'والشاطئ قريب.'],
  ]},
  { id: 'dawn', len: 6, en: 'Sharjah wakes up', ar: 'الشارقة تستيقظ', beats: [
    [.08, .25, 'Good morning, Sharjah.', 'صباح الخير يا شارقة.'],
    [.31, .49, 'Every window here has a plan behind it.', 'خلف كل نافذة هنا خطة.'],
    [.55, .73, 'A new job. A new company. A new home.', 'عمل جديد. شركة جديدة. بيت جديد.'],
    [.79, .95, 'And every plan needs a paper.', 'وكل خطة تحتاج إلى ورقة.'],
  ]},
  { id: 'maze', len: 6, en: 'The paper maze', ar: 'متاهة الأوراق', beats: [
    [.07, .24, 'Sometimes it needs quite a lot of them.', 'وأحياناً تحتاج إلى الكثير منها.'],
    [.3, .46, 'Which form? Which stamp? Which counter?', 'أي نموذج؟ أي ختم؟ أي شباك؟'],
    [.52, .7, 'This is where we come in.', 'هنا يأتي دورنا.'],
    [.76, .94, 'We lay the papers flat and make a road of them.', 'نبسط الأوراق ونصنع منها طريقاً.'],
  ]},
  { id: 'poa', len: 5.5, en: 'Power of attorney', ar: 'الوكالة', beats: [
    [.08, .3, 'Power of attorney', 'الوكالة', { big: 1 }],
    [.36, .62, 'Let someone you trust sign for you.', 'دع من تثق به يوقّع نيابة عنك.'],
    [.68, .94, 'Written with care, ready for your signature.', 'نكتبها بعناية لتكون جاهزة لتوقيعك.', { price: 'poa' }],
  ]},
  { id: 'typing', len: 5.5, en: 'Typing', ar: 'الطباعة', beats: [
    [.08, .3, 'Typing', 'الطباعة', { big: 1 }],
    [.36, .62, 'Bring us the mess. We put every letter in its place.', 'أحضر لنا الفوضى، ونضع كل حرف في مكانه.'],
    [.68, .94, 'Forms, letters and applications, clean and clear.', 'نماذج ورسائل وطلبات، نظيفة وواضحة.', { price: 'typing' }],
  ]},
  { id: 'moa', len: 5.5, en: 'MOA drafting', ar: 'عقد التأسيس', beats: [
    [.08, .3, 'MOA drafting', 'صياغة عقد التأسيس', { big: 1 }],
    [.36, .62, 'A company stands on what its partners agree.', 'تقوم الشركة على ما يتفق عليه الشركاء.'],
    [.68, .94, 'Page by page, we bind that agreement together.', 'صفحة بعد صفحة، نجمع هذا الاتفاق.', { price: 'moa' }],
  ]},
  { id: 'mofa', len: 5.5, en: 'MOFA attestation', ar: 'تصديق الخارجية', beats: [
    [.08, .3, 'MOFA attestation', 'تصديق وزارة الخارجية', { big: 1 }],
    [.36, .62, 'Wait for it…', 'انتظر…', { small: ['Tap the page after the stamp lands', 'المس الورقة بعد نزول الختم'] }],
    [.68, .94, 'We help you get your documents attested.', 'نساعدك في تصديق مستنداتك.', { price: 'mofa' }],
  ]},
  { id: 'gold', len: 6, en: 'Golden Visa', ar: 'الإقامة الذهبية', beats: [
    [.08, .3, 'Golden Visa', 'الإقامة الذهبية', { big: 1 }],
    [.36, .62, 'For people who want to stay and build.', 'لمن يريد أن يبقى ويبني.'],
    [.68, .94, 'We prepare your application, start to finish.', 'نجهّز طلبك من البداية إلى النهاية.', { price: 'gold' }],
  ]},
  { id: 'desert', len: 7, en: 'The golden thread', ar: 'الخيط الذهبي', beats: [
    [.06, .22, 'Three gates, one golden thread.', 'ثلاث بوابات، وخيط ذهبي واحد.'],
    [.27, .44, 'First, send us your documents on WhatsApp.', 'أولاً، أرسل مستنداتك عبر واتساب.'],
    [.49, .67, 'Then we prepare everything and check it with you.', 'ثم نجهّز كل شيء ونراجعه معك.'],
    [.72, .94, 'Last, your papers come back finished.', 'وأخيراً، تعود إليك أوراقك جاهزة.'],
  ]},
  { id: 'souq', len: 5.5, en: 'The lantern souq', ar: 'سوق الفوانيس', beats: [
    [.08, .3, 'Evening comes, and the lanterns light one by one.', 'يحل المساء، وتضيء الفوانيس واحداً تلو الآخر.'],
    [.37, .62, 'Here, people still know each other by name.', 'هنا ما زال الناس يعرفون بعضهم بالاسم.'],
    [.69, .93, 'We would like to know yours.', 'ونود أن نعرف اسمك.'],
  ]},
  { id: 'night', len: 5.5, en: 'City lights', ar: 'أضواء المدينة', beats: [
    [.08, .28, 'The city turns its lights on.', 'المدينة تضيء أنوارها.'],
    [.34, .54, 'Behind one of them, someone is still typing.', 'وخلف أحدها، ما زال هناك من يكتب.'],
    [.6, .94, 'Thank you for travelling with us.', 'شكراً لأنك سافرت معنا.', { sign: 1 }],
  ]},
  { id: 'birds', len: 7.5, en: 'Shukran', ar: 'شكراً', beats: [
    [.05, .19, 'One last fold.', 'طيّة أخيرة.'],
    [.25, .41, 'Every paper wants to fly.', 'كل ورقة تحلم بأن تطير.'],
    [.6, 2, 'Remember this number.', 'تذكّر هذا الرقم.', { phone: 1 }],
  ]},
];
