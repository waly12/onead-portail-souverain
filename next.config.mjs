import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

// CSP : tolère les scripts/styles inline requis par Next, verrouille cadrage, objets, base-uri et formulaires.
// En développement seulement, connect-src autorise le backend local (http://localhost:*).
const localConnect = process.env.NODE_ENV === "production" ? "" : " http://localhost:* ws://localhost:*";
// Statistiques visiteurs : domaine autorisé seulement si NEXT_PUBLIC_UMAMI_SRC est défini au build.
const umami = process.env.NEXT_PUBLIC_UMAMI_SRC ? " " + new URL(process.env.NEXT_PUBLIC_UMAMI_SRC).origin : "";

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'" + umami,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self'",
  "connect-src 'self' https: wss:" + localConnect,
  "frame-src https://www.openstreetmap.org",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Racine Turbopack fixée sur ce projet (évite l'avertissement « multiple lockfiles »).
  turbopack: {
    root: import.meta.dirname,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
