"use client";
import { useTranslations, useLocale } from "next-intl";
import { Download, Printer, Palette, Type, ShieldCheck, Image as ImageIcon } from "lucide-react";

// Kit média / identité visuelle : page statique (logos officiels téléchargeables, palette, typographie, usages).
const LOGOS = [
  { file: "onead-horizontal", key: "horizontal" },
  { file: "onead-vertical", key: "vertical" },
  { file: "onead-icon", key: "icon" },
];
const TONES = [
  { suffix: "", key: "color", dark: false },
  { suffix: "-white", key: "white", dark: true },
  { suffix: "-black", key: "black", dark: false },
];
const PALETTE = [
  { hex: "#0877BE", roleKey: "roleBlue" },
  { hex: "#065A91", roleKey: "roleBlueDark" },
  { hex: "#2BA6E0", roleKey: "roleAzur" },
  { hex: "#55B72C", roleKey: "roleGreen" },
  { hex: "#367C1A", roleKey: "roleGreenDark" },
  { hex: "#0a1628", roleKey: "roleNavy" },
];

export default function KitMedia() {
  const t = useTranslations("KitMedia");
  const locale = useLocale();
  const rtl = locale === "ar";

  return (
    <div dir={rtl ? "rtl" : "ltr"}>
      {/* Hero */}
      <section className="gradient-hero text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium mb-4 backdrop-blur-sm">
            <Palette size={14} /> {t("heroBadge")}
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-3">{t("heroTitle")}</h1>
          <p className="text-white/70 max-w-2xl text-lg">{t("heroSubtitle")}</p>
          <button
            onClick={() => window.print()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/25"
          >
            <Printer size={16} /> {t("print")}
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-14">
        {/* Logos */}
        <section>
          <h2 className="mb-1 flex items-center gap-2 text-xl font-black text-onead-primary">
            <ImageIcon size={20} /> {t("logosTitle")}
          </h2>
          <p className="text-sm text-gray-500 mb-6 max-w-2xl">{t("logosHint")}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {LOGOS.map((logo) =>
              TONES.map((tone) => {
                const src = `/brand/${logo.file}${tone.suffix}.png`;
                const dl = `ONEAD-${logo.key}-${tone.key}.png`;
                return (
                  <div
                    key={src}
                    className="rounded-2xl border border-onead-secondary/40 bg-white shadow-sm overflow-hidden flex flex-col"
                  >
                    <div className={`flex items-center justify-center h-36 p-6 ${tone.dark ? "bg-onead-dark" : "bg-[linear-gradient(180deg,#edf8ff_0%,#ffffff_60%,#f4fbff_100%)]"}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`ONEAD ${t(logo.key)} ${t(tone.key)}`} className="max-h-full max-w-full object-contain" />
                    </div>
                    <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-gray-100">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-onead-primary truncate">{t(logo.key)}</p>
                        <p className="text-xs text-gray-500">{t(tone.key)} · PNG</p>
                      </div>
                      <a
                        href={src}
                        download={dl}
                        aria-label={`${t("download")} — ${t(logo.key)} ${t(tone.key)}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-onead-primary/10 px-3 py-2 text-xs font-bold text-onead-primary transition-colors hover:bg-onead-primary/15 shrink-0"
                      >
                        <Download size={14} /> {t("download")}
                      </a>
                    </div>
                  </div>
                );
              }),
            )}
          </div>
        </section>

        {/* Couleurs */}
        <section>
          <h2 className="mb-1 flex items-center gap-2 text-xl font-black text-onead-primary">
            <Palette size={20} /> {t("colorsTitle")}
          </h2>
          <p className="text-sm text-gray-500 mb-6 max-w-2xl">{t("colorsHint")}</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {PALETTE.map((c) => (
              <div key={c.hex} className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
                <div className="h-24" style={{ backgroundColor: c.hex }} />
                <div className="p-3">
                  <p className="text-sm font-black text-onead-primary tabular-nums uppercase" dir="ltr">{c.hex}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{t(c.roleKey)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Typographie */}
        <section>
          <h2 className="mb-1 flex items-center gap-2 text-xl font-black text-onead-primary">
            <Type size={20} /> {t("typoTitle")}
          </h2>
          <p className="text-sm text-gray-500 mb-6 max-w-2xl">{t("typoBody")}</p>
          <div className="rounded-2xl border border-onead-secondary/40 bg-white shadow-sm p-6 sm:p-8">
            <p className="text-5xl font-black text-onead-primary tracking-tight">Inter</p>
            <p className="text-lg text-gray-700 mt-2">ONEAD — L'eau, notre mission.</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-onead-primary" dir="ltr">
              <span className="text-xl font-light">Aa</span>
              <span className="text-xl font-normal">Aa</span>
              <span className="text-xl font-semibold">Aa</span>
              <span className="text-xl font-bold">Aa</span>
              <span className="text-xl font-black">Aa</span>
              <span className="self-center text-xs text-gray-400">100 · 400 · 600 · 700 · 900</span>
            </div>
          </div>
        </section>

        {/* Usages */}
        <section>
          <h2 className="mb-6 flex items-center gap-2 text-xl font-black text-onead-primary">
            <ShieldCheck size={20} /> {t("usageTitle")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-onead-primary/10 text-sm font-black text-onead-primary">{n}</span>
                <p className="text-sm text-gray-700">{t(`usage${n}`)}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-gray-400 max-w-2xl">{t("note")}</p>
        </section>
      </div>
    </div>
  );
}
