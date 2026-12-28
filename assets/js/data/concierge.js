/**
 * Rule-based menu, follow-up options, and curated responses for the
 * Maison Gabriella Private Concierge widget.
 */
const CONCIERGE_EN = {
  launcherLabel: 'Private Concierge',
  headerTitle: 'Maison Concierge',
  headerStatus: 'Available now',
  inputPlaceholder: 'Write a message...',
  resetLabel: 'Reset conversation',
  mainMenuLabel: 'Main menu',
  whatsappChipLabel: 'WhatsApp Gabrielle',
  welcomeMessage:
    'Welcome to Maison Gabriella. I can assist with our natural-diamond collection, rare coloured stones, or private bespoke commissions. Please choose an option below or write a message.',
  menuMessage: 'Of course — how may I assist you today?',
  menuKeywords: [
    'hi',
    'hello',
    'hey',
    'good morning',
    'good afternoon',
    'good evening',
    'menu',
    'options',
    'help',
    'start',
    'back',
    'reset',
    'home',
    'main'
  ],
  quickReplies: [
    { id: 'collection', label: 'Explore the collection' },
    { id: 'rare', label: 'Rare coloured diamonds' },
    { id: 'bespoke', label: 'Bespoke commission' },
    { id: 'pricing', label: 'Pricing & delivery' },
    { id: 'appointment', label: 'Book a Dubai appointment' }
  ],
  whatsappPanel: {
    eyebrow: 'Direct Message',
    title: 'Continue on WhatsApp',
    copy: 'Prefer to speak directly with Gabrielle? Start a private WhatsApp conversation for stone sourcing, sizing, or order confirmation.',
    cta: 'Message on WhatsApp',
    defaultText: "Hello Gabrielle, I'd like to discuss an enquiry."
  },
  responses: [
    {
      id: 'collection',
      label: 'Explore the collection',
      keywords: ['collection', 'shop', 'pendant', 'bracelet', 'ring', 'horseshoe', 'arabic', 'turquoise', 'silk'],
      reply:
        'Every piece in our collection is set exclusively with natural diamonds — never lab-grown. Prices are available in AED and USD, and Gabrielle personally confirms availability, sizing, and delivery for every order.',
      action: { label: 'View the collection', type: 'scroll', target: '#shop', fallbackHref: '/shop.html' },
      followUps: [
        { id: 'pricing', label: 'Pricing & delivery' },
        { id: 'bespoke', label: 'Bespoke commission' },
        { id: 'menu', label: 'Main menu', style: 'ghost' }
      ]
    },
    {
      id: 'rare',
      label: 'Rare coloured diamonds',
      keywords: ['pink', 'blue', 'green', 'yellow', 'rare', 'colour', 'color', 'diamond', 'paraiba', 'gem'],
      reply:
        'We source exceptional coloured diamonds and rare gemstones — including blush-to-vivid pinks, steely blues, greens, and Paraíba tourmalines — through established international trade networks on a tailored brief.',
      action: { label: 'Discuss a stone brief', type: 'enquiry', subject: 'Rare Coloured Gemstone Sourcing' },
      followUps: [
        { id: 'sourcing', label: 'How sourcing works' },
        { id: 'appointment', label: 'Book a Dubai appointment' },
        { id: 'menu', label: 'Main menu', style: 'ghost' }
      ]
    },
    {
      id: 'bespoke',
      label: 'Bespoke commission',
      keywords: ['bespoke', 'commission', 'custom', 'design', 'solitaire', 'story'],
      reply:
        'Our signature bespoke concepts — such as The Gabriella Pink Solitaire and The Holstenson Colour Pendant — are crafted around your chosen stone, metal, and proportions.',
      action: { label: 'Start a bespoke enquiry', type: 'enquiry', subject: 'Bespoke Commission Enquiry' },
      followUps: [
        { id: 'sourcing', label: 'How sourcing works' },
        { id: 'appointment', label: 'Book a Dubai appointment' },
        { id: 'menu', label: 'Main menu', style: 'ghost' }
      ]
    },
    {
      id: 'pricing',
      label: 'Pricing & delivery',
      keywords: ['price', 'pricing', 'aed', 'usd', 'delivery', 'shipping', 'size', 'sizing', 'order', 'quote', 'cost'],
      reply:
        'Collection prices can be viewed in AED or USD. High-jewellery and sourced stones are quoted individually with grading and origin documentation. Worldwide insured delivery is arranged personally.',
      action: { label: 'Send a private brief', type: 'enquiry', subject: 'Pricing & Delivery Enquiry' },
      followUps: [
        { id: 'sourcing', label: 'How sourcing works' },
        { id: 'whatsapp', label: 'WhatsApp Gabrielle' },
        { id: 'menu', label: 'Main menu', style: 'ghost' }
      ]
    },
    {
      id: 'appointment',
      label: 'Book a Dubai appointment',
      keywords: ['dubai', 'appointment', 'visit', 'almas', 'consult', 'trade', 'meet', 'book', 'office'],
      reply:
        'Private consultations are held by appointment at Almas Tower, JLT, Dubai, as well as virtually for international clients across Doha, Riyadh, London, Hong Kong, and South Africa.',
      action: { label: 'Request an appointment', type: 'enquiry', subject: 'Private Consultation Appointment' },
      followUps: [
        { id: 'whatsapp', label: 'WhatsApp Gabrielle' },
        { id: 'menu', label: 'Main menu', style: 'ghost' }
      ]
    },
    {
      id: 'sourcing',
      label: 'How sourcing works',
      keywords: ['sourcing', 'source', 'process', 'certificate', 'grading', 'gia', 'origin', 'how it works'],
      reply:
        'Each brief begins with a private conversation covering stone colour, cut, budget, and timeline. Gabrielle curates vetted options with grading and origin documentation, then arranges private viewing or insured delivery.',
      action: { label: 'Start a sourcing brief', type: 'enquiry', subject: 'Rare Coloured Gemstone Sourcing' },
      followUps: [
        { id: 'pricing', label: 'Pricing & delivery' },
        { id: 'appointment', label: 'Book a Dubai appointment' },
        { id: 'menu', label: 'Main menu', style: 'ghost' }
      ]
    }
  ],
  fallbackReply:
    'Thank you for reaching out. Because each brief is handled with personal discretion, Gabrielle would be delighted to assist you directly via a private brief or WhatsApp — or you can return to the options below.',
  fallbackAction: {
    label: 'Open Private Enquiry Form',
    type: 'enquiry',
    subject: 'Private Concierge Enquiry'
  },
  fallbackFollowUps: [
    { id: 'whatsapp', label: 'WhatsApp Gabrielle' },
    { id: 'menu', label: 'Main menu', style: 'ghost' }
  ]
};

