import {
  Home,
  Info,
  Target,
  Wrench,
  AlertTriangle,
  Newspaper,
  HelpCircle,
  Mail,
  Droplet,
  Landmark,
  FileText,
  FolderOpen,
  Images,
  Palette,
} from "lucide-react";

// Navigation commune au menu desktop, à l'accordéon mobile et au pied de page.
// Libellés dans le namespace i18n "Nav" (Nav.groups.<key>, Nav.items.<key>.label / .desc) ; icônes lucide-react.
// Un groupe avec `href` et sans `items` est un lien direct ; `align` fixe le bord d'ancrage du panneau.
export const NAV_GROUPS = [
  { key: "home", href: "/", icon: Home },
  {
    key: "onead",
    align: "start",
    items: [
      { key: "apropos", href: "/a-propos", icon: Info },
      { key: "projets", href: "/projets", icon: Target },
      { key: "gouvernance", href: "/gouvernance", icon: Landmark, institutional: true },
      { key: "marches", href: "/marches-publics", icon: FileText, institutional: true },
      { key: "publications", href: "/publications", icon: FolderOpen, institutional: true },
      { key: "medias", href: "/medias", icon: Images, institutional: true },
      { key: "identite", href: "/kit-media", icon: Palette, institutional: true },
    ],
  },
  {
    key: "services",
    align: "start",
    items: [
      { key: "services", href: "/services", icon: Wrench },
    ],
  },
  {
    key: "inforeseau",
    align: "start",
    items: [
      { key: "coupures", href: "/info-reseau", icon: AlertTriangle },
      { key: "actualites", href: "/actualites", icon: Newspaper },
    ],
  },
  {
    key: "aide",
    align: "end",
    items: [
      { key: "faq", href: "/faq", icon: HelpCircle },
      { key: "contact", href: "/contact", icon: Mail },
      { key: "fuite", href: "/contact", icon: Droplet },
    ],
  },
];

// Groupes affichés en colonnes dans le footer (les 4 groupes déroulants, sans Accueil).
export const FOOTER_GROUPS = NAV_GROUPS.filter((g) => g.items);

// Items institutionnels (sous le groupe « L'ONEAD ») : mis en avant à part dans le footer.
export const INSTITUTIONNEL_ITEMS = NAV_GROUPS.find((g) => g.key === "onead").items.filter((i) => i.institutional);

