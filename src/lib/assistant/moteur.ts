// Moteur de l'assistant NEA : choisit la réponse publiée la plus proche de la question.
// Déterministe et hors ligne ; aucune réponse n'est inventée.

export type Reponse = {
  id: string;
  categorie: string;
  question: string;
  motsCles: string[];
  reponse: string;
  lien: { label: string; href: string } | null;
  rapide: string | null;
};

export type Resultat =
  | { type: "reponse"; reponse: Reponse; proches: Reponse[] }
  | { type: "choix"; choix: Reponse[] }
  | { type: "aucune" };

// Minuscules, sans accents ni ponctuation ; formes de l'arabe unifiées.
export function normaliser(s: string): string {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ـ/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

// Distance d'édition avec inversion de deux lettres voisines.
function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cout = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cout);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const ARABE = /[؀-ۿ]/;

// Un mot de la question correspond-il au mot-clé (racine, mot exact ou faute de frappe) ?
function motCorrespond(mot: string, cle: string): boolean {
  // Racine en début de mot ; en arabe, n'importe où (article et préfixes collés au mot).
  if (cle.length >= 3 ? (ARABE.test(cle) ? mot.includes(cle) : mot.startsWith(cle)) : mot === cle) return true;
  if (cle.length >= 5 && mot.length >= 4) {
    if (distance(mot, cle) <= 1) return true;
    if (mot.length > cle.length && distance(mot.slice(0, cle.length), cle) <= 1) return true;
  }
  return false;
}

function score(texte: string, mots: string[], r: Reponse): number {
  let total = 0;
  for (const brut of r.motsCles) {
    const cle = normaliser(brut);
    if (!cle) continue;
    if (cle.includes(" ")) {
      // Expression : mots dans l'ordre (plus fort) ou tous présents dans la question.
      const parts = cle.split(" ");
      if (texte.includes(cle)) total += 2 + parts.length;
      else if (parts.every((p) => mots.some((m) => motCorrespond(m, p)))) total += 1 + parts.length;
    } else if (mots.some((m) => motCorrespond(m, cle))) {
      total += cle.length >= 6 ? 2 : 1;
    }
  }
  return total;
}

// Réponses de la même catégorie, proposées après une réponse.
export function proches(r: Reponse, base: Reponse[], max = 3): Reponse[] {
  if (r.categorie === "conversation") return [];
  return base.filter((x) => x.id !== r.id && x.categorie === r.categorie).slice(0, max);
}

export function chercher(question: string, base: Reponse[]): Resultat {
  const texte = normaliser(question);
  if (!texte) return { type: "aucune" };
  const mots = texte.split(" ");
  const notes = base
    .map((r) => ({ r, s: score(texte, mots, r) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s);
  if (!notes.length) return { type: "aucune" };

  // Une salutation ne masque jamais une vraie question (« Bonjour, ma facture… »).
  const sujets = notes.filter((x) => x.r.categorie !== "conversation");
  if (sujets.length) notes.splice(0, notes.length, ...sujets);

  const [premier, second] = notes;
  // Deux sujets presque à égalité : on laisse le visiteur choisir.
  if (second && second.s >= premier.s * 0.8 && premier.r.categorie !== "conversation" && second.r.categorie !== "conversation") {
    return { type: "choix", choix: notes.filter((x) => x.s >= premier.s * 0.8).slice(0, 3).map((x) => x.r) };
  }
  return { type: "reponse", reponse: premier.r, proches: proches(premier.r, base) };
}
