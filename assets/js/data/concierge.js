/**
 * Sample prompts and curated responses for the Maison Gabrielle Private Concierge widget.
 */
export const CONCIERGE_CONTENT = {
  launcherLabel: 'Private Concierge',
  headerTitle: 'Maison Concierge',
  headerStatus: 'Available now',
  inputPlaceholder: 'Write a message...',
  welcomeMessage:
    'Welcome to Maison Gabrielle. I can assist with our natural-diamond collection, rare coloured stones, or private bespoke commissions. How may I help you today?',
  quickReplies: [
    'Explore the collection',
    'Rare coloured diamonds',
    'Bespoke commission',
    'Book a Dubai appointment'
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
      keywords: ['collection', 'shop', 'pendant', 'bracelet', 'ring', 'horseshoe', 'arabic', 'turquoise', 'silk'],
      reply:
        'Every piece in our collection is set exclusively with natural diamonds — never lab-grown. Prices are listed in AED, and Gabrielle personally confirms availability, sizing, and delivery for every order.',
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
        'Our signature bespoke concepts — such as The Gabrielle Pink Solitaire and The Holstenson Colour Pendant — are crafted around your chosen stone, metal, and proportions.',
      action: { label: 'Start a bespoke enquiry', type: 'enquiry', subject: 'Bespoke Commission Enquiry' }
    },
    {
      keywords: ['dubai', 'appointment', 'visit', 'almas', 'consult', 'trade', 'meet', 'book', 'office'],
      reply:
        'Private consultations are held by appointment at Floor 52, Almas Tower, JLT, Dubai, as well as virtually for international clients across Doha, Riyadh, London, Hong Kong, and South Africa.',
      action: { label: 'Request an appointment', type: 'enquiry', subject: 'Private Consultation Appointment' }
    },
    {
      keywords: ['price', 'aed', 'delivery', 'shipping', 'size', 'sizing', 'order'],
      reply:
        'Collection prices are displayed in UAE dirhams (AED). High-jewellery and sourced stones are quoted individually with grading and origin documentation. Worldwide insured delivery is arranged personally.',
      action: { label: 'Send a private brief', type: 'enquiry', subject: 'Pricing & Delivery Enquiry' }
    }
  ],
  fallbackReply:
    'Thank you for reaching out. Because each brief is handled with personal discretion, Gabrielle would be delighted to assist you directly via a private brief or WhatsApp.',
  fallbackAction: {
    label: 'Open Private Enquiry Form',
    type: 'enquiry',
    subject: 'Private Concierge Enquiry'
  }
};
