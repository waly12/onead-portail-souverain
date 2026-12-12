// Traduction anglaise des données de stats.ts (mêmes clés que stats.ar.ts).
// Les helpers multilingues sont dans stats.ar.ts.

// Mois abrégés (graphiques)
export const moisEn: Record<string, string> = {
  Jan: "Jan",
  Fév: "Feb",
  Mar: "Mar",
  Avr: "Apr",
  Mai: "May",
  Juin: "Jun",
  Juil: "Jul",
  Août: "Aug",
  Sep: "Sep",
  Oct: "Oct",
  Nov: "Nov",
  Déc: "Dec",
};

// Mois longs (historique qualité)
export const moisLongEn: Record<string, string> = {
  "Avril 2026": "April 2026",
  "Mai 2026": "May 2026",
  "Juin 2026": "June 2026",
};

// Direction générale et identité
export const directionGeneraleEn = {
  directeur: "Mohamed Fouad Abdo",
  titre: "Director-General",
  tutelle: "Ministry of Agriculture, Water, Fisheries and Livestock",
};

export const identiteEn = {
  nom: "National Office for Water and Sanitation of Djibouti",
  sigle: "ONEAD",
  statut: "Public Establishment of an Industrial and Commercial nature (EPIC)",
  creation: "Law No. 145/AN/06/5th L of 1 June 2006",
  siege: "Boulevard de la République, PO Box 1914 — Djibouti",
  appMobile: "ONEAD Mobile (Play Store & App Store)",
  plan: "ONEAD 2035 — Strategic Transformation Plan",
};

// Structure organisationnelle (clé = sigle de direction)
export const structureEn: Record<string, { nom: string; role: string }> = {
  DG: { nom: "General Management", role: "Overall coordination, strategy and communication" },
  DETE: { nom: "Directorate of Technical Water Operations", role: "Operation and maintenance of drinking-water networks" },
  DETA: { nom: "Directorate of Technical Sanitation Operations", role: "Operation of sanitation networks and plants" },
  DEP: { nom: "Directorate of Studies and Projects", role: "Technical studies and infrastructure projects" },
  DC: { nom: "Commercial Directorate", role: "Customer management, billing and collection" },
  DRH: { nom: "Human Resources Directorate", role: "Staff management and training" },
  AC: { nom: "Accounting Agency", role: "Financial and accounting management" },
};

// Patrimoine : valeurs textuelles uniquement
export const patrimoineEn = {
  besoinEstime: "60,000 to 100,000 m³ per day",
  dessalementDoraleh: "45,000 m³/day (final capacity)",
  stationEpurationDouda: "80,000 population equivalent",
};

// Zones et agences (clé = nom français)
export const zonesEn: Record<string, { nom: string; agence: string }> = {
  "Djibouti-ville": { nom: "Djibouti City", agence: "Central Agency" },
  Balbala: { nom: "Balbala", agence: "Balbala Agency" },
  Arta: { nom: "Arta", agence: "Arta Agency" },
  "Ali Sabieh": { nom: "Ali Sabieh", agence: "Ali Sabieh Agency" },
  Dikhil: { nom: "Dikhil", agence: "Dikhil Agency" },
  Tadjourah: { nom: "Tadjourah", agence: "Tadjourah Agency" },
  Obock: { nom: "Obock", agence: "Obock Agency" },
};

// Lieux cités hors liste officielle
export const lieuxEn: Record<string, string> = {
  National: "Nationwide",
  Régions: "Inland regions",
  Douda: "Douda",
  Doraleh: "Doraleh",
  "Balbala Sud": "South Balbala",
};

// Statuts de projet
export const statutsEn: Record<string, string> = {
  "En cours": "In progress",
  Inaugurée: "Inaugurated",
  Opérationnelle: "Operational",
  Planifié: "Planned",
};

// Sources de financement
export const financementsEn: Record<string, string> = {
  "AFD / Union Européenne": "AFD / European Union",
  "AFD / UE": "AFD / EU",
  "Fonds Arabe (FADES) / État": "Arab Fund (AFESD) / State",
  "AFD / UE / Stéréau": "AFD / EU / Stéréau",
  "État / AFD": "State / AFD",
  "UE / État / Eiffage": "EU / State / Eiffage",
  État: "State",
};

// Projets structurants (clé = id)
export const projetsEn: Record<number, { titre: string; description: string }> = {
  1: {
    titre: "PROSPERO Programme — Strategic Support to ONEAD",
    description:
      "A comprehensive programme funded by AFD and the European Union to transform ONEAD into a model public utility. It includes the operations-assistance contract (Seureca/Veolia, OiEau, Insuco), institutional strengthening (Espelia/Artelia) and the Objectives and Performance Contract signed with the State.",
  },
  2: {
    titre: "Operations-Assistance Contract (AEX) — ONEAD's Operational Transformation",
    description:
      "A five-year operations-assistance contract launched in October 2024. Seureca/Veolia + OiEau + Insuco consortium. Remuneration is indexed to seven performance indicators (technical, financial, social and environmental). Objectives: reduce network losses, digitalise management and modernise maintenance.",
  },
  3: {
    titre: "PERRAD II — Extension of the Djibouti City Sanitation Network",
    description:
      "Laying of 20 km of collective sanitation pipes for districts 5, 6, 7 and 7bis and the Stade district (Boulaos). Connection of 30,000 people to the collective network.",
  },
  4: {
    titre: "Arab Fund Project — Phase III",
    description:
      "Third phase of the rehabilitation and extension of the Djibouti City drinking-water supply system. Strengthening of abstraction, storage and distribution facilities.",
  },
  5: {
    titre: "Douda Wastewater Treatment Plant — Phase 2",
    description:
      "Doubling of treatment capacity to 80,000 population equivalent. Reuse of treated water to irrigate more than 400 hectares of farmland.",
  },
  6: {
    titre: "Balbala Treatment Plant — 30,000 PE",
    description:
      "A plant in operation serving the Hodan 1 & 2 districts and the Luxembourg and Cheikh Osman developments. Capacity of 30,000 population equivalent. Improved sanitation coverage in Balbala.",
  },
  7: {
    titre: "Doraleh Desalination Plant — Phase 2",
    description:
      "Expansion of drinking-water production capacity through desalination to 45,000 m³/day. An 8.5 km connecting pipe (700 mm diameter) and a 5,000 m³ reservoir.",
  },
  8: {
    titre: "PEPER Project — Rural Drinking-Water Performance",
    description:
      "Improving access to drinking water across the five inland regions: rehabilitation of boreholes, extension of rural networks and strengthening of storage capacity.",
  },
  9: {
    titre: "Small Treatment Plant — 10,000 PE",
    description:
      "A small wastewater treatment plant with a capacity of 10,000 population equivalent serving areas undergoing gradual urban expansion.",
  },
  10: {
    titre: "Wastewater Collector — South Balbala",
    description:
      "Construction of a main wastewater collector in the southern sector of Balbala. Connection to the collective sanitation network to improve health conditions.",
  },
};

