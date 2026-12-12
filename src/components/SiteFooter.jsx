"use client";
import { Link } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Phone, Mail, MapPin } from "lucide-react";
import { FOOTER_GROUPS, INSTITUTIONNEL_ITEMS } from "@/lib/navGroups";
import { useTx } from "@/components/PageTextsProvider";

// Réseaux sociaux : liens saisis en régie (Identité) ; icône masquée si le lien est vide.
const SOCIALS = [
  { key: "facebook", label: "Facebook ONEAD", hover: "hover:bg-blue-600", d: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" },
  { key: "linkedin", label: "LinkedIn ONEAD", hover: "hover:bg-[#0A66C2]", d: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" },
  { key: "x", label: "X (Twitter) ONEAD", hover: "hover:bg-black", d: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" },
  { key: "youtube", label: "YouTube ONEAD", hover: "hover:bg-red-600", d: "M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46A2.78 2.78 0 0 0 1.46 6.42 29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58 2.78 2.78 0 0 0 1.95 1.96C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z" },
];

export default function SiteFooter({ contact = {}, visiteurs = null, liensLegaux = [], tutelle = "", reseaux = {}, dgNom = "", presentation = "" }) {
  const t = useTranslations("Footer");
  const locale = useLocale();
  const tn = useTranslations("Nav");
  const tx = useTx();
  // Coordonnées depuis le CMS (singleton « Identité »), repli statique.
  const phone = (contact.telephones && contact.telephones[0]) || "+253 21 35 31 07";
  const email = contact.email || "oneadinfo@onead.dj";
  const address = contact.siege || t("address");
  const socials = SOCIALS.filter((s) => reseaux[s.key]).map((s) => ({ ...s, href: reseaux[s.key] }));

  return (
    <footer className="bg-gray-900 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Marque + à-propos + contact + réseaux */}
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            <div className="mb-4">
              {/* Logo officiel horizontal, version blanche pour fond sombre */}
              <img src="/brand/onead-horizontal-white.png" alt="ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti" loading="lazy" className="h-20 w-auto object-contain" />
            </div>
            {/* Présentation et nom du DG : régie (Identité, Direction Générale) */}
            <p className="text-sm leading-relaxed">{presentation || t("about")}</p>
            {dgNom ? <p className="text-xs text-gray-500 mt-3">{t("dg", { nom: dgNom })}</p> : null}

            <ul className="space-y-2.5 text-sm mt-6">
              <li className="flex items-center gap-2">
                <Phone size={14} className="flex-shrink-0" />
                <a href={`tel:${phone.replace(/\s/g, "")}`} dir="ltr" className="hover:text-white transition-colors">{phone}</a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin size={14} className="flex-shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={14} className="flex-shrink-0" />
                <a href={`mailto:${email}`} dir="ltr" className="hover:text-white transition-colors">{email}</a>
              </li>
            </ul>

            {socials.length > 0 && (
            <div className="mt-6">
              <h5 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">{t("followUs")}</h5>
              <div className="flex items-center gap-3">
                {socials.map((s) => (
                  <a
                    key={s.key}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className={`w-11 h-11 flex items-center justify-center rounded-lg bg-gray-800 ${s.hover} text-gray-400 hover:text-white transition-all duration-200`}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={s.d} /></svg>
                  </a>
                ))}
              </div>
            </div>
            )}
          </div>

          {/* Colonnes de liens = les 4 groupes de navigation */}
          {FOOTER_GROUPS.map((group) => (
            <div key={group.key}>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">{tx(`nav.groups.${group.key}`, tn(`groups.${group.key}`))}</h4>
              <ul className="space-y-2.5 text-sm">
                {group.items.filter((item) => !item.institutional).map((item) => (
                  <li key={item.key}>
                    <Link href={item.href} className="hover:text-white transition-colors">
                      {tx(`nav.items.${item.key}`, tn(`items.${item.key}.label`))}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8 space-y-5 text-xs">
          {/* Institutionnel + liens légaux */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="font-bold text-gray-500 uppercase tracking-wider">{tn("institutionnel")}</span>
              {INSTITUTIONNEL_ITEMS.map((item) => (
                <Link key={item.key} href={item.href} className="hover:text-white transition-colors">
                  {tx(`nav.items.${item.key}`, tn(`items.${item.key}.label`))}
                </Link>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {liensLegaux.map((l) => (
                <Link key={l.href} href={l.href} className="hover:text-white transition-colors">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-gray-500">
            <span dir="ltr">© {new Date().getFullYear()} {t("copyright")} {t("rights")}</span>
            {visiteurs ? (
              <span className="text-gray-400">
                {t("visitors", { count: visiteurs.total.toLocaleString(locale === "en" ? "en-US" : "fr-FR") })}
              </span>
            ) : null}
            {/* Tutelle : champ « Tutelle » de la régie (Direction Générale) */}
            {tutelle ? <span className="text-gray-600" dir="auto">{t("tutelle", { tutelle })}</span> : null}
          </div>
        </div>
      </div>
    </footer>
  );
}
