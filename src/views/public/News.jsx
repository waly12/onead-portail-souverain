"use client";
import { useState, useEffect } from "react";
import { Link } from "@/lib/router-compat";
import { actualiteTypeColors } from "../../data/stats";
import { localizeLieu } from "../../data/stats.ar";
import Pagination from "@/components/Pagination";
import { useTranslations, useLocale } from "next-intl";
import { useDir } from "@/i18n/useDir";
import { ArrowRight, MapPin, Search, SearchX, AlertTriangle, AlertCircle, CheckCircle, Clock, Info } from "lucide-react";
import { excerpt } from "@/components/RichText";

const TYPE_FILTERS = ["all", "projet", "maintenance", "coupure", "qualite", "institutionnel"];

const ZONE_OPTIONS = [
  "Djibouti-ville", "Balbala", "Arta", "Ali Sabieh", "Dikhil",
  "Tadjourah", "Obock", "Douda", "Doraleh", "National",
];

const PER_PAGE = 9;

// État d'une zone d'après les coupures et maintenances publiées en régie.
const STATUT_STYLE = {
  coupure: { dot: "bg-red-500", pill: "bg-red-100 text-red-700" },
  travaux: { dot: "bg-amber-500", pill: "bg-amber-100 text-amber-700" },
  normal: { dot: "bg-emerald-500", pill: "bg-emerald-100 text-emerald-700" },
};
const statutDe = (items) =>
  items.some((a) => a.type === "coupure") ? "coupure" : items.some((a) => a.type === "maintenance") ? "travaux" : "normal";

// Vignette flottante habillée par le texte, image entière sans recadrage ; rien si pas d'image.
function Thumb({ src }) {
  const [ok, setOk] = useState(true);
  if (!src || !ok) return null;
  return (
    <div className="float-start me-4 mb-2 h-20 w-20 overflow-hidden rounded-xl bg-gray-50 ring-1 ring-onead-secondary/20">
      <img src={src} alt="" loading="lazy" onError={() => setOk(false)} className="h-full w-full object-contain" />
    </div>
  );
}

