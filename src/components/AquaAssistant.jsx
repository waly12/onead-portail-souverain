"use client";
import { useState, useRef, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Send, X, ThumbsUp, ThumbsDown } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { chercher, proches } from "@/lib/assistant/moteur";

// Logo officiel ONEAD recadré sur la goutte seule.
function DropIcon({ size = 30 }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/brand/onead-icon.png" alt="" height={size} style={{ height: size, width: "auto" }} />;
}

// Envoi anonyme au journal de l'assistant (réponses données, questions sans réponse, avis).
function journal(evenement) {
  fetch("/api/assistant", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(evenement),
    keepalive: true,
  }).catch(() => {});
}

const lienExterne = (href) => /^https?:\/\//i.test(href);

// Assistant NEA : contenu et réglages saisis en régie (getAssistant).
export default function AquaAssistant({ config }) {
  const locale = useLocale();
  const t = useTranslations("Assistant");
  const reponses = config?.reponses ?? [];
  const nom = config?.nom || t("name");
  const accueil = config?.accueil || t("greeting", { nom });
  const rtl = locale === "ar";

  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([{ role: "bot", text: accueil }]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, typing, open]);

  if (!config?.actif) return null;

  const rapides = reponses.filter((r) => r.rapide);

  const repondre = (bot) => {
    setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs((m) => [...m, { role: "bot", ...bot }]); }, 450);
  };

  // Réponse d'une fiche précise.
  const donner = (r) => {
    journal({ type: "repondu", reponse: r.id, langue: locale });
    repondre({
      text: r.reponse,
      link: r.lien,
      reponseId: r.categorie === "conversation" ? null : r.id,
      proches: proches(r, reponses),
    });
  };

  // Bouton rapide, choix proposé ou question liée.
  const choisir = (r) => {
    if (typing) return;
    setMsgs((m) => [...m, { role: "user", text: r.question }]);
    donner(r);
  };

  const ask = () => {
    const text = input.trim();
    if (!text || typing) return;
    setMsgs((m) => [...m, { role: "user", text }]);
    setInput("");
    const res = chercher(text, reponses);
    if (res.type === "reponse") return donner(res.reponse);
    if (res.type === "choix") return repondre({ text: t("choice"), choix: res.choix });
    journal({ type: "sans_reponse", question: text, langue: locale });
    repondre({ text: config.repli || t("fallback") });
  };

  const voter = (i, utile) => {
    const m = msgs[i];
    if (!m?.reponseId || m.avis) return;
    journal({ type: utile ? "utile" : "inutile", reponse: m.reponseId, langue: locale });
    setMsgs((all) => all.map((x, k) => (k === i ? { ...x, avis: true } : x)));
  };

  const puce = "rounded-full border border-onead-secondary/40 bg-white px-2.5 py-1 text-[11px] font-semibold text-onead-primary transition-colors hover:border-onead-secondary hover:bg-onead-secondary/10";
  const bouton = "mt-2 inline-flex items-center gap-1 rounded-full bg-onead-secondary px-3 py-1 text-xs font-bold text-white transition-colors hover:bg-onead-primary";

  return (
    <div dir={rtl ? "rtl" : "ltr"}>
      {!open && (
        <button type="button" onClick={() => setOpen(true)} aria-label={t("open", { nom })}
          className="fixed bottom-5 end-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-xl ring-1 ring-onead-secondary/30 transition-transform hover:scale-105 motion-safe:animate-[aqua-bob_3s_ease-in-out_infinite]">
          <DropIcon size={30} />
          <span className="absolute -top-0.5 -end-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-70 motion-safe:animate-ping" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
          </span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 end-5 z-[60] flex h-[70vh] max-h-[560px] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-onead-secondary/30 bg-white shadow-2xl">
          <div className="flex items-center gap-3 bg-gradient-to-r from-onead-secondary to-onead-primary px-4 py-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95"><DropIcon size={22} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-black leading-tight">{nom}</p>
              <p className="flex items-center gap-1.5 text-[11px] text-white/80"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> {config.statut || t("online")}</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label={t("close")} className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"><X size={18} /></button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-onead-light/60 p-4" aria-live="polite">
            {msgs.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-sm ${m.role === "user" ? "bg-onead-primary text-white" : "bg-white text-gray-700 ring-1 ring-gray-100"}`}>
                  <span className="block whitespace-pre-wrap">{m.text}</span>
                  {m.link ? (
                    lienExterne(m.link.href) ? (
                      <a href={m.link.href} target="_blank" rel="noopener noreferrer" className={bouton}>
                        {m.link.label} <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <Link href={m.link.href} onClick={() => setOpen(false)} className={bouton}>
                        {m.link.label} <span aria-hidden="true">{rtl ? "←" : "→"}</span>
                      </Link>
                    )
                  ) : null}
                  {m.choix?.length ? (
                    <span className="mt-2 flex flex-col items-start gap-1.5">
                      {m.choix.map((r) => (
                        <button key={r.id} type="button" onClick={() => choisir(r)} className={`${puce} text-start`}>{r.question}</button>
                      ))}
                    </span>
                  ) : null}
                </div>
                {m.reponseId ? (
                  <div className="mt-1 flex items-center gap-1.5 px-1 text-[11px] text-gray-500">
                    {m.avis ? t("thanks") : (
                      <>
                        {t("helpful")}
                        <button type="button" onClick={() => voter(i, true)} aria-label={t("yes")} className="rounded-full p-1 hover:bg-emerald-50 hover:text-emerald-600"><ThumbsUp size={13} /></button>
                        <button type="button" onClick={() => voter(i, false)} aria-label={t("no")} className="rounded-full p-1 hover:bg-red-50 hover:text-red-600"><ThumbsDown size={13} /></button>
                      </>
                    )}
                  </div>
                ) : null}
                {m.proches?.length > 0 && i === msgs.length - 1 && !typing ? (
                  <div className="mt-2 max-w-[85%]">
                    <p className="mb-1 px-1 text-[11px] font-semibold text-gray-500">{t("related")}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {m.proches.map((r) => (
                        <button key={r.id} type="button" onClick={() => choisir(r)} className={`${puce} text-start`}>{r.question}</button>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
            {typing && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-white px-3.5 py-2.5 shadow-sm ring-1 ring-gray-100">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300 motion-safe:animate-bounce" />
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300 motion-safe:animate-bounce [animation-delay:0.15s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-gray-300 motion-safe:animate-bounce [animation-delay:0.3s]" />
                  </span>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          {rapides.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-gray-100 bg-white px-3 py-2">
              {rapides.map((r) => (
                <button key={r.id} type="button" onClick={() => choisir(r)} className={puce}>{r.rapide}</button>
              ))}
            </div>
          )}

          <form onSubmit={(e) => { e.preventDefault(); ask(); }} className="flex items-center gap-2 border-t border-gray-100 bg-white p-3">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={config.saisie || t("placeholder")} maxLength={300}
              aria-label={config.saisie || t("placeholder")}
              className="flex-1 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm focus:border-onead-primary focus:outline-none focus:ring-2 focus:ring-onead-primary/20" />
            <button type="submit" aria-label={t("send")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-onead-primary text-white transition-colors hover:bg-onead-primary/90">
              <Send size={16} className={rtl ? "rotate-180" : ""} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
