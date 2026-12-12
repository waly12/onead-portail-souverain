// Traduction arabe des données de stats.ts (source unique, en français).
// Seul le texte est traduit, indexé par clé stable (id, ou `nom` pour les zones) ;
// une entrée non traduite retombe automatiquement sur le français.

import {
  moisEn,
  moisLongEn,
  directionGeneraleEn,
  identiteEn,
  structureEn,
  patrimoineEn,
  zonesEn,
  lieuxEn,
  statutsEn,
  financementsEn,
  projetsEn,
  actualitesEn,
  tranchesEn,
  bonsGestesEn,
} from "./stats.en";

export type Locale = "fr" | "ar" | "en";

// Mois abrégés (graphiques)
const moisAr: Record<string, string> = {
  Jan: "يناير",
  Fév: "فبراير",
  Mar: "مارس",
  Avr: "أبريل",
  Mai: "مايو",
  Juin: "يونيو",
  Juil: "يوليو",
  Août: "أغسطس",
  Sep: "سبتمبر",
  Oct: "أكتوبر",
  Nov: "نوفمبر",
  Déc: "ديسمبر",
};

// Mois longs (historique qualité)
const moisLongAr: Record<string, string> = {
  "Avril 2026": "أبريل 2026",
  "Mai 2026": "مايو 2026",
  "Juin 2026": "يونيو 2026",
};

// Direction générale et identité
export const directionGeneraleAr = {
  directeur: "محمد فؤاد عبدو",
  titre: "المدير العام",
  tutelle: "وزارة الفلاحة والمياه والصيد البحري والثروة الحيوانية",
};

export const identiteAr = {
  nom: "المكتب الوطني للمياه والتطهير بجيبوتي",
  sigle: "أونياد",
  statut: "مؤسسة عمومية ذات طابع صناعي وتجاري",
  creation: "القانون رقم 145/AN/06/5 بتاريخ 1 يونيو 2006",
  siege: "شارع الجمهورية، ص.ب 1914 — جيبوتي",
  appMobile: "تطبيق أونياد (Play Store و App Store)",
  plan: "أونياد 2035 — خطة التحول الاستراتيجي",
};

// Structure organisationnelle (clé = sigle de direction)
export const structureAr: Record<string, { nom: string; role: string }> = {
  DG: { nom: "الإدارة العامة", role: "التنسيق العام والاستراتيجية والتواصل" },
  DETE: { nom: "مديرية الاستغلال التقني للمياه", role: "استغلال وصيانة شبكات مياه الشرب" },
  DETA: { nom: "مديرية الاستغلال التقني للتطهير", role: "استغلال شبكات ومحطات التطهير" },
  DEP: { nom: "مديرية الدراسات والمشاريع", role: "الدراسات التقنية ومشاريع البنية التحتية" },
  DC: { nom: "المديرية التجارية", role: "تدبير الزبناء والفوترة والتحصيل" },
  DRH: { nom: "مديرية الموارد البشرية", role: "تدبير الموظفين والتكوين" },
  AC: { nom: "الوكالة المحاسبية", role: "التدبير المالي والمحاسبي" },
};

// Patrimoine : valeurs textuelles uniquement
export const patrimoineAr = {
  besoinEstime: "من 60 000 إلى 100 000 م³ يوميًا",
  dessalementDoraleh: "45 000 م³ يوميًا (القدرة النهائية)",
  stationEpurationDouda: "80 000 معادل-ساكن",
};

// Zones et agences (clé = nom français)
export const zonesAr: Record<string, { nom: string; agence: string }> = {
  "Djibouti-ville": { nom: "مدينة جيبوتي", agence: "الوكالة المركزية" },
  Balbala: { nom: "بلبلا", agence: "وكالة بلبلا" },
  Arta: { nom: "عرتا", agence: "وكالة عرتا" },
  "Ali Sabieh": { nom: "علي صبيح", agence: "وكالة علي صبيح" },
  Dikhil: { nom: "دخيل", agence: "وكالة دخيل" },
  Tadjourah: { nom: "تاجورة", agence: "وكالة تاجورة" },
  Obock: { nom: "أوبوك", agence: "وكالة أوبوك" },
};

// Lieux cités hors liste officielle (projets et actualités)
const lieuxAr: Record<string, string> = {
  National: "على الصعيد الوطني",
  Régions: "المناطق الداخلية",
  Douda: "دودا",
  Doraleh: "دوراليه",
  "Balbala Sud": "بلبلا الجنوبية",
};