export default function News({ interventions = [], urgence = "", meteo = false, rechercheTravaux = false }) {
  const t = useTranslations("News");
  const ti = useTranslations("InfoReseau");
  const tc = useTranslations("Common");
  const locale = useLocale();
  const dir = useDir();
  const typeLabel = (type) => (t.has(`typeLabels.${type}`) ? t(`typeLabels.${type}`) : t("typeLabels.default"));
  // Titres déjà localisés par l'API ; seule la zone est traduite ici.
  const localizeList = (items) =>
    items.map((it) => (locale === "fr" ? it : { ...it, zone: localizeLieu(it.zone, locale) }));

  const [activeTab, setActiveTab] = useState("news"); // news | info-reseau

  // Zones concernées par une coupure ou une maintenance publiée (bloc masqué s'il n'y en a aucune).
  const zonesTouchees = [...new Set(interventions.map((a) => a.zone).filter(Boolean))]
    .map((zone) => ({ zone, statut: statutDe(interventions.filter((a) => a.zone === zone)) }));

  // Liste des actualités : recherche (débouncée) + filtres + pagination serveur.
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [zoneFilter, setZoneFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, totalPages: 1, totalDocs: 0 });
  const [loading, setLoading] = useState(false);

  // Débounce ~300 ms de la saisie
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQ(q), 300);
    return () => clearTimeout(timer);
  }, [q]);

  // Changer un critère remet la page à 1, dans le gestionnaire et non dans un effet
  // (évite un rendu en cascade et une requête inutile sur l'ancienne page).
  const changerCritere = (setter) => (valeur) => {
    setter(valeur);
    setPage(1);
  };
  const changerRecherche = changerCritere(setQ);
  const changerType = changerCritere(setTypeFilter);
  const changerZone = changerCritere(setZoneFilter);

  // Requête serveur combinant tous les critères
  useEffect(() => {
    let alive = true;
    // Indicateur de chargement posé avant la requête : fait partie de la synchronisation asynchrone.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: String(PER_PAGE), locale });
    if (debouncedQ) params.set("q", debouncedQ);
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (zoneFilter !== "all") params.set("zone", zoneFilter);
    fetch(`/api/site-actualites?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (alive && j && Array.isArray(j.items)) setData(j);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [debouncedQ, typeFilter, zoneFilter, page, locale]);

  // Recherche info-travaux (onglet Info-Réseau, statique)
  const [searchZone, setSearchZone] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchZone) {
      setSearchResult(null);
      return;
    }
    const zoneLower = searchZone.toLowerCase();
    // Filtrage sur les valeurs FR (clés stables) ; traduction seulement à l'affichage.
    const result = interventions.filter(
      (a) => a.zone.toLowerCase().includes(zoneLower) || a.titre.toLowerCase().includes(zoneLower),
    );
    const shown = result;
    setSearchResult({ items: shown, zone: searchZone, statut: statutDe(shown) });
  };

  // État vide : message différent selon qu'un filtre est actif ou qu'aucune actualité n'est publiée.
  const noActiveFilter = !debouncedQ && typeFilter === "all" && zoneFilter === "all";

  return (
    <div dir={dir("News")}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-xl text-lg">{t("heroSubtitle")}</p>
        </div>
      </section>

      {/* Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex border-b border-gray-200">
          <button onClick={() => setActiveTab("news")}
            className={`px-6 py-3.5 text-sm font-bold border-b-2 transition-all ${activeTab === "news" ? "border-onead-primary text-onead-primary" : "border-transparent text-onead-primary hover:text-onead-secondary"}`}>
            {t("tabs.news")}
          </button>
          <button onClick={() => setActiveTab("info-reseau")}
            className={`px-6 py-3.5 text-sm font-bold border-b-2 transition-all ${activeTab === "info-reseau" ? "border-onead-primary text-onead-primary" : "border-transparent text-onead-primary hover:text-onead-secondary"}`}>
            {t("tabs.infoReseau")}
          </button>
        </div>
      </section>

      {/* Onglet Actualités */}
      {activeTab === "news" && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
          {/* Météo de la ressource en eau (affichage piloté en régie) */}
          {meteo && (
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-6 mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex gap-4 items-start">
              <div className="card-pop w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-base font-black text-amber-900">{t("meteo.title")}</h3>
                <p className="text-sm text-amber-700 mt-1 max-w-xl">{t("meteo.text")}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] px-4 py-2.5 rounded-xl border border-amber-200 shadow-sm shrink-0">
              <span className="w-3.5 h-3.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-xs font-bold text-amber-800">{t("meteo.planActif")}</span>
            </div>
          </div>
          )}

          {/* Barre de recherche institutionnelle (débouncée) */}
          <div className="mb-5">
            <label htmlFor="actu-search" className="sr-only">{t("searchLabel")}</label>
            <div className="relative">
              <Search size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                id="actu-search"
                type="search"
                value={q}
                onChange={(e) => changerRecherche(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="w-full ps-11 pe-4 py-3.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-onead-secondary focus:border-onead-secondary transition-all"
              />
            </div>
          </div>

          {/* Filtres type + zone */}
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {TYPE_FILTERS.map((f) => (
              <button key={f} onClick={() => changerType(f)}
                aria-pressed={typeFilter === f}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary ${typeFilter === f ? "bg-onead-primary text-white shadow-md" : "bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 text-onead-primary hover:text-onead-secondary hover:border-onead-secondary"}`}>
                {t(`filters.${f}`)}
              </button>
            ))}
            <div className="ms-auto">
              <label htmlFor="zone-filter" className="sr-only">{t("zoneFilterLabel")}</label>
              <select id="zone-filter" value={zoneFilter} onChange={(e) => changerZone(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-onead-secondary/40 bg-white text-sm font-semibold text-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-secondary focus:border-onead-secondary transition-all">
                <option value="all">{t("zonesAll")}</option>
                {ZONE_OPTIONS.map((z) => (
                  <option key={z} value={z}>{localizeLieu(z, locale)}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Résultats */}
          <div aria-live="polite" className={loading ? "opacity-60 transition-opacity" : "transition-opacity"}>
            {data.items.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-gray-200 rounded-3xl bg-gray-50/60">
                <div className="card-pop w-14 h-14 rounded-2xl bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 text-gray-400 flex items-center justify-center mx-auto mb-4">
                  {noActiveFilter ? <Info size={26} /> : <SearchX size={26} />}
                </div>
                <h3 className="text-base font-bold text-onead-primary">{noActiveFilter ? t("empty.noneTitle") : t("empty.title")}</h3>
                <p className="text-sm text-gray-500 mt-1">{noActiveFilter ? t("empty.noneHint") : t("empty.hint")}</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {localizeList(data.items).map((a) => (
                  <Link
                    to={`/actualites/${a.id}`}
                    key={a.id}
                    className="block bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl overflow-hidden hover-lift shadow-sm group animate-fade-in-up focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary focus-visible:ring-offset-2"
                  >
                    <div className="h-2 gradient-primary" />
                    <div className="p-6 flow-root">
                      <Thumb src={a.image} />
                      <div className="flex items-center gap-2 mb-3">
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${actualiteTypeColors[a.type] || "bg-blue-100 text-blue-700"}`}>
                          {typeLabel(a.type)}
                        </span>
                        <span className="text-xs text-gray-400">{a.date}</span>
                      </div>
                      <h3 className="text-base font-bold text-onead-primary mb-2 group-hover:text-onead-primary transition-colors">{a.titre}</h3>
                      <p className="text-sm text-gray-500 leading-relaxed mb-4 line-clamp-3">{excerpt(a.description)}</p>
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-1 text-xs text-gray-400"><MapPin size={12} /> {a.zone}</span>
                        <span className="text-xs font-bold text-onead-primary flex items-center gap-1">{tc("details")} <ArrowRight size={12} /></span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Pagination (auto : masquée s'il n'y a qu'une page) */}
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} className="mt-10" />

          {data.totalDocs > 0 && (
            <p className="text-center text-xs text-gray-400 mt-4">
              {t("count", { count: data.totalDocs, page: data.page, total: data.totalPages })}
            </p>
          )}
        </section>
      )}

      {/* Onglet Info-Réseau */}
      {activeTab === "info-reseau" && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {/* Recherche « travaux dans ma rue » (affichage piloté en régie) */}
              {rechercheTravaux && (
              <div className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-6 shadow-sm">
                <h2 className="text-lg font-black text-onead-primary mb-4 flex items-center gap-2">
                  <Search size={18} className="text-onead-primary" /> {t("infoReseau.searchTitle")}
                </h2>
                <p className="text-sm text-gray-500 mb-4">{t("infoReseau.searchHint")}</p>
                <form onSubmit={handleSearch} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search size={16} className="absolute start-4 top-3.5 text-gray-400" />
                    <input type="text" value={searchZone} onChange={(e) => setSearchZone(e.target.value)}
                      placeholder={t("infoReseau.searchPlaceholder")}
                      className="w-full ps-10 pe-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-onead-secondary/30 focus:border-onead-secondary" />
                  </div>
                  <button type="submit" className="px-6 py-3 bg-onead-primary text-white font-bold rounded-xl text-sm hover:bg-onead-primary/90 transition-colors">
                    {t("infoReseau.searchBtn")}
                  </button>
                </form>

                {searchResult && (
                  <div className="mt-6 border-t border-gray-100 pt-6 animate-fade-in">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-bold text-gray-500">{t("infoReseau.statusLabel")} <span className="text-onead-primary">{searchResult.zone}</span></span>
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${STATUT_STYLE[searchResult.statut].pill}`}>
                        {ti(`statuts.${searchResult.statut}`)}
                      </span>
                    </div>
                    {searchResult.items.length === 0 ? (
                      <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-center gap-3 text-emerald-700 text-sm font-medium">
                        <CheckCircle size={18} /> {t("infoReseau.noIncident")}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {searchResult.items.map((item) => (
                          <div key={item.id} className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex items-start gap-3">
                            <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                            <div>
                              <div className="text-sm font-bold text-amber-900">{item.titre}</div>
                              <p className="text-xs text-amber-700 mt-0.5">{excerpt(item.description)}</p>
                              <span className="inline-block text-[10px] text-amber-600 font-medium mt-2">{t("infoReseau.dateLabel")} {item.date}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              )}

              {/* Bloc masqué s'il n'y a aucune intervention publiée */}
              {interventions.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-base font-black text-onead-primary">{t("infoReseau.currentWorks")}</h3>
                <div className="space-y-4">
                  {interventions
                    .map((a) => (
                      <div key={a.id} className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-6 shadow-sm hover-lift flex items-start gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${a.type === "coupure" ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"}`}>
                          {a.type === "coupure" ? <AlertCircle size={20} /> : <Clock size={20} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <h4 className="text-base font-bold text-onead-primary">{a.titre}</h4>
                            <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-[10px] font-bold uppercase tracking-wider">{localizeLieu(a.zone, locale)}</span>
                          </div>
                          <p className="text-sm text-gray-500 leading-relaxed">{excerpt(a.description)}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-400 mt-3">
                            <span>{t("infoReseau.startDate")} {a.date}</span>
                            <span className="flex items-center gap-1"><MapPin size={12} /> {localizeLieu(a.zone, locale)}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
              )}
            </div>

            <div className="space-y-6">
              {zonesTouchees.length > 0 && (
              <div className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-6 shadow-sm">
                <h3 className="text-base font-black text-onead-primary mb-4">{t("infoReseau.networkStatusTitle")}</h3>
                <div className="space-y-3">
                  {zonesTouchees.map((s) => (
                    <div key={s.zone} className="hover-lift flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
                      <div className="text-sm font-bold text-onead-primary">{localizeLieu(s.zone, locale)}</div>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${STATUT_STYLE[s.statut].dot}`} />
                        <span className="text-xs text-gray-500 font-medium">{ti(`statuts.${s.statut}`)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              )}

              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
                <div className="card-pop w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                  <Info size={20} />
                </div>
                <h3 className="text-base font-black text-blue-900 mb-2">{t("infoReseau.unplannedTitle")}</h3>
                <p className="text-sm text-blue-700 leading-relaxed mb-4">{t("infoReseau.unplannedText")}</p>
                {urgence ? (
                  <div className="text-sm font-bold text-blue-800 flex items-center gap-1" dir="auto">
                    {t("infoReseau.emergency", { telephone: urgence })}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