const CONCIERGE_AR = {
  launcherLabel: 'الكونسيرج الخاص',
  headerTitle: 'كونسيرج ميزون',
  headerStatus: 'متاح الآن',
  inputPlaceholder: 'اكتب رسالتك...',
  resetLabel: 'إعادة بدء المحادثة',
  mainMenuLabel: 'القائمة الرئيسية',
  whatsappChipLabel: 'تواصل عبر واتساب',
  welcomeMessage:
    'مرحباً بكم في ميزون غابرييلا. يسعدني مساعدتكم في مجموعة الألماس الطبيعي، أو الأحجار الملونة النادرة، أو طلبات التصميم الخاص. اختر أحد الخيارات أدناه أو اكتب رسالتك.',
  menuMessage: 'بكل سرور — كيف يمكنني مساعدتكم اليوم؟',
  menuKeywords: [
    'مرحبا',
    'أهلا',
    'اهلا',
    'السلام',
    'قائمة',
    'القائمة',
    'خيارات',
    'رجوع',
    'ابدأ',
    'مساعدة',
    'اعادة',
    'إعادة',
    'hi',
    'hello',
    'hey',
    'menu',
    'help',
    'back',
    'reset',
    'start'
  ],
  quickReplies: [
    { id: 'collection', label: 'تصفح المجموعة' },
    { id: 'rare', label: 'الألماس الملون النادر' },
    { id: 'bespoke', label: 'طلب تصميم خاص' },
    { id: 'pricing', label: 'الأسعار والتوصيل' },
    { id: 'appointment', label: 'حجز موعد في دبي' }
  ],
  whatsappPanel: {
    eyebrow: 'رسالة مباشرة',
    title: 'المتابعة عبر واتساب',
    copy: 'هل تفضل التحدث مباشرة مع غابرييل؟ ابدأ محادثة خاصة عبر واتساب لطلبات الأحجار أو المقاسات أو تأكيد الطلب.',
    cta: 'تواصل عبر واتساب',
    defaultText: 'مرحباً غابرييل، أود مناقشة استفسار خاص.'
  },
  responses: [
    {
      id: 'collection',
      label: 'تصفح المجموعة',
      keywords: ['مجموعة', 'متجر', 'قلادة', 'سوار', 'خاتم', 'collection', 'shop'],
      reply:
        'جميع القطع في مجموعتنا مرصعة بالألماس الطبيعي فقط. يمكن عرض الأسعار بالدرهم الإماراتي أو الدولار الأمريكي، وتؤكد غابرييل التوفر والمقاس والتوصيل شخصياً.',
      action: { label: 'عرض المجموعة', type: 'scroll', target: '#shop', fallbackHref: '/shop.html' },
      followUps: [
        { id: 'pricing', label: 'الأسعار والتوصيل' },
        { id: 'bespoke', label: 'طلب تصميم خاص' },
        { id: 'menu', label: 'القائمة الرئيسية', style: 'ghost' }
      ]
    },
    {
      id: 'rare',
      label: 'الألماس الملون النادر',
      keywords: ['وردي', 'أزرق', 'أخضر', 'أصفر', 'نادر', 'ألماس', 'أحجار', 'rare', 'diamond'],
      reply:
        'نؤمن أندر الأحجار الكريمة والألماس الملون — بما في ذلك الوردي والأزرق والأخضر وتورمالين بارايبا — عبر شبكاتنا الدولية الموثوقة وفقاً لطلبك.',
      action: { label: 'مناقشة طلب حجر', type: 'enquiry', subject: 'استفسار عن حجر كريم نادر' },
      followUps: [
        { id: 'sourcing', label: 'كيف تتم عملية التأمين' },
        { id: 'appointment', label: 'حجز موعد في دبي' },
        { id: 'menu', label: 'القائمة الرئيسية', style: 'ghost' }
      ]
    },
    {
      id: 'bespoke',
      label: 'طلب تصميم خاص',
      keywords: ['تصميم', 'خاص', 'سوليتير', 'bespoke', 'commission'],
      reply:
        'تُصاغ تصاميمنا الخاصة مثل سوليتير غابرييلا الوردي وقلادة هولستنسون الملونة حول الحجر والمعدن والنسب التي تختارها.',
      action: { label: 'ابدأ طلباً خاصاً', type: 'enquiry', subject: 'طلب تصميم خاص' },
      followUps: [
        { id: 'sourcing', label: 'كيف تتم عملية التأمين' },
        { id: 'appointment', label: 'حجز موعد في دبي' },
        { id: 'menu', label: 'القائمة الرئيسية', style: 'ghost' }
      ]
    },
    {
      id: 'pricing',
      label: 'الأسعار والتوصيل',
      keywords: ['سعر', 'أسعار', 'توصيل', 'شحن', 'مقاس', 'طلب', 'price', 'delivery', 'shipping'],
      reply:
        'يمكن عرض أسعار المجموعة بالدرهم الإماراتي أو الدولار الأمريكي. أما قطع المجوهرات الراقية والأحجار الخاصة فتُسعّر بشكل فردي مع شهادات التصنيف والمنشأ والتوصيل المؤمّن دولياً.',
      action: { label: 'إرسال طلب خاص', type: 'enquiry', subject: 'استفسار عن الأسعار والتوصيل' },
      followUps: [
        { id: 'sourcing', label: 'كيف تتم عملية التأمين' },
        { id: 'whatsapp', label: 'تواصل عبر واتساب' },
        { id: 'menu', label: 'القائمة الرئيسية', style: 'ghost' }
      ]
    },
    {
      id: 'appointment',
      label: 'حجز موعد في دبي',
      keywords: ['دبي', 'موعد', 'زيارة', 'برج الماس', 'dubai', 'appointment'],
      reply:
        'تُعقد الاستشارات الخاصة بموعد مسبق في برج الماس، JLT دبي، وكذلك عبر الإنترنت للعملاء الدوليين في الدوحة والرياض ولندن وهونغ كونغ وجنوب أفريقيا.',
      action: { label: 'طلب موعد', type: 'enquiry', subject: 'طلب موعد استشارة خاصة' },
      followUps: [
        { id: 'whatsapp', label: 'تواصل عبر واتساب' },
        { id: 'menu', label: 'القائمة الرئيسية', style: 'ghost' }
      ]
    },
    {
      id: 'sourcing',
      label: 'كيف تتم عملية التأمين',
      keywords: ['تأمين', 'شهادة', 'تصنيف', 'منشأ', 'sourcing', 'process', 'certificate'],
      reply:
        'يبدأ كل طلب بمحادثة خاصة حول لون الحجر وقصته والميزانية والجدول الزمني، ثم تعرض غابرييل خيارات مختارة مع شهادات التصنيف والمنشأ وترتيب المعاينة أو التوصيل المؤمّن.',
      action: { label: 'ابدأ طلب تأمين حجر', type: 'enquiry', subject: 'استفسار عن حجر كريم نادر' },
      followUps: [
        { id: 'pricing', label: 'الأسعار والتوصيل' },
        { id: 'appointment', label: 'حجز موعد في دبي' },
        { id: 'menu', label: 'القائمة الرئيسية', style: 'ghost' }
      ]
    }
  ],
  fallbackReply:
    'شكراً لتواصلكم. نظراً لخصوصية كل طلب، يسعد غابرييل خدمتكم مباشرة عبر نموذج الاستفسار الخاص أو واتساب — أو يمكنكم العودة إلى الخيارات أدناه.',
  fallbackAction: {
    label: 'فتح نموذج الاستفسار الخاص',
    type: 'enquiry',
    subject: 'استفسار كونسيرج خاص'
  },
  fallbackFollowUps: [
    { id: 'whatsapp', label: 'تواصل عبر واتساب' },
    { id: 'menu', label: 'القائمة الرئيسية', style: 'ghost' }
  ]
};

export function getConciergeContent(locale = 'en') {
  return locale === 'ar' ? CONCIERGE_AR : CONCIERGE_EN;
}

export const CONCIERGE_CONTENT = CONCIERGE_EN;
