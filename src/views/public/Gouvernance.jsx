"use client";
import { useTranslations } from "next-intl";
import { useDir } from "@/i18n/useDir";
import MediaThumb from "@/components/MediaThumb";
import RichText from "@/components/RichText";
import DgAvatar from "@/components/DgAvatar";
import { Landmark, Scale, Users, Building2, ChevronDown } from "lucide-react";

// Repli si la vue est montée sans données CMS (la page fournit toujours via loaders).
const IDENTITE_FALLBACK = {
  statut: "Établissement Public à caractère Industriel et Commercial (EPIC)",
  creation: "Loi n°145/AN/06/5ème L du 1er juin 2006",
  dg: {
    directeur: "Mohamed Fouad Abdo",
    tutelle: "Ministère de l'Agriculture, de l'Eau, de la Pêche et de l'Élevage (MAEM)",
  },
};

export default function Gouvernance({ identite = IDENTITE_FALLBACK, structure = [] }) {
  const t = useTranslations("Gouvernance");
  const dir = useDir();

  const idn = identite;
  const dg = identite.dg;
  // Régie → Gouvernance : directions (type « direction ») et services rattachés à la DG (type « rattache »).
  const structureL = structure.filter((s) => s.direction !== "DG" && s.type !== "rattache");
  const attached = structure.filter((s) => s.type === "rattache");

  const legal = [
    { label: t("labels.statut"), value: idn.statut },
    { label: t("labels.creation"), value: idn.creation },
    { label: t("labels.organisation"), value: idn.organisation || t("decret") },
    { label: t("labels.tutelle"), value: dg.tutelle },
  ];
  const schema = [
    { key: "ca", Icon: Users },
    { key: "dg", Icon: Building2 },
    { key: "directions", Icon: Landmark },
  ];

  return (
    <div dir={dir("Gouvernance")}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-4 backdrop-blur-sm">
            <Landmark size={14} /> {t("badge")}
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-2xl text-lg">{t("heroSubtitle")}</p>
        </div>
      </section>

      {/* Statut & cadre légal */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center gap-2 mb-6">
          <Scale size={18} className="text-onead-primary" aria-hidden="true" />
          <h2 className="text-2xl font-black text-onead-primary tracking-tight">{t("legalTitle")}</h2>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {legal.map((l, i) => (
            <div key={i} className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 shadow-sm hover-lift">
              <div className="text-xs font-bold uppercase tracking-wider text-onead-primary mb-1">{l.label}</div>
              <div className="text-sm font-semibold text-gray-800 leading-relaxed">{l.value}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Schéma de gouvernance */}
      <section className="bg-white py-12 border-t border-gray-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-onead-primary tracking-tight mb-8 text-center">{t("schemaTitle")}</h2>
          <div className="flex flex-col items-center gap-3">
            {schema.map((s, i) => (
              <div key={s.key} className="w-full max-w-xl flex flex-col items-center">
                <div className="w-full bg-gradient-to-br from-onead-primary/5 to-onead-secondary/5 border border-onead-primary/20 rounded-2xl p-5 text-center hover-lift">
                  <div className="card-pop w-11 h-11 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary mx-auto mb-3">
                    <s.Icon size={20} />
                  </div>
                  <h3 className="font-black text-onead-primary">{t(`schema.${s.key}.title`)}</h3>
                  <p className="text-sm text-gray-500 mt-1">{t(`schema.${s.key}.desc`)}</p>
                </div>
                {i < schema.length - 1 && <ChevronDown size={22} className="text-gray-300 my-1" aria-hidden="true" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Organigramme des directions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-black text-onead-primary tracking-tight mb-2">{t("orgTitle")}</h2>
        <p className="text-gray-500 mb-8">{t("orgSubtitle")}</p>

        {/* DG en tête */}
        <div className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-6 shadow-sm hover-lift mb-6 flex items-center gap-4">
          <DgAvatar nom={dg.directeur} photo={dg.photo} size="w-14 h-14" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-onead-primary">{t("dgTitle")}</div>
            <div className="text-lg font-black text-onead-primary">{dg.directeur}</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {structureL.map((s) => (
            <div key={s.direction} className="bg-gray-50 border border-onead-secondary/40 rounded-2xl p-5 hover-lift">
              <div className="flex items-center gap-3 mb-2">
                <span className="px-2.5 py-1 rounded-lg bg-onead-primary text-white text-xs font-black" dir="ltr">{s.direction}</span>
                <h3 className="font-bold text-onead-primary text-sm">{s.nom}</h3>
              </div>
              <RichText html={s.role} className="text-sm text-gray-500" />
              {(s.responsable || s.photo) && (
                <div className="mt-3 flex items-center gap-2.5 border-t border-gray-200 pt-3">
                  <MediaThumb src={s.photo} float={false} size="h-10 w-10" />
                  {s.responsable ? <span className="text-xs font-semibold text-onead-primary">{s.responsable}</span> : null}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Services rattachés (avec un rôle renseigné en régie) */}
        {attached.some((a) => a.role) && (
          <>
            <h3 className="text-base font-black text-onead-primary mt-10 mb-4">{t("attachedTitle")}</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {attached.filter((a) => a.role).map((a) => (
                <div key={a.direction || a.nom} className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 shadow-sm hover-lift flex items-start gap-4">
                  <div className="card-pop w-10 h-10 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary shrink-0">
                    <Building2 size={18} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-onead-primary text-sm">{a.nom}</h4>
                    <RichText html={a.role} className="text-sm text-gray-500 mt-0.5" />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Organigramme complet (directions et services) */}
        <h3 className="text-2xl font-black text-onead-primary tracking-tight mt-16 mb-1">{t("chart.title")}</h3>
        <p className="text-gray-500 mb-8">{t("chart.subtitle")}</p>
        <div className="rounded-3xl border border-onead-secondary/40 bg-gradient-to-b from-onead-primary/[0.03] to-white p-5 sm:p-8 shadow-sm">
          {/* Sommet : Conseil d'Administration → Direction Générale */}
          <div className="flex flex-col items-center">
            <div className="w-full max-w-sm rounded-2xl border border-onead-primary/25 bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] px-6 py-4 text-center shadow-sm">
              <div className="text-sm font-black text-onead-primary">{t("chart.ca")}</div>
              <div className="mt-0.5 text-xs text-gray-500">{t("chart.caSub")}</div>
            </div>
            <div className="h-6 w-px bg-onead-primary/25" aria-hidden="true" />
            <div className="w-full max-w-sm rounded-2xl bg-onead-primary px-6 py-4 text-center text-white shadow-md">
              <div className="text-sm font-black">{t("chart.dg")}</div>
              <div className="mt-0.5 text-xs text-white/75">{dg.directeur}</div>
            </div>
          </div>

          {/* Services transverses rattachés à la DG */}
          {attached.length > 0 && (
            <div className="mt-8 flex flex-col items-center">
              <span className="mb-3 text-[11px] font-bold uppercase tracking-wider text-gray-400">{t("chart.transverseLabel")}</span>
              <div className="flex flex-wrap justify-center gap-2">
                {attached.map((a) => (
                  <span key={a.direction || a.nom} className="rounded-full border border-onead-primary/20 bg-onead-primary/5 px-3.5 py-1.5 text-xs font-semibold text-onead-primary">
                    {a.nom}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mx-auto my-8 h-6 w-px bg-onead-primary/25" aria-hidden="true" />

          {/* Directions et leurs services */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {structureL.map((d) => (
              <div key={d.direction || d.nom} className="rounded-2xl border border-onead-secondary/40 bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] p-5 shadow-sm hover-lift">
                <div className={`flex items-center gap-2.5 ${d.services.length ? "mb-3" : ""}`}>
                  {d.direction ? <span className="rounded-lg bg-onead-primary px-2 py-1 text-[11px] font-black text-white" dir="ltr">{d.direction}</span> : null}
                  <h4 className="text-sm font-bold leading-tight text-onead-primary">{d.nom}</h4>
                </div>
                {d.services.length > 0 && (
                  <ul className="space-y-2 border-s-2 border-onead-primary/15 ps-3.5">
                    {d.services.map((s, i) => (
                      <li key={i} className="flex items-center gap-2 text-xs text-gray-600">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-onead-primary/50" aria-hidden="true" />
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
