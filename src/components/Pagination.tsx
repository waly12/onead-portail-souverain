"use client";
import { useTranslations } from "next-intl";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

/** Liste des numéros à afficher, avec ellipses si beaucoup de pages. */
function pageList(page: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const out: (number | "ellipsis")[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(total - 1, page + 1);
  if (start > 2) out.push("ellipsis");
  for (let i = start; i <= end; i++) out.push(i);
  if (end < total - 1) out.push("ellipsis");
  out.push(total);
  return out;
}

/** Pagination accessible (nav aria-label, aria-current) ; masquée s'il n'y a qu'une page. */
export default function Pagination({ page, totalPages, onPageChange, className = "" }: PaginationProps) {
  const t = useTranslations("Pagination");
  if (totalPages <= 1) return null;

  const go = (p: number) => {
    if (p >= 1 && p <= totalPages && p !== page) onPageChange(p);
  };

  const arrowCls =
    "inline-flex items-center gap-1 px-3.5 py-2 rounded-lg text-sm font-semibold text-onead-primary bg-white border border-onead-secondary/40 hover:text-onead-secondary hover:border-onead-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary focus-visible:ring-offset-1";

  return (
    <nav aria-label={t("label")} className={`flex flex-wrap items-center justify-center gap-1.5 ${className}`}>
      <button type="button" onClick={() => go(page - 1)} disabled={page <= 1} className={arrowCls} aria-label={t("prevAria")}>
        <span aria-hidden="true">‹</span> {t("prev")}
      </button>

      {pageList(page, totalPages).map((p, i) =>
        p === "ellipsis" ? (
          <span key={`e${i}`} className="px-2 text-gray-400 select-none" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => go(p)}
            aria-current={p === page ? "page" : undefined}
            aria-label={t("pageAria", { page: p })}
            className={`min-w-[2.5rem] px-3 py-2 rounded-lg text-sm font-semibold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary focus-visible:ring-offset-1 ${
              p === page
                ? "bg-onead-primary text-white border-onead-primary shadow-sm"
                : "bg-white text-onead-primary border-onead-secondary/40 hover:text-onead-secondary hover:border-onead-secondary"
            }`}
          >
            {p}
          </button>
        ),
      )}

      <button type="button" onClick={() => go(page + 1)} disabled={page >= totalPages} className={arrowCls} aria-label={t("nextAria")}>
        {t("next")} <span aria-hidden="true">›</span>
      </button>
    </nav>
  );
}
