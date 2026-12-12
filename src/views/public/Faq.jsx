"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { useDir } from "@/i18n/useDir";
import { Link } from "@/lib/router-compat";
import { HelpCircle, ChevronDown, Mail } from "lucide-react";
import RichText from "@/components/RichText";

export default function Faq({ items = [] }) {
  const t = useTranslations("Faq");
  const dir = useDir();
  const [open, setOpen] = useState(0);

  return (
    <div dir={dir("Faq")}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-4 backdrop-blur-sm">
            <HelpCircle size={14} /> {t("badge")}
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-xl text-lg">{t("heroSubtitle")}</p>
        </div>
      </section>

      {/* Accordéon */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="space-y-3">
          {items.map((it, i) => {
            const isOpen = open === i;
            return (
              <div key={i} className="hover-lift bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl shadow-sm overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start hover:bg-gray-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary"
                >
                  <span className="text-sm sm:text-base font-bold text-onead-primary">{it.question}</span>
                  <ChevronDown size={18} className={`shrink-0 text-onead-primary transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {isOpen && (
                  <RichText html={it.reponse} className="px-5 pb-5 -mt-1 text-sm text-gray-500 leading-relaxed animate-fade-in" />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA contact */}
      <section className="bg-white py-10 border-t border-gray-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-xl font-black text-onead-primary mb-4">{t("stillHelp")}</h2>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-onead-primary hover:bg-onead-primary/90 shadow-lg shadow-onead-primary/25 transition-all"
          >
            <Mail size={16} /> {t("contactCta")}
          </Link>
        </div>
      </section>
    </div>
  );
}
