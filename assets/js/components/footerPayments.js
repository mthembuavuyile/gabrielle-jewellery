/**
 * Renders understated Stripe-supported payment method badges in the footer.
 */
const PAYMENT_ICONS = [
  {
    name: 'Visa',
    svg: `<svg viewBox="0 0 38 24" aria-hidden="true">
      <text x="19" y="16" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-weight="700" font-size="11.5" letter-spacing="0.4" fill="#1A1F71">VISA</text>
    </svg>`
  },
  {
    name: 'Mastercard',
    svg: `<svg viewBox="0 0 38 24" aria-hidden="true">
      <circle cx="14.5" cy="12" r="6.8" fill="#EB001B"/>
      <circle cx="23.5" cy="12" r="6.8" fill="#F79E1B" fill-opacity="0.9"/>
    </svg>`
  },
  {
    name: 'American Express',
    svg: `<svg viewBox="0 0 38 24" aria-hidden="true">
      <rect x="2" y="3" width="34" height="18" rx="2" fill="#006FCF"/>
      <text x="19" y="14.8" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-weight="700" font-size="7.6" letter-spacing="0.6" fill="#FFFFFF">AMEX</text>
    </svg>`
  },
  {
    name: 'Apple Pay',
    svg: `<svg viewBox="0 0 38 24" aria-hidden="true">
      <path d="M11.6 8.3c-.4.5-1 .8-1.6.8-.1-.6.2-1.3.6-1.7.4-.5 1.1-.8 1.6-.9.1.7-.2 1.3-.6 1.8zm.6.9c-.9-.1-1.7.5-2.1.5s-1.1-.5-1.8-.5c-.9 0-1.8.5-2.3 1.4-1 1.7-.3 4.2.7 5.5.5.7 1 1.4 1.8 1.4.7 0 1-.5 1.8-.5s1.1.5 1.8.5c.8 0 1.3-.7 1.7-1.3.5-.8.8-1.5.8-1.6 0 0-1.5-.6-1.5-2.3 0-1.4 1.2-2.1 1.2-2.2-.7-1-1.7-1-2.1-1z" fill="#1E1C1A"/>
      <text x="24.5" y="15.2" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-weight="600" font-size="8.2" fill="#1E1C1A">Pay</text>
    </svg>`
  },
  {
    name: 'Google Pay',
    svg: `<svg viewBox="0 0 38 24" aria-hidden="true">
      <text x="11" y="15.3" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-weight="700" font-size="9" fill="#4285F4">G</text>
      <text x="24" y="15.2" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-weight="600" font-size="8.2" fill="#5F6368">Pay</text>
    </svg>`
  }
];

export function renderFooterPayments() {
  const container = document.getElementById('footer-payments');
  if (!container) return;

  container.innerHTML = PAYMENT_ICONS.map(
    (item) => `<span class="payment-badge" title="${item.name}" aria-label="${item.name}">${item.svg}</span>`
  ).join('');
}
