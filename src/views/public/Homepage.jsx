"use client";
import { Link } from "@/lib/router-compat";
import { Droplet, CreditCard, UserPlus, AlertTriangle, ClipboardList, Waves, MapPin, ArrowRight, ChevronRight, Phone, Leaf, Wrench, Sun, Gauge, Container, Waypoints, Droplets, Users, FlaskConical, Headset, Mail, BarChart3 } from "lucide-react";
import { actualiteTypeColors } from "../../data/stats";
import { useEffect, useState, useRef } from "react";
import { useTranslations, useLocale } from "next-intl";
import { useDir } from "@/i18n/useDir";
import { useTx } from "@/components/PageTextsProvider";
import { L } from "@/i18n/arabic";
import EspaceClientCta, { ClientAreaLabel, useEspaceClient } from "@/components/EspaceClientCta";
import HeroActualites from "@/components/HeroActualites";
import RichText, { excerpt } from "@/components/RichText";
import DgAvatar from "@/components/DgAvatar";

function Counter({ end, suffix = "", duration = 2000, locale = "fr" }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const numEnd = typeof end === 'string' ? parseFloat(end.replace(/[^0-9.]/g, '')) : end;
        const step = numEnd / (duration / 16);
        let current = 0;
        const timer = setInterval(() => {
          current += step;
          if (current >= numEnd) { setCount(numEnd); clearInterval(timer); }
          else setCount(Math.round(current));
        }, 16);
      }
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, duration]);

  const fmt = (n) => {
    if (n >= 1000) return n.toLocaleString('fr-FR');
    return String(n);
  };

  return <span ref={ref} className="tabular-nums">{L(`${fmt(Math.round(count))}${suffix}`, locale)}</span>;
}

// url (https) → nouvel onglet ; sinon page interne `to` ; ni l'un ni l'autre → masqué.
function QuickAction({ icon: Icon, label, to, url }) {
  const cls = "flex flex-col items-center gap-2 px-4 py-4 rounded-2xl hover:bg-white/80 hover:shadow-md transition-all group cursor-pointer";
  const inner = (
    <>
      <div className="card-pop w-12 h-12 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary group-hover:bg-onead-primary group-hover:text-white transition-all">
        <Icon size={22} />
      </div>
      <span className="text-xs font-semibold text-onead-primary text-center leading-tight">{label}</span>
    </>
  );
  if (url) return <EspaceClientCta className={cls} url={url}>{inner}</EspaceClientCta>;
  if (!to) return null;
  return (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  );
}

const gestesIcons = { droplet: Droplet, shower: Waves, wrench: Wrench, sun: Sun, bowl: Leaf, gauge: Gauge };

// Même correspondance d'icônes que la page /services.
const SERVICE_ICONS = { droplet: Droplet, waves: Waves, "user-plus": UserPlus, flask: FlaskConical, "credit-card": CreditCard, wrench: Wrench, headset: Headset, "bar-chart": BarChart3 };

// Replis si la vue est montée sans données CMS (la page fournit toujours via loaders).
const CHIFFRES_FALLBACK = { stationsPompage: 11, reservoirsStockage: 32, reseauEauKm: 600, abonnesActifs: 57083 };
const IDENTITE_FALLBACK = {
  siege: "Boulevard de la République, BP 1914 — Djibouti",
  email: "oneadinfo@onead.dj",
  telephones: ["+253 21 35 31 07", "+253 21 35 51 14"],
  dg: { directeur: "Mohamed Fouad Abdo", titre: "Directeur Général" },
};

// Vignette flottante habillée par le texte, image entière sans recadrage ; rien si pas d'image.
function HomeThumb({ src }) {
  const [ok, setOk] = useState(true);
  if (!src || !ok) return null;
  return (
    <div className="float-start me-4 mb-2 h-20 w-20 overflow-hidden rounded-xl bg-gray-50 ring-1 ring-onead-secondary/20">
      <img src={src} alt="" loading="lazy" onError={() => setOk(false)} className="h-full w-full object-contain" />
    </div>
  );
}

// Première année (4 chiffres) trouvée dans un texte de la régie, ex. « Loi … du 1er juin 2006 » → 2006.
const annee = (v, repli) => (String(v ?? "").match(/(?:19|20)\d{2}/) || [repli])[0];

