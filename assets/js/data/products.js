/**
 * Collection catalogue data — Natural diamonds only.
 */
export const PRODUCTS = [
  {
    id: 'horseshoe',
    storefront: 'boutique',
    badge: 'Natural diamonds',
    title: 'Diamond Horseshoe Pendant',
    description:
      'A lucky horseshoe for our little princesses, pavé-set with sparkling natural diamonds on a fine, delicate chain. Available in gold and platinum.',
    price: 4299.0,
    stripeLink: 'https://buy.stripe.com/test_mg_horseshoe_pendant',
    variantLabel: 'Metal',
    variants: ['Gold', 'Platinum'],
    views: ['Gold', 'Platinum', 'Worn view'],
    ar: {
      badge: 'ألماس طبيعي',
      title: 'قلادة حدوة الحصان المرصعة بالألماس',
      description:
        'حدوة حظ رقيقة لأميراتنا الصغيرات، مرصعة بأسلوب البافيه بالألماس الطبيعي المتلألئ على سلسلة ناعمة. متوفرة بالذهب والبلاتين.',
      variantLabel: 'المعدن',
      variants: { Gold: 'ذهب', Platinum: 'بلاتين' }
    }
  },
  {
    id: 'love-arabic',
    storefront: 'boutique',
    badge: 'Natural diamonds',
    title: '“Love” in Arabic حب',
    description:
      'The word for love, written in flowing Arabic calligraphy and set with natural diamonds, finished with two diamond stations on a fine chain. Available in gold and platinum.',
    price: 2799.0,
    stripeLink: 'https://buy.stripe.com/test_mg_love_arabic',
    variantLabel: 'Metal',
    variants: ['Gold', 'Platinum'],
    views: [],
    ar: {
      badge: 'ألماس طبيعي',
      title: 'قلادة «حب» بالخط العربي',
      description:
        'كلمة حب بخط عربي انسيابي مرصعة بالألماس الطبيعي ومزينة بحجرتي ألماس على سلسلة ناعمة. متوفرة بالذهب والبلاتين.',
      variantLabel: 'المعدن',
      variants: { Gold: 'ذهب', Platinum: 'بلاتين' }
    }
  },
  {
    id: 'turquoise-hand',
    storefront: 'boutique',
    badge: 'Natural diamonds',
    title: 'Turquoise Hand Pendant',
    description:
      'A protective hand carved from vivid turquoise, centred on a bezel-set pear-shaped ruby and hung from a 14-karat gold bail set with natural diamonds.',
    price: 4499.0,
    stripeLink: 'https://buy.stripe.com/test_mg_turquoise_hand',
    variantLabel: null,
    variants: [],
    views: [],
    ar: {
      badge: 'ألماس طبيعي',
      title: 'قلادة كف الفيروز والياقوت',
      description:
        'كف منحوتة من الفيروز الزاهي تتوسطها ياقوتة بقصة الإجاصة معلقة بحلقة من الذهب عيار 14 قيراطاً مرصعة بالألماس الطبيعي.'
    }
  },
  {
    id: 'silk-bracelet',
    storefront: 'boutique',
    badge: 'Natural diamonds',
    title: 'Diamond Silk Bracelet',
    description:
      'Hand-wrapped silk cord framed by openwork panels pavé-set with natural diamonds, accented with pearls and coloured gemstones and finished with a diamond clasp. Available in three silk colours.',
    price: 10299.0,
    stripeLink: 'https://buy.stripe.com/test_mg_silk_bracelet',
    variantLabel: 'Silk',
    variants: ['Turquoise', 'Ivory', 'Red'],
    views: ['Turquoise', 'Ivory', 'Red'],
    ar: {
      badge: 'ألماس طبيعي',
      title: 'سوار الحرير المرصع بالألماس',
      description:
        'خيط حرير ملفوف يدوياً تحيط به ألواح مفرغة مرصعة بالألماس الطبيعي مع اللؤلؤ والأحجار الكريمة وقفل ماسي. متوفر بثلاثة ألوان حرير.',
      variantLabel: 'الحرير',
      variants: { Turquoise: 'فيروزي', Ivory: 'عاجي', Red: 'أحمر' }
    }
  },
  {
    id: 'colour-pendant',
    storefront: 'boutique',
    badge: 'Holstenson signature',
    title: 'Holstenson Colour Pendant – Purple & Pink',
    description:
      'Our signature colour pendant: a vivid round violet-purple centre stone encircled by a halo of pink gemstones, accented with a diamond and suspended from a fine rose gold chain.',
    price: 5699.0,
    stripeLink: 'https://buy.stripe.com/test_mg_colour_pendant',
    variantLabel: null,
    variants: [],
    views: [],
    ar: {
      badge: 'توقيع هولستنسون',
      title: 'قلادة هولستنسون الملونة – البنفسجي والوردي',
      description:
        'قلادتنا المميزة: حجر وسطي دائري بلون بنفسجي زاهٍ تحيط به هالة من الأحجار الوردية ولمسة من الألماس على سلسلة ناعمة من الذهب الوردي.'
    }
  },
  {
    id: 'pink-solitaire',
    storefront: 'boutique',
    badge: 'Holstenson Pink',
    title: 'Holstenson Pink Solitaire Pendant',
    description:
      'Inspired by the Holstenson Pink, a single round pink stone held in a classic four-prong rose gold setting on a delicate chain – pure, timeless colour.',
    price: 35900.0,
    stripeLink: 'https://buy.stripe.com/test_mg_pink_solitaire',
    variantLabel: null,
    variants: [],
    views: [],
    ar: {
      badge: 'هولستنسون بينك',
      title: 'قلادة سوليتير هولستنسون الوردي',
      description:
        'مستوحاة من هولستنسون بينك، حجر وردي دائري فريد مثبت بأربعة مخالب كلاسيكية من الذهب الوردي على سلسلة رقيقة – نقاء لوني خالد.'
    }
  },
  {
    id: 'eternity-ring',
    storefront: 'boutique',
    badge: 'Holstenson Pink',
    title: 'Holstenson Pink Eternity Ring',
    description:
      'The matching ring: a full circle of emerald-cut pink stones in rose gold, with sparkling diamond-set edges. Made to pair with the Holstenson pink pendants.',
    price: 15999.0,
    stripeLink: 'https://buy.stripe.com/test_mg_eternity_ring',
    variantLabel: null,
    variants: [],
    views: [],
    ar: {
      badge: 'هولستنسون بينك',
      title: 'خاتم الأبدية الوردي من هولستنسون',
      description:
        'الخاتم المتناغم: حلقة كاملة من الأحجار الوردية بقصة الزمرد في الذهب الوردي مع حواف مرصعة بالألماس المتلألئ.'
    }
  }
];
