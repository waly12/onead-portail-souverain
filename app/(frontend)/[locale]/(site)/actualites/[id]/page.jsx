import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft, ArrowRight, Calendar, MapPin, AlertCircle, AlertTriangle, Wrench, FlaskConical, Building2, Landmark, FileText, CalendarDays, Users, Scale, Newspaper, Sparkles, Presentation } from "lucide-react";
import { Link } from "@/i18n/navigation";
import EspaceClientCta, { ClientAreaLabel } from "@/components/EspaceClientCta";
import { routing } from "@/i18n/routing";
import { localizeLieu } from "@/data/stats.ar";
import { sectionDir } from "@/i18n/dir";
import { supabaseServer } from "@/lib/supabase/server";
import RichText, { excerpt } from "@/components/RichText";
import { detailMetadata } from "@/lib/seo";

const pick = (v, locale) => {
  const o = v && typeof v === "object" ? v : {};
  return o[locale] || o.fr || "";
};

// Détail d'une actualité publiée ; les nouveaux ids sont rendus à la demande.
export const dynamicParams = true;
// ISR 60 s : une actualité dépubliée ou supprimée passe en 404 sans redéploiement.
export const revalidate = 60;

export async function generateStaticParams() {
  if (supabaseServer) {
    const { data } = await supabaseServer.from("actualite").select("id").is("deleted_at", null).eq("statut", "publie");
    if (data) return routing.locales.flatMap((locale) => data.map((r) => ({ locale, id: String(r.id) })));
  }
  return [];
}

function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

async function resolveActu(id, locale) {
  // Supabase d'abord (publiée uniquement), textes localisés avec repli FR
  if (supabaseServer) {
    const { data } = await supabaseServer.from("actualite").select("*").eq("id", id).is("deleted_at", null).eq("statut", "publie").maybeSingle();
    if (data) {
      return {
        id: String(data.id),
        titre: pick(data.titre, locale),
        type: data.type ?? "projet",
        date: formatDate(data.date_publication),
        description: pick(data.description, locale),
        zone: String(data.zone ?? ""),
        imageUrl: data.image || null,
        imageAlt: null,
        source: "db",
      };
    }
  }
  return null;
}

// Accent et icône par type d'actualité. Rouge/orange réservés aux natures réseau
// (coupure, alerte, maintenance) ; les types éditoriaux restent dans la charte.
const TYPE_THEME = {
  actualite: { c: "#0877BE", icon: Newspaper },      // bleu (onead-primary)
  visite: { c: "#2BA6E0", icon: Users },             // azur (onead-secondary)
  inauguration: { c: "#10B981", icon: Sparkles },    // vert (onead-green)
  forum: { c: "#2BA6E0", icon: Presentation },       // bleu clair (azur)
  coupure: { c: "#EF4444", icon: AlertCircle },
  alerte: { c: "#F97316", icon: AlertTriangle },
  maintenance: { c: "#F59E0B", icon: Wrench },
  qualite: { c: "#10B981", icon: FlaskConical },
  projet: { c: "#0877BE", icon: Building2 },
  institutionnel: { c: "#0B2A52", icon: Landmark },
  communique: { c: "#0B2A52", icon: FileText },
  evenement: { c: "#7C3AED", icon: CalendarDays },
  recrutement: { c: "#0EA5A5", icon: Users },
  "appel-offres": { c: "#B45309", icon: Scale },
};

export async function generateMetadata({ params }) {
  const { locale, id } = await params;
  const actu = await resolveActu(id, locale);
  if (!actu) return {};
  return detailMetadata(locale, "/actualites/" + id, { title: actu.titre, description: excerpt(actu.description), image: actu.imageUrl });
}

export default async function ActualiteDetail({ params }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  let actu = await resolveActu(id, locale);
  if (!actu) notFound();

  const t = await getTranslations("ActuDetail");
  if (locale !== "fr") actu = { ...actu, zone: localizeLieu(actu.zone, locale) };
  const dir = sectionDir(locale, "ActuDetail");
  const label = t.has(`typeLabels.${actu.type}`) ? t(`typeLabels.${actu.type}`) : t("typeLabels.default");
  const theme = TYPE_THEME[actu.type] || { c: "#0877BE", icon: Newspaper };
  const Ico = theme.icon;

  return (
    <article dir={dir}>
      {/* Hero thématisé par la nature de l'actualité */}
      <section className="relative overflow-hidden text-white" style={{ background: `linear-gradient(135deg, ${theme.c} 0%, #0b2a52 78%)` }}>
        <div className="pointer-events-none absolute -end-16 -top-24 h-72 w-72 rounded-full opacity-30 blur-3xl" style={{ background: theme.c }} />
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14">
          <Link
            href="/actualites"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-white/80 hover:text-white transition-colors mb-7 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded"
          >
            <ArrowLeft size={16} /> {t("allNews")}
          </Link>
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm ring-1 ring-white/20">
              <Ico size={14} /> {label}
            </span>
            {actu.date && (
              <span className="inline-flex items-center gap-1.5 text-sm text-white/75"><Calendar size={14} /> {actu.date}</span>
            )}
            {actu.zone && (
              <span className="inline-flex items-center gap-1.5 text-sm text-white/75"><MapPin size={14} /> {actu.zone}</span>
            )}
          </div>
          <h1 className="text-3xl sm:text-[2.5rem] font-black tracking-tight leading-[1.12]">{actu.titre}</h1>
        </div>
      </section>

      {/* Corps */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {actu.imageUrl && (
          <figure className="mb-9 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={actu.imageUrl} alt={actu.imageAlt || actu.titre} loading="lazy" decoding="async" className="mx-auto max-h-[460px] w-full object-contain" />
          </figure>
        )}

        <div className="border-s-4 ps-5" style={{ borderColor: theme.c }}>
          {actu.description ? (
            <RichText html={actu.description} className="text-[17px] leading-relaxed text-gray-600" />
          ) : (
            <p className="italic text-gray-400">Contenu à venir.</p>
          )}
        </div>

        <div className="mt-12 pt-8 border-t border-gray-100 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/actualites"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-onead-primary hover:text-onead-primary/80 transition-colors"
          >
            <ArrowLeft size={16} /> {t("backToNews")}
          </Link>
          <EspaceClientCta
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90"
            style={{ backgroundColor: theme.c, boxShadow: `0 10px 22px -8px ${theme.c}80` }}
          >
            <ClientAreaLabel fallback={t("clientArea")} /> <ArrowRight size={14} />
          </EspaceClientCta>
        </div>
      </section>
    </article>
  );
}
