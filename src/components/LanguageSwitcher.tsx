"use client";
import { useLocale } from "next-intl";
import { Globe } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { locales, localeLabels, type Locale } from "@/i18n/config";

/** Sélecteur de langue : liens vers la même page dans chaque locale, sans cookie ni rechargement (rendu statique possible). */
export default function LanguageSwitcher() {
  const current = useLocale();
  const pathname = usePathname(); // chemin courant sans préfixe de locale

  return (
    <div className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-0.5" role="group" aria-label="Choix de la langue">
      <Globe size={15} className="text-gray-400 mx-1.5" aria-hidden="true" />
      {locales.map((l) => (
        <Link
          key={l}
          href={pathname}
          locale={l as Locale}
          aria-current={current === l ? "true" : undefined}
          aria-label={localeLabels[l as Locale]}
          className={`inline-flex min-h-10 min-w-10 items-center justify-center px-3 py-2 rounded-md text-xs font-bold uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary ${
            current === l ? "bg-onead-primary text-white" : "text-gray-500 hover:text-onead-primary hover:bg-gray-50"
          }`}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}
