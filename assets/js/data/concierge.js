/**
 * Sample prompts and curated responses for the Maison Gabriella Private Concierge widget.
 */
const CONCIERGE_EN = {
  launcherLabel: 'Private Concierge',
  headerTitle: 'Maison Concierge',
  headerStatus: 'Available now',
  inputPlaceholder: 'Write a message...',
  welcomeMessage:
    'Welcome to Maison Gabriella. I can assist with our natural-diamond collection, rare coloured stones, or private bespoke commissions. How may I help you today?',
  quickReplies: [
    'Explore the collection',
    'Rare coloured diamonds',
    'Bespoke commission',
    'Book a Dubai appointment'
  ],
  whatsappPanel: {
    eyebrow: 'Direct Message',
    title: 'Continue on WhatsApp',
    copy: 'Prefer to speak directly with Gabriella? Start a private WhatsApp conversation for stone sourcing, sizing, or order confirmation.',
    cta: 'Message on WhatsApp',
    defaultText: "Hello Gabriella, I'd like to discuss an enquiry."
  },
  responses: [
    {
      keywords: ['collection', 'shop', 'pendant', 'bracelet', 'ring', 'horseshoe', 'arabic', 'turquoise', 'silk'],
      reply:
        'Every piece in our collection is set exclusively with natural diamonds — never lab-grown. Prices are available in AED and USD, and Gabriella personally confirms availability, sizing, and delivery for every order.',
      action: { label: 'View the collection', type: 'scroll', target: '#shop' }
    },
    {
      keywords: ['pink', 'blue', 'green', 'yellow', 'rare', 'colour', 'color', 'diamond', 'paraiba', 'gem'],
      reply:
        'We source exceptional coloured diamonds and rare gemstones — including blush-to-vivid pinks, steely blues, greens, and Paraíba tourmalines — through established international trade networks on a tailored brief.',
      action: { label: 'Discuss a stone brief', type: 'enquiry', subject: 'Rare Coloured Gemstone Sourcing' }
    },
    {
      keywords: ['bespoke', 'commission', 'custom', 'design', 'solitaire', 'story'],
      reply:
        'Our signature bespoke concepts — such as The Gabriella Pink Solitaire and The Holstenson Colour Pendant — are crafted around your chosen stone, metal, and proportions.',
      action: { label: 'Start a bespoke enquiry', type: 'enquiry', subject: 'Bespoke Commission Enquiry' }
    },
    {
      keywords: ['dubai', 'appointment', 'visit', 'almas', 'consult', 'trade', 'meet', 'book', 'office'],
      reply:
        'Private consultations are held by appointment at Floor 52, Almas Tower, JLT, Dubai, as well as virtually for international clients across Doha, Riyadh, London, Hong Kong, and South Africa.',
      action: { label: 'Request an appointment', type: 'enquiry', subject: 'Private Consultation Appointment' }
    },
    {
      keywords: ['price', 'aed', 'usd', 'delivery', 'shipping', 'size', 'sizing', 'order'],
      reply:
        'Collection prices can be viewed in AED or USD. High-jewellery and sourced stones are quoted individually with grading and origin documentation. Worldwide insured delivery is arranged personally.',
      action: { label: 'Send a private brief', type: 'enquiry', subject: 'Pricing & Delivery Enquiry' }
    }
  ],
  fallbackReply:
    'Thank you for reaching out. Because each brief is handled with personal discretion, Gabriella would be delighted to assist you directly via a private brief or WhatsApp.',
  fallbackAction: {
    label: 'Open Private Enquiry Form',
    type: 'enquiry',
    subject: 'Private Concierge Enquiry'
  }
};

const CONCIERGE_AR = {
  launcherLabel: 'الكونسيرج الخاص',
  headerTitle: 'كونسيرج ميزون',
  headerStatus: 'متاح الآن',
  inputPlaceholder: 'اكتب رسالتك...',
  welcomeMessage:
    'مرحباً بكم في ميزون غابرييلا. يسعدني مساعدتكم في مجموعة الألماس الطبيعي، أو الأحجار الملونة النادرة، أو طلبات التصميم الخاص. كيف يمكنني خدمتكم اليوم؟',
  quickReplies: [
    'تصفح المجموعة',
    'الألماس الملون النادر',
    'طلب تصميم خاص',
    'حجز موعد في دبي'
  ],
  whatsappPanel: {
    eyebrow: 'رسالة مباشرة',
    title: 'المتابعة عبر واتساب',
    copy: 'هل تفضل التحدث مباشرة مع غابرييلا؟ ابدأ محادثة خاصة عبر واتساب لطلبات الأحجار أو المقاسات أو تأكيد الطلب.',
    cta: 'تواصل عبر واتساب',
    defaultText: 'مرحباً غابرييلا، أود مناقشة استفسار خاص.'
  },
  responses: [
    {
      keywords: ['مجموعة', 'متجر', 'قلادة', 'سوار', 'خاتم', 'collection', 'shop'],
      reply:
        'جميع القطع في مجموعتنا مرصعة بالألماس الطبيعي فقط. يمكن عرض الأسعار بالدرهم الإماراتي أو الدولار الأمريكي، وتؤكد غابرييلا التوفر والمقاس والتوصيل شخصياً.',
      action: { label: 'عرض المجموعة', type: 'scroll', target: '#shop' }
    },
    {
      keywords: ['وردي', 'أزرق', 'أخضر', 'أصفر', 'نادر', 'ألماس', 'أحجار', 'rare', 'diamond'],
      reply:
        'نؤمن أندر الأحجار الكريمة والألماس الملون — بما في ذلك الوردي والأزرق والأخضر وتورمالين بارايبا — عبر شبكاتنا الدولية الموثوقة وفقاً لطلبك.',
      action: { label: 'مناقشة طلب حجر', type: 'enquiry', subject: 'استفسار عن حجر كريم نادر' }
    },
    {
      keywords: ['تصميم', 'خاص', 'سوليتير', 'bespoke', 'commission'],
      reply:
        'تُصاغ تصاميمنا الخاصة مثل سوليتير غابرييلا الوردي وقلادة هولستنسون الملونة حول الحجر والمعدن والنسب التي تختارها.',
      action: { label: 'ابدأ طلباً خاصاً', type: 'enquiry', subject: 'طلب تصميم خاص' }
    },
    {
      keywords: ['دبي', 'موعد', 'زيارة', 'برج الماس', 'dubai', 'appointment'],
      reply:
        'تُعقد الاستشارات الخاصة بموعد مسبق في الطابق 52، برج الماس، JLT دبي، وكذلك عبر الإنترنت للعملاء الدوليين في الدوحة والرياض ولندن وهونغ كونغ وجنوب أفريقيا.',
      action: { label: 'طلب موعد', type: 'enquiry', subject: 'طلب موعد استشارة خاصة' }
    }
  ],
  fallbackReply:
    'شكراً لتواصلكم. نظراً لخصوصية كل طلب، يسعد غابرييلا خدمتكم مباشرة عبر نموذج الاستفسار الخاص أو واتساب.',
  fallbackAction: {
    label: 'فتح نموذج الاستفسار الخاص',
    type: 'enquiry',
    subject: 'استفسار كونسيرج خاص'
  }
};

export function getConciergeContent(locale = 'en') {
  return locale === 'ar' ? CONCIERGE_AR : CONCIERGE_EN;
}

export const CONCIERGE_CONTENT = CONCIERGE_EN;
