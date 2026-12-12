import "../globals.css";
import type { Metadata } from "next";
import { inter } from "@/lib/fonts";

// Admin : <html>/<body> propres, hors du portail [locale] ; français uniquement, non indexé.
export const metadata: Metadata = {
  title: "Administration — ONEAD",
  description: "Administration du Portail public ONEAD.",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
