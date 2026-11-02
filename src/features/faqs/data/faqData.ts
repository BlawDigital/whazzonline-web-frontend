import type { ActiveCategory, FaqItem } from "../types/faqTypes";

export const FAQ_CATEGORIES: ReadonlyArray<ActiveCategory> = [
  "All",
  "Orders",
  "Delivery",
  "Payments",
  "Returns",
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "track-order",
    category: "Orders",
    question: "How do I track my order?",
    answer:
      "Once your order ships, we send a tracking link by SMS and email. You can also open My Orders in your account and select the order to see where it is right now.",
  },
  {
    id: "change-order",
    category: "Orders",
    question: "Can I change or cancel an order after placing it?",
    answer:
      "Yes, as long as it hasn't been handed to our delivery partner. Go to My Orders, select the order and choose Edit or Cancel. If the option is missing, contact support and we'll try to stop it.",
  },
  {
    id: "delivery-time",
    category: "Delivery",
    question: "How long does delivery take?",
    answer:
      "Orders within Lagos usually arrive in 1 to 2 working days. Other states take 3 to 5 working days. You'll see an estimated date at checkout before you pay.",
  },
  {
    id: "delivery-fee",
    category: "Delivery",
    question: "How much does delivery cost?",
    answer:
      "Delivery fees depend on your location and the size of your order. The exact fee appears at checkout once you enter your address. Orders above ₦50,000 qualify for free delivery within Lagos.",
  },
  {
    id: "payment-methods",
    category: "Payments",
    question: "Which payment methods do you accept?",
    answer:
      "You can pay with a debit card, bank transfer, USSD or pay on delivery in selected areas. All online payments are encrypted and processed by our payment partners.",
  },
  {
    id: "payment-failed",
    category: "Payments",
    question: "My payment failed but I was debited. What now?",
    answer:
      "Don't pay again. Failed transactions are usually reversed automatically within 24 hours. If your money hasn't returned after that, send us your transaction reference and we'll resolve it.",
  },
  {
    id: "return-policy",
    category: "Returns",
    question: "What is your return policy?",
    answer:
      "You can return most items within 7 days of delivery if they are unused and in their original packaging. Start a return from My Orders and we'll arrange a pickup.",
  },
  {
    id: "refund-time",
    category: "Returns",
    question: "When will I receive my refund?",
    answer:
      "Refunds are issued within 3 to 5 working days after we receive and inspect the item. The money goes back to your original payment method or to your Whazzonline wallet.",
  },
];
