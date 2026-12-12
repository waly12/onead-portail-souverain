"use client";
import { useLocale } from "next-intl";
import { sectionDir } from "./dir";

/**
 * Version client de sectionDir : `dir(...namespaces)` renvoie "ltr" sur /ar si une section
 * n'est pas traduite, sinon undefined. Ex. `<section dir={dir("Hero")}>`.
 */
export function useDir() {
  const locale = useLocale();
  return (...namespaces: string[]) => sectionDir(locale, ...namespaces);
}