// Statuts de projet
export const statutsAr: Record<string, string> = {
  "En cours": "قيد الإنجاز",
  Inaugurée: "تم تدشينه",
  Opérationnelle: "قيد الاستغلال",
  Planifié: "مبرمج",
};

// Sources de financement
export const financementsAr: Record<string, string> = {
  "AFD / Union Européenne": "الوكالة الفرنسية للتنمية / الاتحاد الأوروبي",
  "AFD / UE": "الوكالة الفرنسية للتنمية / الاتحاد الأوروبي",
  "Fonds Arabe (FADES) / État": "الصندوق العربي للإنماء (فادس) / الدولة",
  "AFD / UE / Stéréau": "الوكالة الفرنسية للتنمية / الاتحاد الأوروبي / Stéréau",
  "État / AFD": "الدولة / الوكالة الفرنسية للتنمية",
  "UE / État / Eiffage": "الاتحاد الأوروبي / الدولة / Eiffage",
  État: "الدولة",
};

// Projets structurants (clé = id)
export const projetsAr: Record<number, { titre: string; description: string }> = {
  1: {
    titre: "برنامج بروسبيرو — الدعم الاستراتيجي لأونياد",
    description:
      "برنامج شامل بتمويل من الوكالة الفرنسية للتنمية والاتحاد الأوروبي يهدف إلى تحويل أونياد إلى مؤسسة عمومية نموذجية. يشمل عقد المساعدة على الاستغلال (Seureca/Veolia، المكتب الدولي للمياه، Insuco)، والتقوية المؤسساتية (Espelia/Artelia)، وعقد الأهداف والأداء المبرم مع الدولة.",
  },
  2: {
    titre: "عقد المساعدة على الاستغلال — التحول العملياتي لأونياد",
    description:
      "عقد مساعد على الاستغلال لمدة 5 سنوات، انطلق في أكتوبر 2024. تجمّع Seureca/Veolia والمكتب الدولي للمياه وInsuco. الأجر مرتبط بسبعة معايير للأداء (تقنية ومالية واجتماعية وبيئية). الأهداف: تقليص ضياعات الشبكة، ورقمنة التدبير، وتحديث الصيانة.",
  },
  3: {
    titre: "بيراد 2 — توسيع شبكة التطهير بمدينة جيبوتي",
    description:
      "مدّ 20 كلم من قنوات التطهير الجماعي لفائدة الأحياء 5 و6 و7 و7 مكرر وحي الملعب (بولاوس). ربط 30 000 نسمة بالشبكة الجماعية.",
  },
  4: {
    titre: "مشروع الصندوق العربي — المرحلة الثالثة",
    description:
      "المرحلة الثالثة من إعادة تأهيل وتوسيع منظومة التزويد بمياه الشرب بمدينة جيبوتي. تقوية بنيات الالتقاط والتخزين والتوزيع.",
  },
  5: {
    titre: "محطة تصفية المياه العادمة بدودا — المرحلة الثانية",
    description:
      "مضاعفة القدرة على المعالجة لتبلغ 80 000 معادل-ساكن. إعادة استعمال المياه المعالَجة لسقي أزيد من 400 هكتار من الأراضي الفلاحية.",
  },
  6: {
    titre: "محطة تصفية بلبلا — 30 000 معادل-ساكن",
    description:
      "محطة قيد الاستغلال تخدم حيّي هودان 1 و2، وتجزئتي لوكسمبورغ والشيخ عثمان. قدرة 30 000 معادل-ساكن. تحسين تغطية التطهير ببلبلا.",
  },
  7: {
    titre: "محطة تحلية المياه بدوراليه — المرحلة الثانية",
    description:
      "توسيع القدرة الإنتاجية لمياه الشرب بالتحلية لتبلغ 45 000 م³ يوميًا. قناة ربط بطول 8,5 كلم (قطر 700 ملم) وخزان بسعة 5 000 م³.",
  },
  8: {
    titre: "مشروع بيبير — أداء مياه الشرب بالمناطق",
    description:
      "تحسين الولوج إلى مياه الشرب بالمناطق الداخلية الخمس: إعادة تأهيل الآبار، وتوسيع الشبكات القروية، وتقوية قدرات التخزين.",
  },
  9: {
    titre: "محطة تصفية صغرى — 10 000 معادل-ساكن",
    description:
      "محطة صغرى لتصفية المياه العادمة بقدرة 10 000 معادل-ساكن لفائدة المناطق ذات التوسع العمراني التدريجي.",
  },
  10: {
    titre: "مجمّع المياه العادمة — بلبلا الجنوبية",
    description:
      "إنجاز مجمّع رئيسي للمياه العادمة بالقطاع الجنوبي لبلبلا. الربط بشبكة التطهير الجماعي لتحسين الظروف الصحية.",
  },
};

