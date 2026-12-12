"use client";
import { Droplet, Waves, UserPlus, FlaskConical, CreditCard, Wrench, Headset, BarChart3, ArrowRight, Phone } from "lucide-react";
import { Link } from "@/lib/router-compat";
import MediaThumb from "@/components/MediaThumb";
import { useTranslations } from "next-intl";
import { useDir } from "@/i18n/useDir";
import EspaceClientCta, { ClientAreaLabel } from "@/components/EspaceClientCta";
import RichText from "@/components/RichText";

// Correspondance entre le champ CMS `icone` et les composants lucide.
const ICON_MAP = {
  droplet: Droplet,
  waves: Waves,
  "user-plus": UserPlus,
  flask: FlaskConical,
  "credit-card": CreditCard,
  wrench: Wrench,
  headset: Headset,
  "bar-chart": BarChart3,
};

export default function Services({ services = [] }) {
  const t = useTranslations("ServicesPage");
  const tc = useTranslations("Common");
  const dir = useDir();
  return (
    <div dir={dir("ServicesPage")}>
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-xl text-lg">{t("heroSubtitle")}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 gap-6">
          {services.map((s, i) => {
            const Icon = ICON_MAP[s.icone] || Droplet;
            return (
              <div key={i} className="group bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 hover:border-onead-primary/40 rounded-2xl p-6 hover-lift shadow-sm flex gap-5 transition-colors">
                <div className="card-pop w-14 h-14 rounded-2xl bg-gradient-to-br from-onead-primary to-onead-secondary flex items-center justify-center text-white shrink-0 shadow-lg shadow-onead-primary/25 group-hover:scale-105 transition-transform">
                  <Icon size={26} />
                </div>
                <div className="flex-1 flow-root">
                  <MediaThumb src={s.image} size="h-16 w-16" />
                  <h3 className="text-lg font-bold text-onead-primary mb-1.5 group-hover:text-onead-primary transition-colors">{s.titre}</h3>
                  <RichText html={s.description} className="text-sm text-gray-500 leading-relaxed" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-black text-onead-primary mb-4">{t("ctaTitle")}</h2>
          <p className="text-gray-500 mb-8">{t("ctaSubtitle")}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <EspaceClientCta className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-onead-primary hover:bg-onead-primary/90 shadow-lg shadow-onead-primary/25">
              <ClientAreaLabel fallback={tc("clientArea")} /> <ArrowRight size={14} />
            </EspaceClientCta>
            <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-onead-primary bg-gray-50 border border-onead-secondary/40 hover:bg-onead-secondary/5">
              <Phone size={16} /> {tc("contactUs")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
