export type TermsSection = {
  id: string
  title: string
  paragraphs: readonly string[]
  bullets?: readonly string[]
}

export const TERMS_LAST_UPDATED = "23 December 2026"

export const TERMS_SECTIONS: readonly TermsSection[] = [
  {
    id: "account-registration",
    title: "Account registration",
    paragraphs: [
      "Bechedaw.com accounts are for buyers and sellers. You can register with an email and password or, when configured, a supported social sign-in provider. You must provide accurate information and keep your sign-in details secure.",
      "Seller signup creates a seller account with a pending application. Existing buyers can apply through the Become a Seller page. An application requires a business name, description, address, phone number and a verification document such as an NID; the NID number field is optional. An administrator reviews every application before seller tools are unlocked.",
      "Only one account per email address is supported. You are responsible for activity carried out through your account.",
    ],
  },
  {
    id: "buyer-and-seller-responsibilities",
    title: "Buyer and seller responsibilities",
    paragraphs: [
      "Buyers must provide accurate delivery details at checkout and use the order workflow honestly. Confirm delivery only after you have received the item.",
      "Approved sellers must keep their business details accurate, list only items they are authorised to sell, and manage paid orders through the seller dashboard. Pending, rejected, suspended and banned seller accounts cannot publish listings or use seller tools.",
      "Everyone must use Bechedaw.com lawfully and respectfully. You are responsible for the listings, reviews, files and messages you submit.",
    ],
  },
  {
    id: "listing-moderation",
    title: "Listing moderation",
    paragraphs: [
      "Only approved, active sellers can create or edit listings. Every new listing starts as pending and is reviewed by an administrator before it appears in public search, categories or listing pages.",
      "Editing an approved or rejected listing returns it to pending review, and featured status may be cleared when a listing is re-reviewed.",
      "Administrators may approve, reject or remove listings that break these terms, contain inaccurate information or are otherwise unsuitable. Listings connected to an order cannot be deleted.",
    ],
  },
  {
    id: "product-condition-and-accuracy",
    title: "Product condition and accuracy",
    paragraphs: [
      "Each listing must accurately describe the item, including a clear title, description, category, price, location, condition and images. Available condition labels are new, like-new, used and refurbished.",
    ],
    bullets: [
      "Use accurate photos and describe any defects, wear or missing parts.",
      "Do not list counterfeit, stolen, prohibited or unsafe items, or items you do not have the right to sell.",
      "Keep price, condition and availability up to date. Paid orders use the listing information stored on the server at checkout.",
    ],
  },
  {
    id: "payments-and-refunds",
    title: "Payments and refunds",
    paragraphs: [
      "Payments are processed online by card through Stripe. Bechedaw.com does not store your card details. The amount charged comes from the listing price stored on the server and is confirmed by the backend after Stripe processes the payment.",
      "If two buyers pay for the same item, the first successful payment is kept and the other payment is refunded automatically. Refunded orders are marked as refunded and cannot be purchased again.",
      "Other refunds are reviewed and processed by administrators through Stripe. To request a refund, contact support through the Contact page with your order ID and details. We do not promise a fixed refund timeline.",
    ],
  },
  {
    id: "orders-and-delivery",
    title: "Orders and delivery",
    paragraphs: [
      "After successful payment, an order becomes paid and waits for the seller. The seller confirms the paid order, then marks it as shipped. The buyer can confirm delivery once the order is shipped and paid. An administrator may also mark a paid pending, confirmed or shipped order as delivered.",
      "Delivery is arranged between the buyer and the seller using the delivery details provided at checkout. Buyers must give accurate contact and address information, and sellers must hand over the item as described in the listing.",
      "Only a buyer with a delivered order can leave a review. Do not confirm delivery before receiving the item, and contact support if an order does not match its listing or cannot be completed.",
    ],
  },
  {
    id: "reviews-and-prohibited-behaviour",
    title: "Reviews and prohibited behaviour",
    paragraphs: [
      "Reviews are linked to real delivered orders. A buyer may leave one review per order, with a rating from 1 to 5 and a comment of 3 to 1000 characters, and may edit or delete their own review. Reviews must be honest and relevant to the item and handover.",
      "Administrators may delete reviews that break these rules. Administrators do not edit buyer ratings or comments.",
    ],
    bullets: [
      "Do not post abusive, hateful, defamatory, misleading or spam reviews or comments.",
      "Do not attempt to access another user's account, orders, reviews, applications or seller tools, or bypass role, ownership or payment checks.",
      "Do not impersonate others, upload documents that are not yours, or misuse the contact form or other platform features.",
      "Do not interfere with the security, availability or normal operation of the platform.",
    ],
  },
  {
    id: "account-suspension-and-enforcement",
    title: "Account suspension and enforcement",
    paragraphs: [
      "Administrators may reject seller applications, suspend or ban seller accounts, and ban or unban user accounts when these terms are broken or the platform must be protected.",
      "Suspended sellers cannot access seller tools, and their public listings are hidden. Banned accounts cannot use authenticated marketplace features.",
      "A rejected seller application may be resubmitted from the Become a Seller page after updating the details and document. Suspended or banned accounts should contact support if they believe a restriction was applied in error.",
    ],
  },
  {
    id: "privacy-and-security",
    title: "Privacy and security",
    paragraphs: [
      "Account, order, listing and review data is used to operate the marketplace and is accessible according to your role and ownership. Authenticated requests are verified on the server, and protected dashboard pages and APIs require the appropriate role.",
      "Verification documents submitted with a seller application are stored privately and are visible only to administrators for review through short-lived signed links. Payment card details are handled by Stripe and are not stored by Bechedaw.com.",
      "Never share your password or authentication tokens. Contact support immediately if you believe your account has been compromised or you notice suspicious activity.",
    ],
  },
  {
    id: "contact-us",
    title: "Contact us",
    paragraphs: [
      "For questions about these terms, listings, seller verification, orders or refunds, use the Contact page. Include the relevant listing title or order ID so support can review your request efficiently.",
      "This page describes the rules currently in effect for Bechedaw.com. It is updated when platform features or rules change, and the latest version is always available at /terms.",
    ],
  },
] as const