// Actualités et alertes (clé = id)
export const actualitesAr: Record<number, { titre: string; description: string }> = {
  1: {
    titre: "تدشين المرحلة الثانية — محطة تصفية المياه العادمة بدودا",
    description:
      "تم تدشين المرحلة الثانية من محطة تصفية المياه العادمة بدودا، ما ضاعف القدرة لتبلغ 80 000 معادل-ساكن. تُعاد المياه المعالَجة لاستعمالها في سقي 400 هكتار.",
  },
  2: {
    titre: "انطلاق أشغال بيراد — الأحياء 5 و6 و7",
    description:
      "20 كلم من قنوات التطهير الجديدة لربط 30 000 نسمة بالشبكة الجماعية بأحياء بولاوس.",
  },
  3: {
    titre: "برنامج بروسبيرو — نفَس جديد لأونياد",
    description:
      "يواكب برنامج بروسبيرو، المموَّل من الوكالة الفرنسية للتنمية والاتحاد الأوروبي، تحوّل أونياد عبر عقد المساعدة على الاستغلال (Veolia/Seureca)، والتقوية المؤسساتية (Espelia)، وسبعة مؤشرات للأداء.",
  },
  4: {
    titre: "محطة تصفية بلبلا — دخلت الخدمة",
    description:
      "أصبحت محطة بلبلا الجديدة قيد الاستغلال، وهي تخدم حيّي هودان 1 و2 وتجزئتي لوكسمبورغ والشيخ عثمان.",
  },
  5: {
    titre: "عقد المساعدة على الاستغلال — تحوّل أونياد",
    description:
      "انطلاق البرنامج الخماسي للمواكبة من طرف Seureca/Veolia لتحديث أونياد. الهدف: تحسين الأداء العام ورقمنة الخدمة.",
  },
  6: {
    titre: "المدير العام محمد فؤاد عبدو — قائد في وسام 27 يونيو",
    description:
      "رُقّي المدير العام لأونياد، السيد محمد فؤاد عبدو، إلى رتبة قائد في وسام 27 يونيو الوطني تقديرًا لالتزامه.",
  },
  7: {
    titre: "محطة تحلية المياه بدوراليه — التوسعة جارية",
    description:
      "تستهدف المرحلة الثانية من محطة التحلية قدرة نهائية تبلغ 45 000 م³ يوميًا لتعزيز الاستقلال المائي للبلاد.",
  },
  8: {
    titre: "صيانة الشبكة — بلبلا، الحي 7",
    description:
      "أشغال صيانة وقائية على شبكة توزيع مياه الشرب بالحي 7 ببلبلا. انقطاع في الماء مبرمج من الساعة 6 صباحًا إلى الساعة 12 زوالًا.",
  },
  9: {
    titre: "انقطاع مبرمج — قطاع عرتا",
    description:
      "انقطاع مبرمج في الماء لربط قنوات جديدة. المدة المقدَّرة: 8 ساعات. سيتم وضع صهاريج لنقل الماء رهن إشارة السكان.",
  },
  10: {
    titre: "جودة المياه — تقرير يونيو 2026",
    description:
      "تؤكد نتائج التحاليل البكتريولوجية والفيزيوكيميائية المطابقة لمعايير منظمة الصحة العالمية على مجموع شبكة مدينة جيبوتي.",
  },
  11: {
    titre: "تنبيه جفاف — تفعيل خطة الاقتصاد في الماء",
    description:
      "أمام تراجع مستوى الفرشة المائية، يفعّل أونياد خطته للاقتصاد في الماء. يُوصى بالاستعمال المسؤول؛ ومن الممكن فرض قيود ظرفية خلال النهار ببعض القطاعات.",
  },
};

// Tranches de consommation
const tranchesAr: Record<string, string> = {
  "0 — 20 m³": "0 — 20 م³",
  "20 — 40 m³": "20 — 40 م³",
  "> 40 m³": "أكثر من 40 م³",
  "0 — 50 m³": "0 — 50 م³",
  "> 50 m³": "أكثر من 50 م³",
};

