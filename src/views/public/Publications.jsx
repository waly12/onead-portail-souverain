"use client";
import { useTranslations } from "next-intl";
import { useDir } from "@/i18n/useDir";
import { FolderOpen, BarChart3, FlaskConical, FileText, Download, Clock, FileSignature } from "lucide-react";

const THEME_ICON = { rapports: BarChart3, qualite: FlaskConical, marches: FileText, pratiques: FileSignature };

export default function Publications({ themes = [] }) {
  const t = useTranslations("Publications");
  const dir = useDir();
  // themes = [{ key, title, docs: [{title, desc, type, date, href?, exemple}] }] (loader : CMS d'abord, repli messages)

  return (
    <div dir={dir("Publications")}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-4 backdrop-blur-sm">
            <FolderOpen size={14} /> {t("badge")}
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-2xl text-lg">{t("heroSubtitle")}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
        {themes.map((theme) => {
          const Icon = THEME_ICON[theme.key] || FileText;
          return (
            <div key={theme.key}>
              <div className="flex items-center gap-2 mb-5">
                <Icon size={18} className="text-onead-primary" aria-hidden="true" />
                <h2 className="text-xl font-black text-onead-primary tracking-tight">{theme.title}</h2>
              </div>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {theme.docs.map((doc, i) => {
                  const real = Boolean(doc.href);
                  return (
                    <div key={i} className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 shadow-sm hover-lift flex flex-col">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-gray-100 text-gray-500 text-[10px] font-bold uppercase tracking-wider" dir="ltr">
                          {doc.type} · {doc.date}
                        </span>
                        {!real && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold uppercase tracking-wider" title={t("exampleTip")}>
                            <Clock size={11} /> {t("example")}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-onead-primary mb-1">{doc.title}</h3>
                      <p className="text-xs text-gray-500 leading-relaxed mb-4 flex-1">{doc.desc}</p>
                      {real ? (
                        <a
                          href={doc.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="card-pop inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-onead-primary hover:bg-onead-primary/90 shadow-lg shadow-onead-primary/20 transition-all"
                        >
                          <Download size={15} /> {t("download")}
                        </a>
                      ) : (
                        <span
                          aria-disabled="true"
                          title={t("exampleTip")}
                          className="card-pop inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-gray-400 bg-gray-100 cursor-not-allowed select-none"
                        >
                          <Download size={15} /> {t("download")}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
