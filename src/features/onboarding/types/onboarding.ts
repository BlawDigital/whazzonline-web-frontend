export type OnboardingRole = "buyer" | "seller" | "business";

export type IntroStepId = "commerce" | "protected" | "chat-commerce";

export type IntroStep = {
  id: IntroStepId;
  title: string;
  description: string;
  highlightedWord?: string;
};

export type RoleOption = {
  id: OnboardingRole;
  title: string;
  description: string;
  icon: "bag" | "tag" | "store";
  accentClass: string;
};
