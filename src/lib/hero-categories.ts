// Badges « À la une ». Pour en ajouter un, ajouter une entrée ici (fr, ar, en).
// La base stocke le libellé FR ; localizeCategorie le traduit, une valeur hors liste s'affiche telle quelle.
export const HERO_CATEGORIES: { fr: string; ar: string; en: string }[] = [
  { fr: "Visite", ar: "زيارة", en: "Visit" },
  { fr: "Événement", ar: "فعالية", en: "Event" },
  { fr: "Inauguration", ar: "تدشين", en: "Inauguration" },
  { fr: "Forum", ar: "منتدى", en: "Forum" },
  { fr: "Projet", ar: "مشروع", en: "Project" },
  { fr: "Qualité", ar: "الجودة", en: "Quality" },
  { fr: "Institutionnel", ar: "مؤسساتي", en: "Institutional" },
  { fr: "Maintenance", ar: "صيانة", en: "Maintenance" },
  { fr: "Coupure", ar: "انقطاع", en: "Outage" },
  { fr: "Alerte", ar: "تنبيه", en: "Alert" },
];

export const localizeCategorie = (fr: string, locale: string): string => {
  if (!fr) return "";
  const c = HERO_CATEGORIES.find((x) => x.fr === fr);
  if (!c) return fr;
  return (c as Record<string, string>)[locale] || c.fr;
};
