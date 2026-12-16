export type SellerHighlight = {
  id: string;
  name: string;
  initials: string;
  city: string;
  specialty: string;
  rating: string;
  reviewCount: number;
  activeListings: number;
  accentClass: string;
};

export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

/**
 * Dummy data for home page community & FAQ sections.
 * Replace seller highlights with real backend Seller API data later.
 */
export const SELLER_HIGHLIGHTS: readonly SellerHighlight[] = [
  {
    id: "seller-tanvir",
    name: "Tanvir Hasan",
    initials: "TH",
    city: "Chattogram",
    specialty: "Phones & Laptops",
    rating: "4.9",
    reviewCount: 18,
    activeListings: 6,
    accentClass: "bg-primary-100 text-primary-800",
  },
  {
    id: "seller-nadia",
    name: "Nadia Rahman",
    initials: "NR",
    city: "Dhaka",
    specialty: "Home & Study Gear",
    rating: "4.8",
    reviewCount: 14,
    activeListings: 9,
    accentClass: "bg-secondary-100 text-secondary-700",
  },
  {
    id: "seller-farhan",
    name: "Farhan Karim",
    initials: "FK",
    city: "Dhaka",
    specialty: "Solid Wood Furniture",
    rating: "5.0",
    reviewCount: 11,
    activeListings: 4,
    accentClass: "bg-ink-100 text-ink-800",
  },
];

export const HOME_FAQS: readonly FaqItem[] = [
  {
    id: "faq-seller-review",
    question: "How are sellers reviewed before listing?",
    answer:
      "Accounts requesting seller access go through a verification check before their listings appear publicly, helping reduce spam and incomplete listings.",
  },
  {
    id: "faq-conditions",
    question: "What do the condition labels mean?",
    answer:
      "Listings use clear grades such as Like new, Good, and Gently used so buyers know what to expect from photos and item descriptions before placing an order.",
  },
  {
    id: "faq-orders",
    question: "How do I track an order after checkout?",
    answer:
      "Once signed in, your account dashboard shows your active and past orders along with server-verified payment and handover status updates.",
  },
  {
    id: "faq-contact",
    question: "How can I report a listing or ask a question?",
    answer:
      "Use the Contact page to send an inquiry with the listing title or order reference, or email support@bechedaw.com directly.",
  },
];
