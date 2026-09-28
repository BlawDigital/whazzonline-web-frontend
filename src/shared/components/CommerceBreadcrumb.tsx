import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

type BreadcrumbItem = {
  label: string;
  to?: string;
};

export function CommerceBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex min-w-0 items-center gap-1.5 overflow-hidden text-[16px] font-normal uppercase tracking-[0.04em] text-gray-400 sm:text-xs"
    >
      {items.map((item, index) => (
        <span
          className="flex min-w-0 items-center gap-1.5"
          key={`${item.label}-${index}`}
        >
          {index > 0 ? (
            <ChevronRight aria-hidden="true" className="h-3 w-3 shrink-0" />
          ) : null}
          {item.to ? (
            <Link
              className="shrink-0 text-[#27AE60] transition hover:text-[#168d49]"
              to={item.to}
            >
              {item.label}
            </Link>
          ) : (
            <span className="truncate text-[#666666]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
