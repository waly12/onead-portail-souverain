"use client";
import { Droplet, Target, BookOpen, Users, Shield, Award, Building2, Globe, Zap, Waves, Heart, Leaf, Gauge, Sparkles, FlaskConical } from "lucide-react";
import RichText from "@/components/RichText";
import DgAvatar from "@/components/DgAvatar";
import { useTranslations } from "next-intl";
import { useDir } from "@/i18n/useDir";
import { useTx } from "@/components/PageTextsProvider";

// Repli si la vue est montée sans données CMS (la page fournit toujours via loaders).
const IDENTITE_FALLBACK = {
  nom: "Office National de l'Eau et de l'Assainissement de Djibouti",
  sigle: "ONEAD",
  statut: "Établissement Public à caractère Industriel et Commercial (EPIC)",
  creation: "Loi n°145/AN/06/5ème L du 1er juin 2006",
  siege: "Boulevard de la République, BP 1914 — Djibouti",
  plan: "ONEAD 2035 — Plan de transformation stratégique",
  appMobile: "ONEAD Mobile (Play Store & App Store)",
  dg: {
    directeur: "Mohamed Fouad Abdo",
    titre: "Directeur Général",
    tutelle: "Ministère de l'Agriculture, de l'Eau, de la Pêche et de l'Élevage (MAEM)",
  },
};

// Clé d'icône (stockée en base / registre) → composant lucide.
const ICON_MAP = {
  droplet: Droplet, target: Target, shield: Shield, users: Users, building2: Building2,
  award: Award, globe: Globe, zap: Zap, waves: Waves, heart: Heart, leaf: Leaf,
  gauge: Gauge, sparkles: Sparkles, flask: FlaskConical,
};

