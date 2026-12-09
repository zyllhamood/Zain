/* Portfolio content. Media facts (size, colour, preview frames) come from media.json,
   which the asset script generated from the Works folder; everything you may want to
   edit by hand (titles, clients, categories, Drive links) lives in this file. */
import media from './media.json';

/* files live in public/media (not public/works, which would collide with the /works route) */
const BASE = `${process.env.PUBLIC_URL || ''}/media`;

export const CATS = [
  { id: 'food', label: 'أطعمة ومشروبات', line: 'لقطات إعلانية للمطاعم والمقاهي: رشّات وانسكابات وحركة مجمّدة في لحظتها.' },
  { id: 'products', label: 'عطور ومنتجات', line: 'منتجات بخلفية بيضاء، وريلز إعلانية للعطور والعود والعناية.' },
  { id: 'estate', label: 'عقارات', line: 'واجهات ليلية وديكورات ومجسّمات ومرافق، من الأرض ومن الجو.' },
  { id: 'events', label: 'فعاليات وجهات', line: 'أفلام ترويجية وتغطيات لمعارض وافتتاحات وجهات حكومية.' },
  { id: 'people', label: 'ناس وأماكن', line: 'لقطات بالجوال من الناس والتراث والمكان.' },
];
export const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));

/* Google Drive file ids. Add an id here and the "watch" button appears for that video. */
const DRIVE = {
  'ev-nemran': '1D9mwz7XIqFsPTS7Sygzbkez1gLjfEF1g',
  'ev-dazn': '1qZprNss5a7nOonECUo1SmUtA845f4ie_',
  'ev-biban-nal': '1lDYu5SXcr651eHhFxAwzbWdRDthoyEcD',
  'ev-outlet': '1C7QFPgbFfB-gkAfr6ntwFj794vuDMTpU',
  'ev-natural-life': '1Pt_tQjYdsKlnqDzfqRZGwpMYHUOAxS76',
};

