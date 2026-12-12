"use client";
import { useState } from "react";
import { MapPin, Calendar, Banknote, Building2, CheckCircle, Clock, Zap, Droplet, Waves } from "lucide-react";
import Pagination from "@/components/Pagination";
import MediaThumb from "@/components/MediaThumb";
import { useTranslations } from "next-intl";
import { useDir } from "@/i18n/useDir";
import RichText from "@/components/RichText";

const PER_PAGE = 6;

// Repli si la vue est montée sans données CMS (la page fournit toujours les chiffres via loader).
const CHIFFRES_FALLBACK = { stationsPompage: 11, reservoirsStockage: 32 };

const statutColors = {
  "En cours": "bg-blue-100 text-blue-700",
  "Inaugurée": "bg-emerald-100 text-emerald-700",
  "Opérationnelle": "bg-emerald-100 text-emerald-700",
  "Planifié": "bg-amber-100 text-amber-700",
};

const statutIcons = {
  "En cours": Clock,
  "Inaugurée": CheckCircle,
  "Opérationnelle": CheckCircle,
  "Planifié": Calendar,
};

export default function Projects({ projets = [], chiffres = CHIFFRES_FALLBACK }) {
  const t = useTranslations("ProjectsPage");
  const dir = useDir();
  const [page, setPage] = useState(1);
  // Données déjà localisées par le loader (CMS d'abord, repli statique). statut = clé FR (couleurs/icônes).
  const projetsL = projets;
  const totalPages = Math.ceil(projetsL.length / PER_PAGE);
  const shown = projetsL.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const infra = [
    { icon: Zap, label: t("infra.stations"), value: String(chiffres.stationsPompage) },
    { icon: Building2, label: t("infra.reservoirs"), value: String(chiffres.reservoirsStockage) },
  ];

  return (
    <div dir={dir("ProjectsPage")}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-xl text-lg">{t("heroSubtitle")}</p>
        </div>
      </section>

      {/* Infrastructure résumé */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 gap-4">
          {infra.map((s, i) => (
            <div key={i} className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 text-center hover-lift shadow-sm">
              <div className="card-pop w-10 h-10 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary mx-auto mb-3">
                <s.icon size={20} />
              </div>
              <div className="text-xl font-black text-onead-primary">{s.value}</div>
              <div className="text-xs text-gray-500 font-medium mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Projets */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <h2 className="text-2xl font-black text-onead-primary mb-8">{t("listTitle")}</h2>
        <div className="space-y-6">
          {shown.map(p => {
            const StatusIcon = statutIcons[p.statut] || Clock;
            const isPhare = p.phare;
            return (
              <div key={p.id} className={`border rounded-2xl p-6 hover-lift shadow-sm transition-all ${isPhare ? 'bg-gradient-to-br from-blue-50/50 to-cyan-50/50 border-onead-primary/30 ring-1 ring-onead-primary/10' : 'bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border-gray-200'}`}>
                <div className="flex flex-col md:flex-row md:items-start gap-5">
                  {/* Statut */}
                  <div className="shrink-0 flex md:flex-col items-center gap-2 md:text-center md:w-24">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isPhare ? 'bg-onead-primary text-white shadow-md shadow-onead-primary/20' : 'bg-onead-secondary/10 text-onead-secondary'}`}>
                      <StatusIcon size={22} />
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${statutColors[p.statut] || 'bg-gray-100 text-gray-600'}`}>
                      {p.statutLabel}
                    </span>
                  </div>

                  <div className="flex-1 flow-root">
                    <MediaThumb src={p.image} />
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <h3 className="text-lg font-black text-onead-primary">{p.titre}</h3>
                      {isPhare && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-onead-primary text-white text-[10px] font-bold uppercase tracking-wider">
                          {t("projetPhare")}
                        </span>
                      )}
                    </div>
                    <RichText html={p.description} className="text-sm text-gray-600 leading-relaxed mb-4" />
                    <div className="flex flex-wrap gap-3 text-xs">
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/60 border border-gray-200 text-gray-600 font-medium">
                        <Calendar size={12} /> {p.date}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/60 border border-gray-200 text-gray-600 font-medium">
                        <Banknote size={12} /> {p.financement}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/60 border border-gray-200 text-gray-600 font-medium">
                        <MapPin size={12} /> {p.zone}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} className="mt-10" />
      </section>
    </div>
  );
}