export default function About({
  identite = IDENTITE_FALLBACK, structure = [], dgMessage = "", historique = "",
  missions = [], valeurs = [],
}) {
  const t = useTranslations("AboutPage");
  const dir = useDir();
  const b = (chunks) => <strong>{chunks}</strong>;

  // Données déjà localisées par les loaders (CMS d'abord, repli statique).
  const idn = identite;
  const dg = identite.dg;
  const structureL = structure;

  // Overlay « Libellés & titres » (contexte) : valeur CMS si présente, sinon traduction i18n.
  const tx = useTx();
  const hs = tx("about.hero.subtitle", "");
  const heroSubtitle = hs ? hs.replace("{nom}", idn.nom) : t("heroSubtitle", { nom: idn.nom });

  const infoCards = [
    { icon: Building2, title: tx("about.cards.siege", t("cards.siege")), desc: idn.siege },
    { icon: BookOpen, title: tx("about.cards.statut", t("cards.statut")), desc: `${idn.statut} — ${idn.creation}` },
    { icon: Users, title: tx("about.cards.direction", t("cards.direction")), desc: dg.directeur },
    { icon: Globe, title: tx("about.cards.tutelle", t("cards.tutelle")), desc: dg.tutelle },
    { icon: Award, title: tx("about.cards.app", t("cards.app")), desc: idn.appMobile },
  ];

  return (
    <div dir={dir("AboutPage")}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-black tracking-tight mb-3">{tx("about.hero.title", t("heroTitle"))}</h1>
          <p className="text-white/70 max-w-xl text-lg">{heroSubtitle}</p>
        </div>
      </section>

      {/* Présentation */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="relative rounded-2xl border border-onead-secondary/40 bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] p-6 sm:p-8 pt-8 sm:pt-9 shadow-md transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-lg">
            <h2 className="absolute -top-4 left-1/2 -translate-x-1/2 bg-onead-primary text-white text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full shadow-sm whitespace-nowrap">{tx("about.history.title", t("historyTitle"))}</h2>
            <div className="max-w-none text-gray-500 leading-relaxed space-y-4">
              {historique ? (
                <RichText html={historique} />
              ) : (
                <>
                  <p>{t.rich("p1", { b, nom: idn.nom, sigle: idn.sigle, statut: idn.statut, creation: idn.creation })}</p>
                  <p>{t.rich("p2", { b })}</p>
                  <p>{t.rich("p3", { b, tutelle: dg.tutelle })}</p>
                  <p>{t.rich("p4", { b, directeur: dg.directeur, titre: dg.titre, plan: idn.plan })}</p>
                </>
              )}
            </div>
          </div>
          <div className="space-y-4">
            {infoCards.map((item, i) => (
              <div key={i} className="flex gap-4 bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 hover-lift shadow-sm">
                <div className="card-pop w-11 h-11 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary shrink-0">
                  <item.icon size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-onead-primary text-sm mb-0.5">{item.title}</h3>
                  <p className="text-sm text-gray-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mot du Directeur Général : masqué tant que le message n'est pas renseigné */}
      {dgMessage && (
        <section className="bg-onead-primary/[0.03] py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative rounded-3xl border border-onead-secondary/40 bg-white p-8 pt-9 shadow-sm">
              <h2 className="absolute -top-4 left-1/2 -translate-x-1/2 bg-onead-primary text-white text-xs font-bold uppercase tracking-wider px-4 py-1.5 rounded-full shadow-sm whitespace-nowrap">{tx("about.dgMessage.title", t("dgMessageTitle"))}</h2>
              <RichText html={dgMessage} className="text-gray-500 leading-relaxed" />
              <div className="mt-6 flex items-center gap-3 border-t border-gray-100 pt-5">
                <DgAvatar nom={dg.directeur} photo={dg.photo} size="w-11 h-11" />
                <div>
                  <p className="font-bold text-onead-primary text-sm">{dg.directeur}</p>
                  <p className="text-xs text-gray-500">{dg.titre}</p>
                </div>
                <span className="ms-auto h-8 w-1 rounded-full bg-gradient-to-b from-onead-flag-green to-onead-flag-red" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Structure Organisationnelle */}
      <section className="bg-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-black text-onead-primary mb-8 text-center">{tx("about.structure.title", t("structureTitle"))}</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {structureL.map((s, i) => (
              <div key={i} className="bg-gray-50 border border-onead-secondary/40 rounded-2xl p-5 hover-lift">
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-2.5 py-1 rounded-lg bg-onead-primary text-white text-xs font-black">{s.direction}</span>
                  <h3 className="font-bold text-onead-primary text-sm">{s.nom}</h3>
                </div>
                <RichText html={s.role} className="text-sm text-gray-500" />
                {s.responsable && <p className="text-xs text-onead-primary font-semibold mt-2">{s.responsable}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Missions (collection CMS « mission ») */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-black text-onead-primary mb-8 text-center">{tx("about.missions.title", t("missionsTitle"))}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {missions.map((m, i) => {
            const MIcon = ICON_MAP[m.icone] || Droplet;
            return (
              <div key={i} className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-6 hover-lift shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="card-pop w-11 h-11 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary shrink-0">
                    <MIcon size={20} />
                  </div>
                  <h3 className="font-bold text-onead-primary">{m.titre}</h3>
                </div>
                <RichText html={m.description} className="text-sm text-gray-500 leading-relaxed" />
              </div>
            );
          })}
        </div>
      </section>

      {/* Valeurs (collection CMS « valeur ») */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-2xl font-black text-onead-primary mb-8 text-center">{tx("about.values.title", t("valuesTitle"))}</h2>
        <div className="grid md:grid-cols-4 gap-6">
          {valeurs.map((v, i) => {
            const VIcon = ICON_MAP[v.icone] || Droplet;
            return (
              <div key={i} className="text-center bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-6 hover-lift shadow-sm">
                <VIcon className="mx-auto mb-3 text-onead-secondary" size={32} strokeWidth={2} aria-hidden="true" />
                <h3 className="font-bold text-onead-primary mb-1">{v.titre}</h3>
                <RichText html={v.description} className="text-sm text-gray-500" />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
