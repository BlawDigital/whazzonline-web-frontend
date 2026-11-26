import type { ActiveCategory, FaqItem } from "../types/faqTypes";

export const FAQ_CATEGORIES: ReadonlyArray<ActiveCategory> = [
  "All",
  "Orders",
  "Delivery",
  "Payments",
  "Returns",
  "Marketplace",
  "Vendors",
  "Accounts",
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "find-products",
    category: "Marketplace",
    question: "How do I find vendors and products?",
    answer:
      "Open Buy on Whazzonline to browse vendors, use the marketplace search, or explore products by category. Select a vendor to view its store and listings.",
  },
  {
    id: "track-order",
    category: "Orders",
    question: "How do I track my order?",
    answer:
      "Open My Orders in your account to view your purchase. Tracking details may be provided by SMS, email or in-app after dispatch; the tracking information available depends on the order.",
  },
  {
    id: "change-order",
    category: "Orders",
    question: "Can I change or cancel an order after placing it?",
    answer:
      "Cancellation depends on the order status and item type. Free in-app cancellation before the Vendor confirms dispatch; custom-made or personalised items can be cancelled free only before production starts. Read the full policy for other cases.",
  },
  {
    id: "delivery-time",
    category: "Delivery",
    question: "How long does delivery take?",
    answer:
      "Delivery coverage and estimated timing depend on the destination and fulfilment option. Check the estimate shown for your order at checkout before paying.",
  },
  {
    id: "delivery-fee",
    category: "Delivery",
    question: "How much does delivery cost?",
    answer:
      "The fee depends on factors such as weight, size, distance and speed. The full delivery fee is shown at checkout before you pay.",
  },
  {
    id: "payment-methods",
    category: "Payments",
    question: "Which payment methods do you accept?",
    answer:
      "Checkout currently offers card, bank transfer and Whazzonline Wallet. Wallet payment requires a signed-in account; the options displayed during checkout are the ones available for that order. Buy now, pay later is not currently available.",
  },
  {
    id: "payment-failed",
    category: "Payments",
    question: "What should I do if payment is not confirmed?",
    answer:
      "Check the order status before trying again. If your account was charged but the order or payment is still not confirmed, contact support and include the transaction reference. We do not publish a fixed reversal time; your bank or payment provider may affect when a credit appears.",
  },
  {
    id: "return-policy",
    category: "Returns",
    question: "What is your return policy?",
    answer:
      "Return eligibility depends on the reason and the listing. We generally allow 7 days from delivery for wrong, damaged, defective, counterfeit or not-as-described goods, and for change-of-mind returns when the listing says the item is returnable. Some items are excluded. See Shipping & Returns for the complete rules.",
  },
  {
    id: "refund-time",
    category: "Returns",
    question: "When will I receive my refund?",
    answer:
      "An approved return refund is issued within 5 business days after inspection, or immediately after a valid cancellation. A bank or card provider may take a further 3–10 business days to show the credit. Refunds normally go to the original payment method, subject to the policy.",
  },
  {
    id: "how-to-return",
    category: "Returns",
    question: "How do I request a return?",
    answer:
      "Open My Orders, select the item and request a return within the applicable policy window. Provide the reason and any requested photos or video. The full process and eligibility rules are on the Shipping & Returns page.",
  },
  {
    id: "start-selling",
    category: "Vendors",
    question: "How do I start selling on Whazzonline?",
    answer:
      "Create or sign in to an account, then complete the vendor store setup. The information and verification documents required depend on your seller type and product category; review the Vendor Terms before you begin.",
  },
  {
    id: "vendor-requirements",
    category: "Vendors",
    question: "What information do vendors need to provide?",
    answer:
      "The Vendor Terms describe the applicable business or individual identity, bank-account and product-licensing information. Requirements vary by seller and category, so refer to the Vendor Terms for the complete list.",
  },
  {
    id: "create-account",
    category: "Accounts",
    question: "How do I create a Whazzonline account?",
    answer:
      "Choose the account or registration option in the site navigation and follow the sign-up steps. Some features, including wallet checkout and order management, require you to sign in.",
  },
];