const P = { iphone: true };
/* [slug, category, title, client, options] — order here is the order on the works page */
const LIST = [
  ['food-doka-splash', 'food', 'لحظة الرشّة', 'دوكا'],
  ['food-pink-cake', 'food', 'كيكة الفستق'],
  ['food-chemex', 'food', 'كيمكس وحبوب', 'دوكا'],
  ['food-keeta', 'food', 'إعلان كيتا', 'Keeta'],
  ['food-flying-bread', 'food', 'رغيف معلّق'],
  ['food-mini-tarts', 'food', 'تارتات صغيرة'],
  ['food-carmel-drip', 'food', 'شلال الشوكولاتة', 'كارمل'],
  ['food-ras-opening', 'food', 'افتتاح RAS', 'RAS'],
  ['food-milk-splash', 'food', 'حليب على حافة الكوب'],
  ['food-choc-xo', 'food', 'إكس-أو بالشوكولاتة'],
  ['food-summer-cake', 'food', 'كيكة الصيف'],
  ['food-pour-over', 'food', 'تقطير القهوة', 'شرق', P],
  ['food-flour', 'food', 'غبار الطحين'],
  ['food-cafe-morning', 'food', 'صباح المقهى', '', P],
  ['food-petit-arc', 'food', 'قوس الحلا'],
  ['food-carmel-flatlay', 'food', 'تشكيلة كارمل', 'كارمل'],
  ['food-crepe', 'food', 'كريب وسكر'],
  ['food-bogota', 'food', 'بوغوتا كافيه', 'Bogota Café', P],
  ['food-rustic-bread', 'food', 'رغيف ريفي'],
  ['food-dessert-tower', 'food', 'برج الحلا'],
  ['food-mint-tea', 'food', 'شاي بالنعناع', '', P],

  ['prod-ibraq-fire', 'products', 'مجلس النار', 'إبراق'],
  ['prod-ladun-box', 'products', 'صندوق العود', 'لذن للعود'],
  ['prod-lafeminite', 'products', 'التجربة خير برهان', 'La Féminité'],
  ['prod-kamstka', 'products', 'ألوان كامستكا', 'Kamstka'],
  ['prod-ibraq-moon', 'products', 'ظلال القمر', 'إبراق'],
  ['prod-tejan-oud', 'products', 'عود تيجان الطيب', 'تيجان الطيب'],
  ['prod-oud-reel', 'products', 'دهن العود'],
  ['prod-bazil', 'products', 'عطر بازل', 'Bazil'],
  ['prod-ladun-film', 'products', 'جودة لذن', 'لذن للعود'],
  ['prod-mandala', 'products', 'علبة ماندالا', 'ماندالا'],
  ['prod-lafeminite-lab', 'products', 'من قلب الطبيعة', 'La Féminité'],
  ['prod-casray-watch', 'products', 'ساعة كاسراي', 'Casray'],
  ['prod-candy-sugar', 'products', 'كاندي شوقر', 'Candy Sugar'],

  ['estate-bluehour', 'estate', 'فيلا الساعة الزرقاء'],
  ['estate-tower-model', 'estate', 'مجسّم المشروع'],
  ['estate-stairs', 'estate', 'درج وصالة طعام'],
  ['estate-night-facade', 'estate', 'واجهة ليلية'],
  ['estate-villa-model', 'estate', 'مجسّم الفلل'],
  ['estate-marble-majlis', 'estate', 'مجلس رخامي'],
  ['estate-aerial', 'estate', 'مبنى من الجو'],
  ['estate-compound', 'estate', 'جولة الكمباوند'],
  ['estate-pool', 'estate', 'مسبح داخلي'],
  ['estate-day-facade', 'estate', 'واجهة بيضاء'],
  ['estate-resort', 'estate', 'منتجع عائلي'],
  ['estate-sales-center', 'estate', 'مركز المبيعات'],
  ['estate-amenities', 'estate', 'مرافق المشروع'],

  ['ev-blackhat', 'events', 'سيكلور في بلاك هات', 'Seclore'],
  ['ev-nemran', 'events', 'افتتاح نمران', 'نمران'],
  ['ev-dazn', 'events', 'كأس العالم للأندية', 'DAZN'],
  ['ev-investment', 'events', 'لقاء وزارة الاستثمار', 'وزارة الاستثمار'],
  ['ev-biban-nal', 'events', 'نال للمحاماة في بيبان', 'NAL'],
  ['ev-natural-life', 'events', 'حياة الطبيعة في معرض الزراعة', 'حياة الطبيعة'],
  ['ev-customs-club', 'events', 'النادي الرياضي لمنسوبي الهيئة', 'هيئة الزكاة والضريبة والجمارك'],
  ['ev-outlet', 'events', 'افتتاح صيدلية أوتلت', 'أوتلت'],

  ['ppl-burqa', 'people', 'نظرة', '', P],
  ['ppl-desert-jump', 'people', 'قفزة على الرمال', '', P],
  ['ppl-ithra', 'people', 'إثراء عند الغروب', '', P],
  ['ppl-rugs', 'people', 'سوق السجاد', '', P],
  ['ppl-haram-lantern', 'people', 'قنديل الحرم', '', P],
  ['ppl-red-tea', 'people', 'شاي وجريدة', '', P],
  ['ppl-embrace', 'people', 'فرحة', '', P],
  ['ppl-green-dome', 'people', 'القبة الخضراء', '', P],
  ['ppl-stone-door', 'people', 'باب في الجبل', '', P],
  ['ppl-desert-night', 'people', 'ليلة في البر', '', P],
  ['ppl-towers', 'people', 'أبراج من الأسفل', '', P],
  ['ppl-bisht', 'people', 'بشت', '', P],
];

