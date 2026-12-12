import ar from "../../messages/ar.json";

// Namespaces présents dans ar.json. Une section non traduite s'affiche en français :
// on la force alors en dir="ltr" sur /ar pour éviter l'inversion de la ponctuation.
const AR_NAMESPACES: ReadonlySet<string> = new Set(Object.keys(ar as Record<string, unknown>));

/**
 * Renvoie "ltr" si la locale est 'ar' et qu'au moins une des sections demandées n'est pas
 * traduite ; sinon undefined (hérite du <html dir>).
 */
export function sectionDir(locale: string, ...namespaces: string[]): "ltr" | undefined {
  if (locale !== "ar") return undefined;
  return namespaces.every((ns) => AR_NAMESPACES.has(ns)) ? undefined : "ltr";
}
