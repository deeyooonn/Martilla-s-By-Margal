import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader({ action, navigation }: { action: ReactNode; navigation?: ReactNode }) {
  return (
    <header className="stitch-header sticky top-0 z-30 lg:col-span-2 print:hidden">
      <div className="flex items-center justify-between gap-2 py-1 pl-3 pr-4 sm:pr-8">
        <BrandLogo size="sm" />
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {action}
        </div>
      </div>
      {navigation}
    </header>
  );
}