// Éco-gestes (clé = id)
export const bonsGestesAr: Record<number, { titre: string; desc: string; economie: string }> = {
  1: {
    titre: "أغلقوا الصنبور",
    desc: "لا تتركوا الماء يجري أثناء تنظيف الأسنان أو التصبّن. التوفير: إلى غاية 12 لترًا في الدقيقة.",
    economie: "12 لتر/دقيقة",
  },
  2: {
    titre: "الدُّش بدل الحمّام",
    desc: "دُشّ لمدة 5 دقائق يستهلك 60 لترًا، بينما يستهلك الحمّام من 150 إلى 200 لتر.",
    economie: "100 لتر",
  },
  3: {
    titre: "أصلحوا التسربات",
    desc: "صنبور يقطر يهدر إلى غاية 120 لترًا يوميًا، أي 43 م³ في السنة.",
    economie: "43 م³/سنة",
  },
  4: {
    titre: "اسقوا بذكاء",
    desc: "اسقوا مساءً أو باكرًا صباحًا للحدّ من التبخر. استعملوا نظام السقي بالتنقيط.",
    economie: "50%",
  },
  5: {
    titre: "استعملوا إناءً",
    desc: "لغسل الفواكه والخضر، استعملوا إناءً بدل الماء الجاري.",
    economie: "10 لترات",
  },
  6: {
    titre: "راقبوا عدادكم",
    desc: "سجّلوا قراءة العداد مساءً وصباحًا. إذا تغيّر الرقم دون استهلاك، فلديكم تسرّب.",
    economie: "كشف التسرب",
  },
};

// Helpers multilingues : les vues passent la table AR ; pour 'en', le registre ci-dessous
// renvoie la table EN équivalente, pour 'fr' la donnée d'origine.

// Registre par identité d'objet : table AR → table EN.
const EN_OF = new Map<object, object>([
  [moisAr, moisEn],
  [moisLongAr, moisLongEn],
  [directionGeneraleAr, directionGeneraleEn],
  [identiteAr, identiteEn],
  [structureAr, structureEn],
  [patrimoineAr, patrimoineEn],
  [zonesAr, zonesEn],
  [lieuxAr, lieuxEn],
  [statutsAr, statutsEn],
  [financementsAr, financementsEn],
  [projetsAr, projetsEn],
  [actualitesAr, actualitesEn],
  [tranchesAr, tranchesEn],
  [bonsGestesAr, bonsGestesEn],
]);

// Table effective selon la locale (à n'appeler que si locale ≠ 'fr').
function pick<T extends object>(table: T, locale: Locale): T {
  return locale === "en" ? ((EN_OF.get(table) as T | undefined) ?? table) : table;
}

/** Traduit une valeur via une table, avec repli sur la valeur d'origine. */
export const tr = (table: Record<string, string>, value: string, locale: Locale): string =>
  locale === "fr" ? value : pick(table, locale)[value] ?? value;

/** Fusionne un objet avec sa traduction indexée par id (repli : objet FR). */
export function withAr<T extends { id: number }>(
  items: T[],
  table: Record<number, Partial<T>>,
  locale: Locale,
): T[] {
  if (locale === "fr") return items;
  const t = pick(table, locale);
  return items.map((item) => ({ ...item, ...(t[item.id] ?? {}) }));
}

/** Fusionne un objet plat avec sa traduction (identité, direction générale, patrimoine…). */
export function merge<T extends object>(base: T, table: Partial<T>, locale: Locale): T {
  if (locale === "fr") return base;
  return { ...base, ...(pick(table, locale) as Partial<T>) };
}

/** Traduit un nom de zone ou de lieu (projets et actualités citent les deux). */
export const localizeLieu = (value: string, locale: Locale): string => {
  if (locale === "fr") return value;
  const zonesT = locale === "en" ? zonesEn : zonesAr;
  const lieuxT = locale === "en" ? lieuxEn : lieuxAr;
  return zonesT[value]?.nom ?? lieuxT[value] ?? value;
};

/** Traduit le nom d'agence d'une zone (clé = nom FR de la zone), repli sur le libellé FR. */
export const localizeAgence = (frZoneNom: string, frAgence: string, locale: Locale): string => {
  if (locale === "fr") return frAgence;
  const zonesT = locale === "en" ? zonesEn : zonesAr;
  return zonesT[frZoneNom]?.agence ?? frAgence;
};
