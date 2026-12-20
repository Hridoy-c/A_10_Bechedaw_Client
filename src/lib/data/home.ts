// Static copy for the home page (not marketplace data).
// Listings, categories, sellers and counts now come from the API: see lib/api/home.ts.

export type FaqItem = {
  id: string
  question: string
  answer: string
}

export const HOME_FAQS: readonly FaqItem[] = [
  {
    id: 'faq-seller-review',
    question: 'How are sellers reviewed before listing?',
    answer:
      'Every seller applies with their business details and a verification document. An admin reviews the application, and only approved sellers can publish listings. New listings are also approved before they appear publicly.',
  },
  {
    id: 'faq-conditions',
    question: 'What do the condition labels mean?',
    answer:
      'Listings are marked New, Like New, Used or Refurbished. Check the photos and the description, and use the contact page if you need more details before you buy.',
  },
  {
    id: 'faq-payment',
    question: 'How does payment work?',
    answer:
      'You pay online by card through Stripe, and Bechedaw never stores your card details. After payment the order is marked paid, the seller arranges delivery, and you can review the item once it is delivered.',
  },
  {
    id: 'faq-orders',
    question: 'How do I track an order after checkout?',
    answer:
      'Sign in and open My Orders in your dashboard. You will see each order with its payment and delivery status.',
  },
  {
    id: 'faq-contact',
    question: 'How can I report a listing or ask a question?',
    answer:
      'Use the Contact page with the listing title or order reference, or email support@bechedaw.com.',
  },
]