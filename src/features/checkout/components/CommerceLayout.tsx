import type { ReactNode } from "react";

import AppHeader from "../../../components/layout/AppHeader";
import AppFooter from "../../onboarding/components/layout/AppFooter";
import "../commerceDesign.css";

export function CommerceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-white text-[#1d1d1f]">
      <AppHeader />
      {children}
      <AppFooter light />
    </div>
  );
}
