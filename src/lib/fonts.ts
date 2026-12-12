import localFont from "next/font/local";

// Police Inter auto-hébergée (.woff2 versionné, axe 100–900) : aucune requête externe,
// ni au build ni à l'exécution, ce qui rend le build déterministe.
export const inter = localFont({
  src: "../assets/fonts/InterVariable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter",
});
