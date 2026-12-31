export interface FaqItem {
  question: string;
  answer: string;
}

/**
 * Single source of truth for FAQ H2 headings and JSON-LD FAQPage schema.
 * Every question matches GSC regex ^(\S+\s+){7,}\S+$ (12 words each).
 */
export const FAQS: readonly FaqItem[] = [
  {
    question: 'How do you care for a hand-tinned brass coffee filter at home?',
    answer:
      'Rinse both chambers with warm water right after brewing and wipe dry with a soft cotton cloth. Avoid harsh steel scrubbers so the food-contact kalai tin lining stays intact for years of daily use.',
  },
  {
    question: 'Does solid spun brass tarnish or change the taste of filter coffee?',
    answer:
      'The exterior brass develops a gentle patina over time, which you can brighten with lemon and salt whenever you prefer. Because the interior vessels are tin-lined, water and coffee never touch bare brass during extraction.',
  },
  {
    question: 'What coffee grind size works best inside the Semb No. 1 brewer?',
    answer:
      'Use a medium-fine South Indian filter grind slightly coarser than espresso to prevent clogging the 0.8 mm concept perforations. Traditional blends with 15 to 20 percent chicory yield a thick, syrupy decoction.',
  },
  {
    question: 'How does WhatsApp verification work on Cash on Delivery orders in India?',
    answer:
      'When Cash on Delivery is chosen, a simulated WhatsApp confirmation card confirms your delivery address before dispatch. You can confirm COD in one tap or switch back to UPI to save ₹100 immediately.',
  },
  {
    question: 'Why is there a ₹49 handling fee on Cash on Delivery orders?',
    answer:
      'Couriers charge extra cash remittance and return-to-origin handling costs on COD parcels across India. Showing the ₹49 fee upfront before checkout keeps pricing honest and rewards prepaid UPI orders with free shipping.',
  },
  {
    question: 'What is the return and refund window for unused Semb brass brewers?',
    answer:
      'Unused brewers in original packaging qualify for a 7-day return window after delivery. Approved refunds are scheduled back to the original payment method within 5 to 7 business days.',
  },
] as const;
