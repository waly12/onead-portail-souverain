import SmoothAnchors from "@/components/SmoothAnchors";
import AlertTicker from "@/components/AlertTicker";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import AquaAssistant from "@/components/AquaAssistant";
import { EspaceClientProvider } from "@/components/EspaceClientCta";
import VisitTracker from "@/components/VisitTracker";
import { PageTextsProvider } from "@/components/PageTextsProvider";
import { getSiteMeta, getIdentite, getPageTexts, getAssistant, getEspaceClient, getCompteurVisiteurs, getLiensLegaux } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

// Métadonnées SEO issues de site_settings, avec repli par défaut.
export async function generateMetadata() {
  const m = await getSiteMeta();
  return { title: m.title, description: m.description };
}

export default async function SiteLayout({ children, params }) {
  const { locale } = await params;
  const identiteP = getIdentite(locale);
  const [identite, texts, assistant, espaceClient, visiteurs, liensLegaux] = await Promise.all([
    identiteP, getPageTexts(locale), identiteP.then((i) => getAssistant(locale, i)), getEspaceClient(locale), getCompteurVisiteurs(), getLiensLegaux(locale),
  ]);
  return (
    <EspaceClientProvider config={espaceClient}>
      <PageTextsProvider value={texts}>
      <div className="min-h-screen flex flex-col bg-onead-light">
        {/* Données structurées JSON-LD (Organization, WebSite). */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                { "@type": "Organization", name: "ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti", url: SITE_URL, logo: `${SITE_URL}/brand/onead-icon.png` },
                { "@type": "WebSite", name: "ONEAD", url: SITE_URL },
              ],
            }),
          }}
        />
        <SmoothAnchors />
        {/* En-tête et bandeau d'alertes dans un seul bloc sticky ; le z-index de l'en-tête
            fait passer le mega-menu au-dessus du bandeau. */}
        <div className="sticky top-[3px] z-50">
          <div className="relative z-20"><SiteHeader /></div>
          <div className="relative z-10"><AlertTicker /></div>
        </div>
        <main className="flex-1">{children}</main>
        <SiteFooter contact={{ siege: identite.siege, email: identite.email, telephones: identite.telephones }} visiteurs={visiteurs} liensLegaux={liensLegaux} tutelle={identite.dg?.tutelle ?? ""} reseaux={identite.reseaux} dgNom={identite.dg?.directeur ?? ""} presentation={identite.piedDePage} />
        <AquaAssistant config={assistant} />
        <VisitTracker />
      </div>
      </PageTextsProvider>
    </EspaceClientProvider>
  );
}