export default function Homepage({ actualites = [], chiffres = CHIFFRES_FALLBACK, bonsGestes = [], identite = IDENTITE_FALLBACK, services = [], galerie = [], presentation = "", nbZones = 0 }) {
  const t = useTranslations();
  const locale = useLocale();
  const dir = useDir();
  const tx = useTx();
  const espace = useEspaceClient();
  const rac = espace.raccourcis || {};
  const racItem = (i) => (rac.items && rac.items[i]) || {};
  const typeLabel = (type) => (t.has(`ActuDetail.typeLabels.${type}`) ? t(`ActuDetail.typeLabels.${type}`) : t("ActuDetail.typeLabels.default"));

  // Les domaines CMS arrivent déjà localisés par les loaders, repli statique compris.
  const bonsGestesL = bonsGestes;
  const servicesL = services;
  const dgL = identite.dg;

  return (
    <div>
      {/* Hero */}
      <section id="accueil" dir={dir("Hero")} className="relative overflow-hidden gradient-hero text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white/20 rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-20 w-96 h-96 bg-onead-secondary/30 rounded-full blur-3xl" />
          <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" opacity="0.3"/></pattern>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24 lg:pt-16 lg:pb-28">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-6 backdrop-blur-sm">
                <Droplet size={14} />
                {tx("home.hero.badge", t("Hero.badge"))}
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] mb-6">
                {t("Hero.titleLine1")}
                <br />
                <span className="text-onead-secondary">{t("Hero.titleAccent")}</span> {t("Hero.titleLine2")}
              </h1>
              <p className="text-lg text-white/70 max-w-xl mb-8 leading-relaxed">
                {tx("home.hero.subtitle", t("Hero.subtitle"))}
              </p>
              <div className="flex flex-wrap gap-4">
                <EspaceClientCta className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-white text-onead-primary hover:bg-gray-50 transition-all shadow-xl shadow-black/10">
                  <ClientAreaLabel fallback={t("Hero.clientArea")} />
                  <ChevronRight size={16} />
                </EspaceClientCta>
              </div>
            </div>
            <HeroActualites
              items={galerie}
              readMore={t("Common.readMore")}
              viewAll={t("Common.viewAllNews")}
            />
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 80V40C240 10 480 0 720 20C960 40 1200 60 1440 30V80H0Z" fill="#F7FAFC"/>
          </svg>
        </div>
      </section>

      {/* Accès rapides */}
      <section dir={dir("QuickActions")} className="relative -mt-4 z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl shadow-xl shadow-gray-200/50 py-4 px-6">
          <div className="flex items-center gap-2 mb-3 text-sm font-bold text-onead-primary">
            <span>{rac.titre || tx("home.quickactions.heading", t("QuickActions.heading"))}</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {/* Abonnement : toujours vers Contact, un futur abonné n'a pas encore de compte. */}
            <QuickAction icon={UserPlus} label={racItem(0).label || t("QuickActions.subscribe")} to="/contact" />
            <QuickAction icon={AlertTriangle} label={racItem(1).label || t("QuickActions.reportLeak")} url={racItem(1).url} to="/contact" />
            <QuickAction icon={ClipboardList} label={racItem(2).label || t("QuickActions.trackRequest")} url={racItem(2).url || espace.cta?.url} />
          </div>
        </div>
      </section>

      {/* Chiffres clés */}
      <section dir={dir("Chiffres")} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-onead-primary tracking-tight mb-3">{tx("home.chiffres.title", t("Chiffres.title"))}</h2>
          <p className="text-gray-500 max-w-xl mx-auto">{tx("home.chiffres.subtitle", t("Chiffres.subtitle"))}</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { value: chiffres.stationsPompage, suffix: "", label: t("Chiffres.stationsPompage"), icon: Gauge },
            { value: chiffres.reservoirsStockage, suffix: "", label: t("Chiffres.reservoirs"), icon: Container },
            { value: chiffres.reseauEauKm, suffix: "+ km", label: t("Chiffres.reseauEau"), icon: Waypoints },
            { value: chiffres.abonnesActifs, suffix: "", label: t("Chiffres.abonnes"), icon: Users },
          ].map((s, i) => (
            <div key={i} className={`bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl p-5 text-center hover-lift shadow-sm animate-fade-in-up stagger-${i + 1}`}>
              <div className="card-pop w-10 h-10 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary mx-auto mb-3">
                <s.icon size={20} />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-onead-primary tabular-nums">
                <Counter end={s.value} suffix={s.suffix} locale={locale} />
              </div>
              <div className="text-xs text-gray-500 font-medium mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* À propos */}
      <section id="a-propos" dir={dir("APropos")} className="bg-white py-14 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div className="relative rounded-2xl border border-onead-secondary/40 bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] p-6 sm:p-8 pt-8 sm:pt-9 shadow-md transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:shadow-lg">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-onead-primary text-white text-xs font-bold uppercase tracking-wider shadow-sm whitespace-nowrap">
                <Droplet size={13} /> {tx("home.apropos.badge", t("APropos.badge"))}
              </div>
              <h2 className="text-3xl font-black text-onead-primary tracking-tight mb-4">{tx("home.apropos.title", t("APropos.title"))}</h2>
              {presentation ? (
                <RichText html={presentation} className="text-gray-500 leading-relaxed mb-6" />
              ) : (
                <>
                  <p className="text-gray-500 leading-relaxed mb-4">
                    {t("APropos.p1")}
                  </p>
                  <p className="text-gray-500 leading-relaxed mb-6">
                    {t("APropos.p2")}
                  </p>
                </>
              )}
              <div className="mt-6 flex items-center gap-4 border-t border-gray-100 pt-5">
                <DgAvatar nom={dgL.directeur} photo={dgL.photo} />
                <div>
                  <div className="text-sm font-bold text-onead-primary">{dgL.directeur}</div>
                  <div className="text-xs text-gray-500">{dgL.titre}</div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                // Régie : Identité (création, plan), Zones & agences (nombre), Chiffres clés (réseau).
                { k: annee(identite.creation, "2006"), v: t("APropos.facts.creation") },
                { k: String(nbZones || 7), v: t("APropos.facts.regions") },
                { k: `${chiffres.reseauEauKm ?? 600}+ km`, v: t("APropos.facts.reseau") },
                { k: annee(identite.plan, "2035"), v: t("APropos.facts.plan") },
              ].map((f, i) => (
                <div key={i} className="bg-gradient-to-br from-onead-primary/5 to-onead-secondary/5 border border-onead-secondary/40 rounded-2xl p-6 text-center hover-lift">
                  <div className="text-2xl font-black text-onead-primary">{L(f.k, locale)}</div>
                  <div className="text-xs text-gray-500 font-medium mt-1">{f.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" dir={dir("Services")} className="bg-white py-14 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-onead-primary tracking-tight mb-3">{tx("home.services.title", t("Services.title"))}</h2>
            <p className="text-gray-500 max-w-xl mx-auto">{tx("home.services.subtitle", t("Services.subtitle"))}</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {servicesL.slice(0, 6).map((s, i) => {
              const Icon = SERVICE_ICONS[s.icone] || Droplet;
              return (
                <Link to="/services" key={i} className="group block bg-gray-50 hover:bg-onead-primary border border-onead-secondary/40 hover:border-onead-primary rounded-2xl p-6 transition-all duration-300 cursor-pointer hover-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary focus-visible:ring-offset-2">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="card-pop w-12 h-12 rounded-xl bg-onead-secondary/10 group-hover:bg-white/20 flex items-center justify-center text-onead-secondary group-hover:text-white shrink-0 transition-all">
                      <Icon size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-onead-primary group-hover:text-white transition-colors">{s.titre}</h3>
                  </div>
                  <p className="text-sm text-gray-500 group-hover:text-white/70 leading-relaxed transition-colors line-clamp-3">{excerpt(s.description)}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bons gestes */}
      <section dir={dir("BonsGestes")} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-black text-onead-green-dark tracking-tight mb-3">{tx("home.bonsgestes.title", t("BonsGestes.title"))}</h2>
          <p className="text-gray-500 max-w-xl mx-auto">{tx("home.bonsgestes.subtitle", t("BonsGestes.subtitle"))}</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {bonsGestesL.map((g, i) => {
            const Icon = gestesIcons[g.icone] || Droplet;
            return (
              <div key={g.id} className={`bg-onead-green-50 border border-onead-green/30 rounded-2xl p-6 hover-lift shadow-sm animate-fade-in-up stagger-${Math.min(i + 1, 6)}`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="card-pop w-10 h-10 rounded-xl bg-onead-green-100 flex items-center justify-center text-onead-green-dark">
                    <Icon size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-onead-green-dark">{g.titre}</h3>
                    <span className="text-xs text-onead-green-dark font-bold">{t("BonsGestes.economie")} {g.economie}</span>
                  </div>
                </div>
                <p className="text-sm text-gray-500 leading-relaxed">{excerpt(g.desc)}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Actualités : bloc masqué s'il n'y a aucune actualité publiée */}
      {actualites.length > 0 && (
      <section id="actualites" dir={dir("Actualites")} className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-black text-onead-primary tracking-tight mb-2">{tx("home.actualites.title", t("Actualites.title"))}</h2>
              <p className="text-gray-500">{tx("home.actualites.subtitle", t("Actualites.subtitle"))}</p>
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {actualites.slice(0, 6).map((a) => (
              <Link
                to={`/actualites/${a.id}`}
                key={a.id}
                className="block bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_20%,#ffffff_84%,#f4fbff_100%)] border border-onead-secondary/40 rounded-2xl overflow-hidden hover-lift group shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary focus-visible:ring-offset-2"
              >
                <div className="p-6 flow-root">
                  <HomeThumb src={a.image} />
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${actualiteTypeColors[a.type] || 'bg-blue-100 text-blue-700'}`}>
                      {typeLabel(a.type)}
                    </span>
                    <span className="text-xs text-gray-400">{a.date}</span>
                  </div>
                  <h3 className="text-base font-bold text-onead-primary mb-2 group-hover:text-onead-primary transition-colors">{a.titre}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed line-clamp-2">{excerpt(a.description)}</p>
                  <div className="mt-4 flex items-center gap-1 text-xs font-bold text-onead-primary">
                    {t("Common.readMore")} <ArrowRight size={12} />
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link to="/actualites" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white bg-onead-primary hover:bg-onead-primary/90 shadow-lg shadow-onead-primary/20 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary focus-visible:ring-offset-2">
              {t("Common.viewAllNews")} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      )}

      {/* Contact */}
      <section id="contact" dir={dir("Contact")} className="bg-white py-14 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-onead-primary tracking-tight mb-3">{tx("home.contact.title", t("Contact.title"))}</h2>
            <p className="text-gray-500 max-w-xl mx-auto">{tx("home.contact.subtitle", t("Contact.subtitle"))}</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gray-50 border border-onead-secondary/40 rounded-2xl p-6 text-center hover-lift">
              <div className="card-pop w-12 h-12 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary mx-auto mb-4"><Phone size={22} /></div>
              <h3 className="font-bold text-onead-primary mb-2">{t("Contact.phone")}</h3>
              {identite.telephones.map((tel) => (
                <a key={tel} href={`tel:${tel.replace(/\s/g, '')}`} className="block text-sm text-gray-500 hover:text-onead-primary transition-colors">{tel}</a>
              ))}
            </div>
            <div className="bg-gray-50 border border-onead-secondary/40 rounded-2xl p-6 text-center hover-lift">
              <div className="card-pop w-12 h-12 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary mx-auto mb-4"><Mail size={22} /></div>
              <h3 className="font-bold text-onead-primary mb-2">{t("Contact.email")}</h3>
              <a href={`mailto:${identite.email}`} className="text-sm text-gray-500 hover:text-onead-primary transition-colors">{identite.email}</a>
            </div>
            <div className="bg-gray-50 border border-onead-secondary/40 rounded-2xl p-6 text-center hover-lift">
              <div className="card-pop w-12 h-12 rounded-xl bg-onead-secondary/10 flex items-center justify-center text-onead-secondary mx-auto mb-4"><MapPin size={22} /></div>
              <h3 className="font-bold text-onead-primary mb-2">{t("Contact.siege")}</h3>
              <p className="text-sm text-gray-500">{identite.siege}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Appel à l'action final */}
      <section dir={dir("CTA")} className="gradient-hero text-white py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-black tracking-tight mb-4">{tx("home.cta.title", t("CTA.title"))}</h2>
          <p className="text-white/70 mb-8 max-w-lg mx-auto">{tx("home.cta.subtitle", t("CTA.subtitle"))}</p>
          <div className="flex flex-wrap justify-center gap-4">
            <EspaceClientCta className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-sm font-bold bg-white text-onead-primary hover:bg-gray-50 shadow-xl">
              <CreditCard size={18} /> <ClientAreaLabel fallback={t("CTA.clientArea")} />
            </EspaceClientCta>
            <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-sm font-bold bg-white/10 border border-white/20 hover:bg-white/20 backdrop-blur-sm">
              <Phone size={18} /> {t("CTA.contactUs")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

