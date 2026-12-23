export type FaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const ABOUT_FAQS: readonly FaqItem[] = [
  {
    id: "who-can-sell",
    question: "Who can sell on Bechedaw?",
    answer:
      "Anyone can apply. Register, choose a Seller account and submit your phone, business details, a NID or verification document and accept the terms. An admin reviews every application, and only approved sellers can create listings.",
  },
  {
    id: "listing-review",
    question: "Are new listings published immediately?",
    answer:
      "No. New listings stay pending until an admin approves them. Only approved listings appear in categories and search results.",
  },
  {
    id: "payment",
    question: "How do I pay for an item?",
    answer:
      "Press Buy now, enter your delivery details and pay online by card through Stripe. Bechedaw does not store your card details.",
  },
  {
    id: "double-payment",
    question: "What happens if two buyers pay for the same item?",
    answer:
      "The first successful payment is kept. The other payment is refunded automatically, so an item is never sold twice.",
  },
  {
    id: "reviews",
    question: "When can I leave a review?",
    answer:
      "Once the seller has shipped your paid order, confirm delivery from My Orders and then write a review. Reviews are linked to real orders.",
  },
];

export const CONTACT_FAQS: readonly FaqItem[] = [
  {
    id: "track-order",
    question: "How do I track my order?",
    answer:
      "Sign in and open Dashboard → My Orders. You can confirm delivery after the seller marks a paid order as shipped, and then leave a review once the order is delivered.",
  },
  {
    id: "refunds",
    question: "How do refunds work?",
    answer:
      "Refunds are processed by our admins through Stripe. Send us the order details using the form and we will review your request. We do not promise a fixed refund timeline.",
  },
  {
    id: "become-seller",
    question: "How do I become a seller?",
    answer:
      "Register and choose a Seller account, or use Become a Seller in your dashboard menu. You can follow the review status from your dashboard.",
  },
  {
    id: "report-listing",
    question: "How do I report a listing?",
    answer:
      "Choose “Listing report or issue” in the form and include the listing title. We will review it and take action if it breaks our rules.",
  },
];