import type { IntroStep, RoleOption } from "../types/onboarding";

export const INTRO_STEPS: IntroStep[] = [
  {
    id: "commerce",
    title: "One app. Every side of commerce.",
    description: "Whether you are buying, selling, or running a business",
  },
  {
    id: "protected",
    title: "Every seller, verified. Every purchase, protected.",
    description: "Whazzonline connects buyers and sellers across Africa",
  },
  {
    id: "chat-commerce",
    highlightedWord: "Shop",
    title: "from the chats you already use.",
    description: "Buying directly into your favourite messaging apps",
  },
];

export const ROLE_OPTIONS: RoleOption[] = [
  {
    id: "buyer",
    title: "I want to buy",
    description:
      "Shop from verified vendors across Africa with full buyer protection and loyalty rewards.",
    icon: "bag",
    accentClass: "bg-brand-soft text-brand",
  },
  {
    id: "seller",
    title: "I want to sell",
    description:
      "Set up your store and start selling through chat and the Whazzonline marketplace.",
    icon: "tag",
    accentClass: "bg-blue-50 text-blue-500 ",
  },
  {
    id: "business",
    title: "I have a business",
    description:
      "Run a full-featured branded store with advanced tools, wholesale access, and priority support.",
    icon: "store",
    accentClass: "bg-amber-50 text-amber-500",
  },
];
