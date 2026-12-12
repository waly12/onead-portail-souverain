"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useTx } from "@/components/PageTextsProvider";
import { useDir } from "@/i18n/useDir";
import { Link } from "@/i18n/navigation";
import { FileText, ClipboardList, FileCheck2, Send, ExternalLink, Mail, ArrowRight, Globe, Inbox, ChevronDown } from "lucide-react";

const STATUT_BADGE = {
  ouvert: "bg-emerald-100 text-emerald-700",
  clos: "bg-gray-100 text-gray-500",
  attribue: "bg-blue-100 text-blue-700",
};

export default function MarchesPublics({ avis = [], contact = {} }) {
  const t = useTranslations("MarchesPublics");
  const tx = useTx();
  const dir = useDir();
  // avis = [{ objet, financement, dateLimite, statut, lien? }] (loader : CMS d'abord, repli messages)
  // contact = { email, portailUrl, avisUrl } saisi en régie (Réglages).
  const email = contact.email || "achat@onead.dj";
  const portailUrl = contact.portailUrl || "https://marchespublics.gouv.dj";
  const avisUrl = contact.avisUrl || "https://www.onead.dj/appel-doffres";
  const [openStep, setOpenStep] = useState(null);
  // Textes « Cadre » et « Comment participer » : régie → Libellés & titres (groupe marches), sinon texte par défaut.
  const step = (key, champ) =>
    String(tx(`marches.steps.${key}.${champ}`, t(`steps.${key}.${champ}`, { email }))).replaceAll("{email}", email);
  const steps = [
    { key: "retrait", Icon: ClipboardList },
    { key: "preparation", Icon: FileCheck2 },
    { key: "depot", Icon: Send },
  ];
  const externals = [
    { key: "national", href: portailUrl, Icon: Globe, label: t("external.national") },
    { key: "onead", href: avisUrl, Icon: ExternalLink, label: t("external.onead") },
    { key: "email", href: `mailto:${email}`, Icon: Mail, mail: true, label: `${t("external.email")} — ${email}` },
  ];

  return (
    <div dir={dir("MarchesPublics")}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-4 backdrop-blur-sm">
            <FileText size={14} /> {t("badge")}
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-2xl text-lg">{t("heroSubtitle")}</p>
        </div>
      </section>

      {/* Cadre + Comment participer */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <h2 className="text-2xl font-black text-onead-primary tracking-tight mb-3">{t("frameworkTitle")}</h2>
            <p className="text-gray-500 leading-relaxed">{tx("marches.framework.text", t("frameworkText"))}</p>
          </div>
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-black text-onead-primary tracking-tight mb-6">{t("howTitle")}</h2>
            <div className="space-y-4">
              {steps.map((s) => {
                const open = openStep === s.key;
                return (
                  <button
                    type="button"
                    key={s.key}
                    onClick={() => setOpenStep(open ? null : s.key)}
                    className="w-full text-start bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 shadow-sm hover-lift flex items-start gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary"
                  >
                    <div className="card-pop w-10 h-10 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary shrink-0">
                      <s.Icon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-bold text-onead-primary text-sm">{step(s.key, "title")}</h3>
                        <ChevronDown size={16} className={`shrink-0 text-onead-secondary transition-transform ${open ? "rotate-180" : ""}`} />
                      </div>
                      <p className="text-sm text-gray-500 mt-0.5 leading-relaxed">{step(s.key, "desc")}</p>
                      {open && (
                        <p className="text-sm text-gray-600 mt-2 leading-relaxed border-t border-onead-secondary/30 pt-2">{step(s.key, "detail")}</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Avis d'appel d'offres */}
      <section className="bg-white py-12 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-onead-primary tracking-tight mb-2">{t("listTitle")}</h2>
          <p className="text-gray-500 mb-8">{t("listSubtitle")}</p>

          {avis.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-gray-200 rounded-3xl bg-gray-50/60">
              <div className="card-pop w-14 h-14 rounded-2xl bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 text-gray-400 flex items-center justify-center mx-auto mb-4">
                <Inbox size={26} />
              </div>
              <h3 className="text-base font-bold text-onead-primary">{t("empty.title")}</h3>
              <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">{t("empty.hint")}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {avis.map((a, i) => {
                const st = ["ouvert", "clos", "attribue"].includes(a.statut) ? a.statut : "clos";
                const ouvert = st === "ouvert";
                return (
                  <div key={i} className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 sm:p-6 shadow-sm hover-lift flex flex-col md:flex-row md:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-2">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${STATUT_BADGE[st]}`}>{t(`statuts.${st}`)}</span>
                        <span className="text-xs text-gray-400">{t("fields.funding")} : {a.financement}</span>
                      </div>
                      <h3 className="text-base font-bold text-onead-primary">{a.objet}</h3>
                      <p className="text-xs text-gray-500 mt-1" dir="ltr">{t("fields.deadline")} : {a.dateLimite}</p>
                    </div>
                    <Link
                      href={`/marches-publics/${a.id}`}
                      className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold shrink-0 transition-all ${
                        ouvert ? "text-white bg-onead-primary hover:bg-onead-primary/90 shadow-lg shadow-onead-primary/20" : "text-onead-primary bg-gray-50 border border-onead-secondary/40 hover:bg-onead-secondary/5"
                      }`}
                    >
                      {t("consult")} <ArrowRight size={14} />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Ressources officielles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-black text-onead-primary tracking-tight mb-8">{t("externalTitle")}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {externals.map((e) => (
            <a
              key={e.key}
              href={e.href}
              {...(e.mail ? {} : { target: "_blank", rel: "noopener noreferrer" })}
              className="group flex items-center gap-3 bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 hover:border-onead-primary/40 rounded-2xl p-5 shadow-sm hover-lift transition-colors"
            >
              <div className="card-pop w-10 h-10 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary shrink-0">
                <e.Icon size={18} />
              </div>
              <span className="text-sm font-semibold text-gray-800 group-hover:text-onead-primary transition-colors">{e.label}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
