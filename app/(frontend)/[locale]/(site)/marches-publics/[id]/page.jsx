import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, FileText, Download, Calendar, Scale, Coins, Hash, ClipboardList, ExternalLink } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { sectionDir } from "@/i18n/dir";
import { supabaseServer } from "@/lib/supabase/server";
import { getAvis } from "@/lib/content";
import { detailMetadata } from "@/lib/seo";

// Fiche détail d'un appel d'offres : objet, références, pièces et dossier téléchargeable.
// ISR 60 s + dynamicParams (nouveaux avis rendus à la demande), invalidation via /api/revalidate.
export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  if (supabaseServer) {
    const { data } = await supabaseServer.from("avis_marche").select("id").is("deleted_at", null);
    if (data) return routing.locales.flatMap((locale) => data.map((r) => ({ locale, id: String(r.id) })));
  }
  return [];
}

const STATUT_BADGE = {
  ouvert: "bg-emerald-100 text-emerald-700",
  clos: "bg-gray-100 text-gray-500",
  attribue: "bg-blue-100 text-blue-700",
};

export async function generateMetadata({ params }) {
  const { locale, id } = await params;
  const avis = await getAvis(id, locale);
  if (!avis) return {};
  return detailMetadata(locale, "/marches-publics/" + id, { title: avis.objet });
}

export default async function AvisDetail({ params }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const avis = await getAvis(id, locale);
  if (!avis) notFound();

  const t = await getTranslations("MarchesPublics");
  const dir = sectionDir(locale, "MarchesPublics");
  const st = ["ouvert", "clos", "attribue"].includes(avis.statut) ? avis.statut : "clos";
  const typeLabel = avis.typeMarche && t.has(`typeLabels.${avis.typeMarche}`) ? t(`typeLabels.${avis.typeMarche}`) : avis.typeMarche;

  const meta = [
    avis.reference && { Icon: Hash, label: t("detail.reference"), value: avis.reference },
    typeLabel && { Icon: Scale, label: t("detail.type"), value: typeLabel },
    avis.financement && { Icon: Coins, label: t("fields.funding"), value: avis.financement },
    avis.datePublication && { Icon: Calendar, label: t("detail.publishedOn"), value: avis.datePublication },
    avis.dateLimite && { Icon: Calendar, label: t("fields.deadline"), value: avis.dateLimite },
  ].filter(Boolean);

  return (
    <div dir={dir}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link href="/marches-publics" className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white transition-colors mb-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded">
            <ArrowLeft size={16} /> {t("detail.back")}
          </Link>
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${STATUT_BADGE[st]}`}>{t(`statuts.${st}`)}</span>
            {avis.reference ? <span className="text-xs text-white/70" dir="ltr">{avis.reference}</span> : null}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">{avis.objet}</h1>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        {/* Métadonnées */}
        {meta.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {meta.map((m, i) => (
              <div key={i} className="flex items-start gap-3 bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-4">
                <div className="card-pop w-9 h-9 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary shrink-0"><m.Icon size={17} /></div>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400 font-medium">{m.label}</p>
                  <p className="text-sm font-bold text-onead-primary break-words" dir="ltr">{m.value}</p>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* Dossier à télécharger */}
        <div>
          <h2 className="flex items-center gap-2 text-xl font-black text-onead-primary tracking-tight mb-4">
            <FileText size={20} /> {t("detail.dossierTitle")}
          </h2>
          {avis.documents.length ? (
            <div className="space-y-3">
              {avis.documents.map((d, i) => (
                <a key={i} href={d.url} target="_blank" rel="noopener noreferrer"
                  className="group flex items-center gap-4 bg-white border border-onead-secondary/40 hover:border-onead-primary/40 rounded-2xl p-4 shadow-sm hover-lift transition-colors">
                  <div className="card-pop w-11 h-11 rounded-xl bg-onead-primary/10 flex items-center justify-center text-onead-primary shrink-0"><FileText size={20} /></div>
                  <span className="flex-1 min-w-0 text-sm font-bold text-onead-primary truncate">{d.nom || t("detail.dossierTitle")}</span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-onead-secondary group-hover:text-onead-primary shrink-0">
                    <Download size={15} /> {t("detail.download")}
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border border-dashed border-gray-200 rounded-3xl bg-gray-50/60">
              <p className="text-sm text-gray-500">{t("detail.noDossier")}</p>
            </div>
          )}
          {avis.lien ? (
            <a href={avis.lien} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-onead-primary hover:text-onead-primary/80">
              <ExternalLink size={15} /> {t("detail.externalLink")}
            </a>
          ) : null}
        </div>

        {/* Pièces à fournir / instructions */}
        {avis.pieces ? (
          <div>
            <h2 className="flex items-center gap-2 text-xl font-black text-onead-primary tracking-tight mb-4">
              <ClipboardList size={20} /> {t("detail.piecesTitle")}
            </h2>
            <div className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5">
              <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{avis.pieces}</p>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
