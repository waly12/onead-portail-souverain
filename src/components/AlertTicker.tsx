"use client";
import { useEffect, useState } from "react";
import { Link } from "@/lib/router-compat";
import { useTranslations, useLocale } from "next-intl";
import { localizeLieu, type Locale } from "@/data/stats.ar";

type Severity = "info" | "perturbation" | "coupure" | "urgence";
type TickerItem = { id: number | string; titre: string; zone?: string; severity: Severity };

// Gravité → classe de couleur du chip (texte) + clé de libellé i18n.
const SEV: Record<Severity, { cls: string; key: string }> = {
  info: { cls: "onead-ticker__chip--info", key: "info" },
  perturbation: { cls: "onead-ticker__chip--perturbation", key: "perturbation" },
  coupure: { cls: "onead-ticker__chip--coupure", key: "coupure" },
  urgence: { cls: "onead-ticker__chip--urgence", key: "alerte" },
};

// Bandeau d'alertes défilant (sous le header). Se masque s'il n'y a aucune alerte active.
// Défilement CSS (pause au survol/focus, RTL inversé, respect de prefers-reduced-motion).
// Accessibilité : role="region" + aria-label ; le jeu dupliqué (boucle) est aria-hidden / non focusable.
export default function AlertTicker() {
  const t = useTranslations("AlertTicker");
  const locale = useLocale() as Locale;
  const [items, setItems] = useState<TickerItem[]>([]);

  // Titres déjà localisés par l'API ; seule la zone est traduite ici.
  const localized: TickerItem[] =
    locale === "fr" ? items : items.map((a) => ({ ...a, zone: a.zone ? localizeLieu(a.zone, locale) : a.zone }));

  useEffect(() => {
    let alive = true;
    fetch(`/api/site-alertes?locale=${locale}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (alive && j && Array.isArray(j.items)) setItems(j.items);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [locale]);

  if (items.length === 0) return null;

  const renderSet = (dup: boolean) =>
    localized.map((a, i) => (
      <Link
        key={`${dup ? "d" : "o"}-${a.id}-${i}`}
        to={`/actualites/${a.id}`}
        className="onead-ticker__item"
        tabIndex={dup ? -1 : 0}
        aria-hidden={dup || undefined}
      >
        <span className={`onead-ticker__chip ${SEV[a.severity].cls}`}>
          {t(SEV[a.severity].key)}
        </span>
        <span>
          {a.titre}
          {a.zone ? ` — ${a.zone}` : ""}
        </span>
        <span className="onead-ticker__dot" aria-hidden="true">•</span>
      </Link>
    ));

  return (
    <section className="onead-ticker" role="region" aria-label={t("regionLabel")}>
      <div className="onead-ticker__inner">
        <div className="onead-ticker__viewport">
          <div className="onead-ticker__track">
            {renderSet(false)}
            {renderSet(true)}
          </div>
        </div>
      </div>
    </section>
  );
}
