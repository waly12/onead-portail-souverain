"use client";
import { MapPin, Phone, Mail, Clock, Send, Globe } from "lucide-react";
import { useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useDir } from "@/i18n/useDir";
import { useTx } from "@/components/PageTextsProvider";

// Coordonnée exploitable pour la carte (lat/lng saisies en régie, Zones & agences).
const aDesCoords = (z) => Number.isFinite(z?.lat) && Number.isFinite(z?.lng);

// Carte OpenStreetMap centrée sur l'agence (aucune clé requise).
const D_LAT = 0.03;
const D_LNG = 0.045;
const carteUrl = ({ lat, lng }) =>
  `https://www.openstreetmap.org/export/embed.html?bbox=${lng - D_LNG},${lat - D_LAT},${lng + D_LNG},${lat + D_LAT}&layer=mapnik&marker=${lat},${lng}`;
const carteLien = ({ lat, lng }) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`;

export default function Contact({ identite = {}, zones = [] }) {
  const t = useTranslations("ContactPage");
  const tx = useTx();
  const dir = useDir();
  const locale = useLocale();
  // Envoi du formulaire : idle | envoi | ok | erreur | limite
  const [etat, setEtat] = useState("idle");
  const [choix, setChoix] = useState(() => Math.max(0, zones.findIndex(aDesCoords)));
  const carteRef = useRef(null);
  const avecCarte = zones.some(aDesCoords);
  const zoneCarte = aDesCoords(zones[choix]) ? zones[choix] : zones.find(aDesCoords);

  const choisirZone = (i) => {
    setChoix(i);
    // Sur mobile la carte est sous la liste : on la ramène à l'écran.
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches) {
      carteRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (etat === "envoi") return;
    const form = e.currentTarget;
    const donnees = Object.fromEntries(new FormData(form));
    setEtat("envoi");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...donnees, langue: locale }),
      });
      if (r.ok) {
        form.reset();
        setEtat("ok");
      } else {
        setEtat(r.status === 429 ? "limite" : "erreur");
      }
    } catch {
      setEtat("erreur");
    }
  };

  // Coordonnées : titres i18n, valeurs saisies en régie (Identité), affichées en LTR.
  const infoCards = [
    { icon: MapPin, title: t("cards.address"), lines: String(identite.siege || "").split(/,\s*/).filter(Boolean) },
    { icon: Phone, title: t("cards.phone"), lines: identite.telephones || [] },
    { icon: Phone, title: t("cards.communication"), lines: [identite.telephoneCommunication].filter(Boolean) },
    { icon: Mail, title: t("cards.email"), lines: [identite.email].filter(Boolean) },
    { icon: Globe, title: t("cards.web"), lines: [identite.site, identite.appMobile || t("mobileStore")].filter(Boolean) },
    { icon: Clock, title: t("cards.hours"), lines: identite.horaires?.length ? identite.horaires : [t("hoursWeek"), t("hoursWeekend")] },
  ];

  return (
    <div dir={dir("ContactPage")}>
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-xl text-lg">{t("heroSubtitle")}</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-5 gap-12">
          {/* Formulaire */}
          <div className="lg:col-span-3">
            <h2 className="text-2xl font-black text-onead-primary mb-6">{t("formTitle")}</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-semibold text-onead-primary mb-1.5">{t("fields.name")}</label>
                  <input type="text" name="nom" required minLength={2} maxLength={120} autoComplete="name" className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-onead-secondary/30 focus:border-onead-secondary transition-all" placeholder={t("fields.namePlaceholder")} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-onead-primary mb-1.5">{t("fields.phone")}</label>
                  <input type="tel" name="telephone" maxLength={40} autoComplete="tel" dir="ltr" className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-onead-secondary/30 focus:border-onead-secondary transition-all" placeholder={t("fields.phonePlaceholder")} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-onead-primary mb-1.5">{t("fields.email")}</label>
                <input type="email" name="email" required maxLength={160} autoComplete="email" dir="ltr" className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-onead-secondary/30 focus:border-onead-secondary transition-all" placeholder={t("fields.emailPlaceholder")} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-onead-primary mb-1.5">{t("fields.subject")}</label>
                <select name="sujet" className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-onead-secondary/30 focus:border-onead-secondary transition-all">
                  {["info", "branchement", "reclamation", "qualite", "partenariat", "autre"].map((k) => (
                    <option key={k} value={k}>{t(`subjects.${k}`)}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-onead-primary mb-1.5">{t("fields.message")}</label>
                <textarea name="message" rows={5} required minLength={5} maxLength={5000} className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-onead-secondary/30 focus:border-onead-secondary transition-all resize-none" placeholder={t("fields.messagePlaceholder")} />
              </div>
              {/* Champ piège anti-robots : invisible pour les visiteurs */}
              <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <button type="submit" disabled={etat === "envoi"} className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition-all shadow-lg disabled:opacity-70 ${etat === "ok" ? 'bg-onead-success shadow-onead-success/25' : 'bg-onead-primary hover:bg-onead-primary/90 shadow-onead-primary/25'}`}>
                {etat === "envoi" ? t("sending") : etat === "ok" ? t("sent") : <><Send size={16} /> {t("send")}</>}
              </button>
              <p role="status" aria-live="polite" className="text-sm">
                {etat === "ok" ? <span className="text-onead-success font-medium">{t("sentText")}</span> : null}
                {etat === "erreur" ? <span className="text-red-600 font-medium">{t("sendError")}</span> : null}
                {etat === "limite" ? <span className="text-red-600 font-medium">{t("sendLimit")}</span> : null}
              </p>
            </form>
          </div>

          {/* Coordonnées */}
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-2xl font-black text-onead-primary mb-2">{t("infoTitle")}</h2>
            <div className="space-y-4">
              {infoCards.map((c, i) => (
                <div key={i} className="hover-lift flex gap-4 bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 shadow-sm">
                  <div className="card-pop w-10 h-10 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary shrink-0">
                    <c.icon size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-onead-primary mb-0.5">{c.title}</h3>
                    {c.lines.map((l, j) => <p key={j} className="text-sm text-gray-500" dir="ltr">{l}</p>)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Agences + carte de localisation */}
        {zones.length > 0 && (
          <div className="mt-12">
            <h3 className="text-sm font-bold text-onead-primary mb-1">{tx("contact.agencies.title", t("agenciesTitle"))}</h3>
            {avecCarte && <p className="text-xs text-gray-500 mb-3">{t("mapHint")}</p>}
            <div className={`grid gap-4 lg:gap-6 ${avecCarte ? "lg:grid-cols-5" : "lg:grid-cols-2"}`}>
              <ul className="space-y-2 lg:col-span-2">
                {zones.map((z, i) => {
                  const actif = avecCarte && i === choix;
                  return (
                    <li key={`${z.nom}-${i}`}>
                      <button
                        type="button"
                        onClick={() => choisirZone(i)}
                        disabled={!aDesCoords(z)}
                        aria-pressed={actif}
                        className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-sm text-start transition-colors disabled:cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary/40 ${
                          actif
                            ? "bg-onead-secondary/10 border-onead-secondary"
                            : "bg-gray-50 border-onead-secondary/40 enabled:hover:bg-onead-secondary/5"
                        }`}
                      >
                        <span className="flex items-center gap-2 font-medium text-onead-primary min-w-0">
                          <MapPin size={14} className={`shrink-0 ${actif ? "text-onead-secondary" : "text-gray-400"}`} />
                          <span className="truncate">{z.nom}</span>
                        </span>
                        <span className="text-xs text-gray-500 shrink-0">{z.agence}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {avecCarte && zoneCarte && (
                <div ref={carteRef} className="lg:col-span-3 relative min-h-[300px] sm:min-h-[380px] rounded-2xl overflow-hidden border border-onead-secondary/40 bg-gray-50 shadow-sm scroll-mt-24">
                  <iframe
                    key={`${zoneCarte.lat},${zoneCarte.lng}`}
                    src={carteUrl(zoneCarte)}
                    title={t("mapLabel", { agence: zoneCarte.agence || zoneCarte.nom })}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full border-0"
                  />
                  <a
                    href={carteLien(zoneCarte)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-bold text-onead-primary shadow ring-1 ring-onead-secondary/30 hover:bg-white"
                  >
                    <MapPin size={12} /> {t("mapOpen")}
                  </a>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
