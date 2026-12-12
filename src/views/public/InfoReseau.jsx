"use client";
import { useLocale, useTranslations } from "next-intl";
import { useDir } from "@/i18n/useDir";
import { actualiteTypeColors } from "../../data/stats";
import { localizeLieu } from "../../data/stats.ar";
import { AlertCircle, Clock, CheckCircle, MapPin, Calendar, Radio, Info } from "lucide-react";
import { excerpt } from "@/components/RichText";

// Statut d'une zone dérivé des coupures et maintenances publiées (clé stable = nom FR).
function zoneStatut(nomFr, interventions) {
  const actus = interventions.filter((a) => a.zone === nomFr);
  if (actus.some((a) => a.type === "coupure")) return "coupure";
  if (actus.some((a) => a.type === "maintenance")) return "travaux";
  return "normal";
}

const STATUT_UI = {
  normal: { dot: "bg-emerald-500", pill: "bg-emerald-100 text-emerald-700", Icon: CheckCircle, iconCls: "text-emerald-600" },
  travaux: { dot: "bg-amber-500", pill: "bg-amber-100 text-amber-700", Icon: Clock, iconCls: "text-amber-600" },
  coupure: { dot: "bg-red-500", pill: "bg-red-100 text-red-700", Icon: AlertCircle, iconCls: "text-red-600" },
};

// Zones et agences : régie → Zones & agences (cf. getZones).
export default function InfoReseau({ interventions = [], urgence = "", zones = [] }) {
  const t = useTranslations("InfoReseau");
  const locale = useLocale();
  const dir = useDir();

  const statutLabel = (s) => (s === "coupure" ? t("statuts.coupure") : s === "travaux" ? t("statuts.travaux") : t("statuts.normal"));

  return (
    <div dir={dir("InfoReseau")}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-4 backdrop-blur-sm">
            <Radio size={14} /> {t("badge")}
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-2xl text-lg">{t("heroSubtitle")}</p>
        </div>
      </section>

      {/* État du réseau par zone */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h2 className="text-2xl font-black text-onead-primary tracking-tight mb-2">{t("networkTitle")}</h2>
        <p className="text-gray-500 mb-8">{t("networkSubtitle")}</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {zones.map((z) => {
            const s = zoneStatut(z.cle, interventions);
            const ui = STATUT_UI[s];
            const { nom, agence } = z;
            return (
              <div key={z.cle} className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 shadow-sm hover-lift">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <ui.Icon size={18} className={`shrink-0 ${ui.iconCls}`} aria-hidden="true" />
                    <h3 className="font-bold text-onead-primary truncate">{nom}</h3>
                  </div>
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${ui.dot}`} aria-hidden="true" />
                </div>
                <span className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${ui.pill}`}>{statutLabel(s)}</span>
                <p className="text-xs text-gray-400 mt-3">{agence}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Coupures & interventions */}
      <section className="bg-white py-10 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-onead-primary tracking-tight mb-2">{t("interventionsTitle")}</h2>
          <p className="text-gray-500 mb-8">{t("interventionsSubtitle")}</p>

          {interventions.length === 0 ? (
            <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-5 flex items-center gap-3 text-emerald-700 text-sm font-medium">
              <CheckCircle size={18} /> {t("none")}
            </div>
          ) : (
            <div className="space-y-4">
              {interventions.map((a) => {
                const s = a.type === "coupure" ? "coupure" : "travaux";
                const ui = STATUT_UI[s];
                return (
                  <div key={a.id} className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 sm:p-6 shadow-sm hover-lift flex items-start gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${a.type === "coupure" ? "bg-red-100" : "bg-amber-100"} ${ui.iconCls}`}>
                      <ui.Icon size={20} aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1.5">
                        <h3 className="text-base font-bold text-onead-primary">{a.titre}</h3>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${actualiteTypeColors[a.type] || "bg-gray-100 text-gray-600"}`}>
                          {statutLabel(s)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 leading-relaxed">{excerpt(a.description)}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-400 mt-3 flex-wrap">
                        <span className="inline-flex items-center gap-1"><Calendar size={12} /> {t("fields.date")} : {a.date}</span>
                        <span className="inline-flex items-center gap-1"><MapPin size={12} /> {localizeLieu(a.zone, locale)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Encart urgence */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-2xl p-6">
            <div className="card-pop w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
              <Info size={20} />
            </div>
            <h3 className="text-base font-black text-blue-900 mb-2">{t("emergencyTitle")}</h3>
            <p className="text-sm text-blue-700 leading-relaxed mb-3">{t("emergencyText")}</p>
            {urgence ? <div className="text-sm font-bold text-blue-800" dir="auto">{t("emergencyCta", { telephone: urgence })}</div> : null}
          </div>
        </div>
      </section>
    </div>
  );
}