// Actualités et alertes (clé = id)
export const actualitesEn: Record<number, { titre: string; description: string }> = {
  1: {
    titre: "Phase 2 Inauguration — Douda Wastewater Treatment Plant",
    description:
      "Phase 2 of the Douda wastewater treatment plant has been inaugurated, doubling capacity to 80,000 population equivalent. Treated water is reused to irrigate 400 hectares.",
  },
  2: {
    titre: "PERRAD Works Launched — Districts 5, 6 and 7",
    description: "20 km of new sanitation pipes to connect 30,000 residents to the collective network in the Boulaos districts.",
  },
  3: {
    titre: "PROSPERO Programme — A Fresh Impetus for ONEAD",
    description:
      "The PROSPERO programme, funded by AFD and the European Union, supports ONEAD's transformation through the operations-assistance contract (Veolia/Seureca), institutional strengthening (Espelia) and seven performance indicators.",
  },
  4: {
    titre: "Balbala Treatment Plant — Now in Service",
    description: "The new Balbala plant is now operational, serving the Hodan 1 & 2 districts and the Luxembourg and Cheikh Osman developments.",
  },
  5: {
    titre: "Operations-Assistance Contract — ONEAD's Transformation",
    description: "Launch of the five-year support programme by Seureca/Veolia to modernise ONEAD. Aim: improve overall performance and digitalise the service.",
  },
  6: {
    titre: "Director-General Mohamed Fouad Abdo — Commander of the Order of 27 June",
    description:
      "ONEAD's Director-General, Mr Mohamed Fouad Abdo, has been elevated to the rank of Commander of the National Order of 27 June in recognition of his commitment.",
  },
  7: {
    titre: "Doraleh Desalination Plant — Expansion Under Way",
    description: "Phase 2 of the desalination plant targets a final capacity of 45,000 m³/day to strengthen the country's water independence.",
  },
  8: {
    titre: "Network Maintenance — Balbala, District 7",
    description:
      "Preventive maintenance works on the drinking-water distribution network in District 7 of Balbala. Water outage scheduled from 6 a.m. to 12 p.m.",
  },
  9: {
    titre: "Scheduled Outage — Arta Sector",
    description: "Water outage scheduled to connect new pipes. Estimated duration: 8 hours. Water tankers will be made available to residents.",
  },
  10: {
    titre: "Water Quality — June 2026 Report",
    description:
      "Bacteriological and physico-chemical test results confirm compliance with World Health Organization standards across the entire Djibouti City network.",
  },
  11: {
    titre: "Drought Alert — Water-Saving Plan Activated",
    description:
      "Faced with falling groundwater levels, ONEAD is activating its water-saving plan. Responsible use is recommended; occasional daytime restrictions may apply in some areas.",
  },
};

// Tranches de consommation
export const tranchesEn: Record<string, string> = {
  "0 — 20 m³": "0 — 20 m³",
  "20 — 40 m³": "20 — 40 m³",
  "> 40 m³": "> 40 m³",
  "0 — 50 m³": "0 — 50 m³",
  "> 50 m³": "> 50 m³",
};

// Éco-gestes (clé = id)
export const bonsGestesEn: Record<number, { titre: string; desc: string; economie: string }> = {
  1: {
    titre: "Turn off the tap",
    desc: "Don't leave the water running while brushing your teeth or lathering up. Savings: up to 12 litres per minute.",
    economie: "12 L/min",
  },
  2: {
    titre: "Shower instead of a bath",
    desc: "A 5-minute shower uses 60 litres, whereas a bath uses 150 to 200 litres.",
    economie: "100 L",
  },
  3: {
    titre: "Fix leaks",
    desc: "A dripping tap wastes up to 120 litres a day — that's 43 m³ a year.",
    economie: "43 m³/year",
  },
  4: {
    titre: "Water wisely",
    desc: "Water in the evening or early morning to limit evaporation. Use a drip irrigation system.",
    economie: "50%",
  },
  5: {
    titre: "Use a basin",
    desc: "To wash fruit and vegetables, use a basin rather than running water.",
    economie: "10 L",
  },
  6: {
    titre: "Check your meter",
    desc: "Note your meter reading in the evening and the morning. If the figure changes with no usage, you have a leak.",
    economie: "Leak detection",
  },
};
