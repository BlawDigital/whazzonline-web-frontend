import type { ReactNode } from "react";

import AppHeader from "../../../components/layout/AppHeader";
import AppFooter from "../../onboarding/components/layout/AppFooter";

export function CommerceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-white text-[#1d1d1f]">
      <AppHeader />
      {children}
      <AppFooter />
    </div>
  );
}
