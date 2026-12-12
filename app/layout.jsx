// Layout racine transparent : <html>/<body> sont fournis par app/(frontend)/[locale]/layout.tsx.
import { SITE_URL } from "@/lib/site";

export const metadata = {
  // Origine absolue des URL canoniques, Open Graph et images (variable SITE_URL).
  metadataBase: new URL(SITE_URL),
  title: "ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti",
  description:
    "Portail officiel de l'ONEAD : eau potable, assainissement, services aux abonnés, actualités et informations sur le réseau en République de Djibouti.",
  keywords: "ONEAD, eau potable, assainissement, Djibouti, coupures, actualités, services",
  authors: [{ name: "ONEAD — République de Djibouti" }],
  openGraph: {
    title: "ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti",
    description:
      "Eau potable, assainissement, services aux abonnés et informations sur le réseau. L'eau, notre mission.",
    type: "website",
    locale: "fr_DJ",
    siteName: "ONEAD",
    images: [{ url: "/brand/onead-horizontal.png", alt: "ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "ONEAD — Office National de l'Eau et de l'Assainissement de Djibouti",
    description: "Eau potable, assainissement, services aux abonnés et informations sur le réseau. L'eau, notre mission.",
    images: ["/brand/onead-horizontal.png"],
  },
  icons: { icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/brand/onead-icon.png", sizes: "any" }], apple: "/brand/onead-icon.png" },
};

export default function RootLayout({ children }) {
  return children;
}
