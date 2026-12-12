/** Actualité telle qu'affichée sur le site. */
export type NewsItem = {
  id: number | string;
  titre: string;
  type: string;
  date: string;
  description: string;
  zone: string;
  image?: string; // miniature (optionnelle) : chemin ou URL uploadée
};

export type PageResult = {
  items: NewsItem[];
  page: number;
  totalPages: number;
  totalDocs: number;
};

/** Date ISO → "dd/MM/yyyy". */
export function formatDate(value?: string | null): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}/${d.getFullYear()}`;
}

/** "dd/MM/yyyy" → timestamp (tri par date). */
export function frDateToTs(ddmmyyyy: string): number {
  const [dd, mm, yyyy] = ddmmyyyy.split("/").map(Number);
  return new Date(yyyy || 0, (mm || 1) - 1, dd || 1).getTime();
}

/** Liste filtrée (q/type/zone), triée et paginée. */
export function pageActualites(
  q: string,
  type: string,
  zone: string,
  page: number,
  limit: number,
  source: NewsItem[],
): PageResult {
  const ql = q.trim().toLowerCase();
  let list = [...source];
  if (type) list = list.filter((a) => a.type === type);
  if (zone) list = list.filter((a) => a.zone === zone);
  if (ql) list = list.filter((a) => a.titre.toLowerCase().includes(ql) || a.description.toLowerCase().includes(ql));
  list.sort((a, b) => frDateToTs(b.date) - frDateToTs(a.date));
  const totalDocs = list.length;
  const totalPages = Math.max(1, Math.ceil(totalDocs / limit));
  const p = Math.min(Math.max(1, page), totalPages);
  return { items: list.slice((p - 1) * limit, p * limit), page: p, totalPages, totalDocs };
}