export const WORKS = LIST.map(([slug, cat, title, client = '', opts = {}]) => {
  const m = media[slug];
  const video = m.kind === 'video';
  return {
    slug, cat, title, client,
    iphone: Boolean(opts.iphone),
    kind: m.kind,
    /* a vertical video is a reel, a horizontal one a film */
    format: video ? (m.h > m.w ? 'reel' : 'film') : 'photo',
    w: m.w, h: m.h, ratio: m.w / m.h, color: m.color,
    dur: m.dur || 0,
    src: `${BASE}/${slug}-1600.webp`,
    thumb: `${BASE}/${slug}-720.webp`,
    frames: video ? Array.from({ length: m.flips || 0 }, (_, i) => `${BASE}/${slug}-f${i + 1}-1080.webp`) : [],
    drive: DRIVE[slug] || '',
  };
});
export const WORK = Object.fromEntries(WORKS.map(w => [w.slug, w]));
export const FORMAT_LABEL = { photo: 'صورة', reel: 'ريلز', film: 'فيلم' };

/* Home page film strip: one chapter per category, its strongest frames after it. */
export const HIGHLIGHTS = {
  food: ['food-doka-splash', 'food-pink-cake', 'food-chemex'],
  products: ['prod-ibraq-fire', 'prod-ladun-box'],
  estate: ['estate-bluehour', 'estate-tower-model'],
  events: ['ev-blackhat', 'ev-nemran'],
  people: ['ppl-burqa', 'ppl-desert-jump'],
};

/* What the hero lens cycles through (wide or square frames crop best full-screen). */
export const HERO = ['ppl-desert-jump', 'food-doka-splash', 'estate-bluehour', 'ev-blackhat', 'food-chemex'].map(s => WORK[s]);

export const SERVICES = [
  {
    id: 'food', title: 'تصوير الأطعمة والمشروبات', img: 'food-flying-bread', to: '/works?cat=food',
    desc: 'لقطات إعلانية للمطاعم والمقاهي: رشّات وانسكابات وحركة مجمّدة تفتح الشهية.',
    tags: ['مطاعم ومقاهي', 'قوائم طعام', 'حملات'],
  },
  {
    id: 'products', title: 'تصوير المنتجات والعطور', img: 'prod-ladun-box', to: '/works?cat=products&type=photo',
    desc: 'خلفية بيضاء للمتاجر الإلكترونية، ولقطات مُنسّقة تُبرز الخامة والتغليف.',
    tags: ['متاجر إلكترونية', 'عطور وعود', 'تغليف'],
  },
  {
    id: 'reels', title: 'الريلز الإعلانية', img: 'prod-ibraq-fire', to: '/works?type=reel',
    desc: 'إعلانات قصيرة بموهبة أمام الكاميرا، من الفكرة والسكربت حتى المونتاج، جاهزة لتيك توك وسناب وإنستغرام.',
    tags: ['سكربت', 'موهبة أمام الكاميرا', 'مونتاج'],
  },
  {
    id: 'films', title: 'الأفلام الترويجية والفعاليات', img: 'ev-blackhat', to: '/works?cat=events',
    desc: 'أفلام للجهات والعلامات التجارية، وتغطيات للمعارض والافتتاحات والمؤتمرات مع مقابلات.',
    tags: ['معارض', 'افتتاحات', 'جهات حكومية'],
  },
  {
    id: 'estate', title: 'التصوير العقاري والجوي', img: 'estate-bluehour', to: '/works?cat=estate',
    desc: 'واجهات ليلية وديكورات داخلية، تصوير بالدرون، ومجسّمات المشاريع بإضاءة سينمائية.',
    tags: ['درون', 'مجسّمات', 'جولات'],
  },
  {
    id: 'mobile', title: 'محتوى الجوال', img: 'food-pour-over', to: '/works?iphone=1',
    desc: 'تصوير سريع بالآيفون لمحتوى يومي على السوشال ميديا، بعين المصوّر وتكوينه.',
    tags: ['محتوى يومي', 'سرعة تسليم', 'سناب وتيك توك'],
  },
];
