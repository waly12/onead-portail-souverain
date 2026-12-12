import "../../globals.css";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";

import Script from "next/script";

import { routing } from "@/i18n/routing";
import { rtlLocales, type Locale } from "@/i18n/config";
import { inter } from "@/lib/fonts";

const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SRC;
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_ID;
import { DjiboutiFlagLine } from "@/components/DjiboutiFlagLine";
import ArabicDigits from "@/components/ArabicDigits";

// Layout racine du portail (segment [locale]) : <html>/<body>, police et i18n.
// Locale lue depuis l'URL, ce qui permet le rendu statique.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// Couleur de la barre d'adresse mobile.
export const viewport = { themeColor: "#0877BE" };

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();
  const dir = rtlLocales.includes(locale as Locale) ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir} className={inter.variable}>
      <body>
        <DjiboutiFlagLine />
        {/* Chiffres arabo-indiens sur l'ensemble des pages /ar. */}
        <ArabicDigits locale={locale} />
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
        {/* Statistiques visiteurs (Umami, sans cookie) : actives seulement si configurées au build. */}
        {UMAMI_SRC && UMAMI_ID ? (
          <Script defer src={UMAMI_SRC} data-website-id={UMAMI_ID} strategy="afterInteractive" />
        ) : null}
      </body>
    </html>
  );
}
