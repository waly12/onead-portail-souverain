import { describe, it, expect } from "vitest";
import { chercher, normaliser, type Reponse } from "@/lib/assistant/moteur";

const r = (id: string, categorie: string, motsCles: string[]): Reponse => ({
  id, categorie, question: id, motsCles, reponse: id, lien: null, rapide: null,
});

const BASE: Reponse[] = [
  r("payer", "facturation", ["factur", "payer", "paiement"]),
  r("elevee", "facturation", ["trop cher", "elevee", "surconsommation"]),
  r("coupure", "coupures", ["coupur", "pas d'eau", "plus d'eau"]),
  r("compteur", "compteur", ["compteur bloque", "defectueux"]),
  r("appli", "services", ["application", "compte client"]),
  r("bonjour", "conversation", ["bonjour", "salut"]),
  r("facture-ar", "facturation", ["فاتور", "دفع"]),
];

const trouve = (q: string) => {
  const res = chercher(q, BASE);
  return res.type === "reponse" ? res.reponse.id : res.type;
};

describe("assistant NEA — moteur", () => {
  it("normalise accents, ponctuation et formes arabes", () => {
    expect(normaliser("Où est l'Agence ?")).toBe("ou est l agence");
    expect(normaliser("إلى")).toBe("الي");
  });

  it("trouve la réponse par racine de mot", () => {
    expect(trouve("Comment régler ma facture ?")).toBe("payer");
  });

  it("tolère une faute de frappe", () => {
    expect(trouve("paiemnt en ligne")).toBe("payer");
  });

  it("reconnaît une expression, même dans le désordre", () => {
    expect(trouve("je n'ai plus d'eau")).toBe("coupure");
    expect(trouve("mon compteur est bloqué")).toBe("compteur");
  });

  it("ne confond pas « compteur » et « compte »", () => {
    expect(trouve("mon compteur est bloqué")).not.toBe("appli");
  });

  it("une salutation ne masque pas la vraie question", () => {
    expect(trouve("Bonjour, je veux payer")).toBe("payer");
    expect(trouve("Bonjour")).toBe("bonjour");
  });

  it("propose un choix quand deux réponses sont proches", () => {
    const res = chercher("factrue elevee", BASE);
    expect(res.type).toBe("choix");
  });

  it("reconnaît l'arabe avec l'article", () => {
    expect(trouve("كيف أدفع الفاتورة")).toBe("facture-ar");
  });

  it("ne répond rien hors sujet", () => {
    expect(trouve("quel temps fait-il")).toBe("aucune");
    expect(trouve("")).toBe("aucune");
  });

  it("propose des questions de la même catégorie", () => {
    const res = chercher("payer", BASE);
    expect(res.type === "reponse" && res.proches.map((p) => p.id)).toEqual(["elevee", "facture-ar"]);
  });
});
