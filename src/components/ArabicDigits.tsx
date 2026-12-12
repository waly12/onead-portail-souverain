"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { toArabicDigits } from "@/i18n/arabic";

// Sur /ar, convertit en chiffres arabo-indiens tout le texte visible, après hydratation (pas de divergence SSR).
// Tokens contenant une lettre latine préservés ; exclut saisies, [dir="ltr"], code/kbd/samp, [data-latin]. Idempotent.
const SKIP_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT", "OPTION", "CODE", "KBD", "SAMP", "SCRIPT", "STYLE", "NOSCRIPT"]);

function excluded(el: Element | null): boolean {
  for (let n = el; n; n = n.parentElement) {
    if (SKIP_TAGS.has(n.tagName)) return true;
    if (n.getAttribute("dir") === "ltr") return true;
    if (n.hasAttribute("data-latin")) return true;
  }
  return false;
}

function convertText(node: Text) {
  const v = node.nodeValue;
  if (!v || !/[0-9]/.test(v)) return;
  if (excluded(node.parentElement)) return;
  const conv = toArabicDigits(v);
  if (conv !== v) node.nodeValue = conv;
}

function convertTree(root: Node) {
  if (root.nodeType === Node.TEXT_NODE) { convertText(root as Text); return; }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n as Text);
  for (const n of nodes) convertText(n);
}

export default function ArabicDigits({ locale }: { locale: string }) {
  const pathname = usePathname();
  useEffect(() => {
    if (locale !== "ar") return;
    convertTree(document.body);
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === "characterData" && m.target.nodeType === Node.TEXT_NODE) convertText(m.target as Text);
        else for (const added of m.addedNodes) convertTree(added);
      }
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, [locale, pathname]);
  return null;
}
