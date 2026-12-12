// URL canonique du site (metadataBase, canoniques, sitemap, robots, Open Graph).
// Surchargée au build par la variable d'environnement SITE_URL ; défaut : https://onead.dj.
export const SITE_URL = (process.env.SITE_URL || "https://onead.dj").replace(/\/+$/, "");

