"use client";
import { useEffect, useRef, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { ChevronDown, ChevronRight, Menu, X } from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { NAV_GROUPS } from "@/lib/navGroups";
import { useTx } from "@/components/PageTextsProvider";
import EspaceClientCta, { ClientAreaLabel } from "@/components/EspaceClientCta";

const pathOf = (href) => href.split("#")[0] || "/";
const isItemActive = (href, pathname) => !href.includes("#") && pathOf(href) === pathname;
const isGroupActive = (group, pathname) => group.items?.some((it) => isItemActive(it.href, pathname));

// Lien de panneau : icône + libellé + description courte.
function PanelLink({ item, t, pathname, onNavigate }) {
  const tx = useTx();
  const active = isItemActive(item.href, pathname);
  const Icon = item.icon;
  const cls = `flex items-start gap-3 rounded-xl p-3 transition-all hover-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary ${
    active ? "bg-onead-primary/8" : "hover:bg-onead-primary/5"
  }`;
  const inner = (
    <>
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-onead-secondary/10 text-onead-secondary">
        <Icon size={18} aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-bold text-onead-primary">{tx(`nav.items.${item.key}`, t(`items.${item.key}.label`))}</span>
        <span className="block text-xs leading-snug text-gray-500">{t(`items.${item.key}.desc`)}</span>
      </span>
    </>
  );
  return (
    <Link href={item.href} role="menuitem" onClick={onNavigate} aria-current={active ? "page" : undefined} className={cls}>
      {inner}
    </Link>
  );
}

// Groupe déroulant (desktop) : bouton + panneau, navigable au clavier.
function MegaGroup({ group, t, pathname, openKey, setOpenKey }) {
  const tx = useTx();
  const isOpen = openKey === group.key;
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const wantFocusFirst = useRef(false);
  const closeTimer = useRef(null);
  const panelId = `megamenu-${group.key}`;

  // Ouverture au clavier : focus sur le premier lien du panneau.
  useEffect(() => {
    if (isOpen && wantFocusFirst.current) {
      wantFocusFirst.current = false;
      panelRef.current?.querySelector("a")?.focus();
    }
  }, [isOpen]);

  // Survol : ouverture immédiate, fermeture après 120 ms, annulée si le pointeur revient sur le groupe ou son panneau.
  const open = () => {
    clearTimeout(closeTimer.current);
    setOpenKey(group.key);
  };
  const scheduleClose = () => {
    clearTimeout(closeTimer.current);
    // Ne ferme que si ce groupe est toujours ouvert, pas un autre survolé entre-temps.
    closeTimer.current = setTimeout(() => setOpenKey((k) => (k === group.key ? null : k)), 120);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  const links = () => Array.from(panelRef.current?.querySelectorAll("a") ?? []);

  function onTriggerKey(e) {
    if (["ArrowDown", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      wantFocusFirst.current = true;
      setOpenKey(group.key);
    } else if (e.key === "Escape") {
      setOpenKey(null);
    }
  }

  function onPanelKey(e) {
    const items = links();
    if (!items.length) return;
    const idx = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(idx + 1) % items.length].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1].focus();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setOpenKey(null);
      triggerRef.current?.focus();
    }
  }

  const active = isGroupActive(group, pathname);
  const twoCol = group.items.length > 5; // panneau sur 2 colonnes au-delà de 5 liens

  return (
    <div className="relative" onMouseEnter={open} onMouseLeave={scheduleClose}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setOpenKey(isOpen ? null : group.key)}
        onKeyDown={onTriggerKey}
        className={`inline-flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-onead-secondary ${
          active || isOpen ? "text-onead-primary bg-onead-primary/8" : "text-gray-600 hover:text-onead-primary hover:bg-gray-50"
        }`}
      >
        {tx(`nav.groups.${group.key}`, t(`groups.${group.key}`))}
        <ChevronDown size={15} className={`transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {isOpen && (
        // Le pt-2 transparent fait le pont de survol entre le bouton et la carte (pas de zone morte).
        <div className={`absolute top-full pt-2 ${group.align === "end" ? "end-0" : "start-0"}`}>
          <div
            id={panelId}
            ref={panelRef}
            role="menu"
            aria-label={tx(`nav.groups.${group.key}`, t(`groups.${group.key}`))}
            onKeyDown={onPanelKey}
            className={`max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-100 bg-white/95 p-2 shadow-xl shadow-gray-300/40 backdrop-blur-xl animate-fade-in-up ${
              twoCol ? "w-[38rem] grid grid-cols-2 gap-1" : "w-[19rem]"
            }`}
          >
            {group.items.map((item) => (
              <PanelLink key={item.key} item={item} t={t} pathname={pathname} onNavigate={() => setOpenKey(null)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function SiteHeader() {
  const t = useTranslations("Nav");
  const tx = useTx();
  const pathname = usePathname();
  const [openKey, setOpenKey] = useState(null); // groupe desktop ouvert
  const [mobileOpen, setMobileOpen] = useState(false);
  const [acc, setAcc] = useState(null); // groupe accordéon mobile ouvert
  const navRef = useRef(null);

  // Fermeture au clic extérieur + à Échap (desktop).
  useEffect(() => {
    function onDocClick(e) {
      if (navRef.current && !navRef.current.contains(e.target)) setOpenKey(null);
    }
    function onKey(e) {
      if (e.key === "Escape") setOpenKey(null);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  function goHome(e) {
    setMobileOpen(false);
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  return (
    <header className="bg-white/90 backdrop-blur-lg border-b border-gray-200/60 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 lg:h-28">
          <Link href="/" onClick={goHome} aria-label={t("logoAria")} className="flex min-w-0 items-center group">
            {/* Logo officiel horizontal (goutte + ONEAD + slogan) */}
            <img src="/brand/onead-horizontal.png" alt={t("orgFull")} className="h-16 lg:h-24 w-auto object-contain" />
          </Link>

          {/* Nav desktop : Accueil + groupes déroulants */}
          <nav ref={navRef} className="hidden lg:flex items-center gap-0.5" aria-label="Navigation principale">
            {NAV_GROUPS.map((group) =>
              group.items ? (
                <MegaGroup key={group.key} group={group} t={t} pathname={pathname} openKey={openKey} setOpenKey={setOpenKey} />
              ) : (
                <Link
                  key={group.key}
                  href={group.href}
                  onClick={group.key === "home" ? goHome : undefined}
                  aria-current={pathname === group.href ? "page" : undefined}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                    pathname === group.href ? "text-onead-primary bg-onead-primary/8" : "text-gray-600 hover:text-onead-primary hover:bg-gray-50"
                  }`}
                >
                  {tx(`nav.groups.${group.key}`, t(`groups.${group.key}`))}
                </Link>
              ),
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <EspaceClientCta className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-onead-primary hover:bg-onead-primary/90 transition-all shadow-lg shadow-onead-primary/25 hover:shadow-onead-primary/40">
              <ClientAreaLabel fallback={t("clientArea")} />
              <ChevronRight size={14} />
            </EspaceClientCta>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t("closeMenu") : t("openMenu")}
              className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-gray-100 text-gray-600"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Nav mobile : accordéon par groupe */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 animate-fade-in max-h-[80vh] overflow-y-auto">
          <div className="px-4 py-4 space-y-1">
            {NAV_GROUPS.map((group) =>
              group.items ? (
                <div key={group.key} className="border-b border-gray-50 last:border-0">
                  <button
                    type="button"
                    onClick={() => setAcc((k) => (k === group.key ? null : group.key))}
                    aria-expanded={acc === group.key}
                    className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-gray-800 hover:bg-gray-50"
                  >
                    {tx(`nav.groups.${group.key}`, t(`groups.${group.key}`))}
                    <ChevronDown size={16} className={`transition-transform ${acc === group.key ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  {acc === group.key && (
                    <div className="pb-2 ps-2">
                      {group.items.map((item) => {
                        const Icon = item.icon;
                        const mcls = "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-onead-primary hover:bg-onead-primary/5";
                        const minner = (
                          <>
                            <Icon size={16} className="shrink-0 text-onead-secondary" aria-hidden="true" />
                            {tx(`nav.items.${item.key}`, t(`items.${item.key}.label`))}
                          </>
                        );
                        return (
                          <Link
                            key={item.key}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            aria-current={isItemActive(item.href, pathname) ? "page" : undefined}
                            className={mcls}
                          >
                            {minner}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  key={group.key}
                  href={group.href}
                  onClick={group.key === "home" ? goHome : () => setMobileOpen(false)}
                  className="block rounded-xl px-4 py-3 text-sm font-bold text-gray-800 hover:bg-gray-50"
                >
                  {tx(`nav.groups.${group.key}`, t(`groups.${group.key}`))}
                </Link>
              ),
            )}
            <div className="pt-2"><LanguageSwitcher /></div>
            <EspaceClientCta onClick={() => setMobileOpen(false)} className="block w-full px-4 py-3 rounded-xl text-sm font-bold text-white bg-onead-primary text-center mt-2">
              <ClientAreaLabel fallback={t("clientArea")} />
            </EspaceClientCta>
          </div>
        </div>
      )}
    </header>
  );
}
