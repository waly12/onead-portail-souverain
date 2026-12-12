import { Scale, ShieldCheck, Accessibility } from "lucide-react";
import RichText from "@/components/RichText";

const ICONES = { "mentions-legales": Scale, confidentialite: ShieldCheck, accessibilite: Accessibility };

// Page légale saisie en régie : badge, titre, sous-titre et contenu.
export default function LegalCms({ slug, page }) {
  const Icone = ICONES[slug] ?? Scale;
  return (
    <div>
      <section className="gradient-hero text-white py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {page.badge ? (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-4 backdrop-blur-sm">
              <Icone size={14} /> {page.badge}
            </div>
          ) : null}
          <h1 className="text-4xl font-black tracking-tight mb-3">{page.titre}</h1>
          {page.sousTitre ? <p className="text-white/70 max-w-xl text-lg">{page.sousTitre}</p> : null}
        </div>
      </section>
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <RichText html={page.contenu} className="text-sm text-gray-600 leading-relaxed" />
      </section>
    </div>
  );
}
