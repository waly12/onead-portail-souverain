import { describe, it, expect } from "vitest";
import { toDbFields } from "@/admin/mapping";

// INSERT omet les champs vides (défaut DB) ; UPDATE les remet à null, sauf colonnes NOT NULL (ordre, statut, criticite).
describe("toDbFields — insert vs update (effacement des champs)", () => {
  it("INSERT : les champs vides sont OMIS (la colonne prend son défaut DB)", () => {
    const out = toDbFields("avisMarche", { reference: "", lien: "", ordre: "", statut: "" }, "insert");
    expect(out).toEqual({});
  });

  it("UPDATE : vider un champ EFFAÇABLE (text/url/date/docs) → null (s'efface vraiment)", () => {
    const out = toDbFields(
      "avisMarche",
      { reference: "", financement: "", lien: "", datePublication: "", documents: null },
      "update",
    );
    expect(out).toEqual({
      reference: null,
      financement: null,
      lien: null,
      date_publication: null,
      documents: null,
    });
  });

  it("UPDATE : vider un champ CONTRAINT (number/select) reste OMIS (ordre/statut/typeMarche NOT NULL)", () => {
    const out = toDbFields("avisMarche", { ordre: "", statut: "", typeMarche: "" }, "update");
    expect(out).toEqual({});
  });

  it("valeurs non vides : passage normal + coercition number", () => {
    const out = toDbFields("avisMarche", { reference: "AO-2026-012", ordre: "3", statut: "ouvert" }, "update");
    expect(out).toEqual({ reference: "AO-2026-012", ordre: 3, statut: "ouvert" });
  });

  it("mode par défaut = insert (rétro-compat) : vides omis", () => {
    expect(toDbFields("avisMarche", { reference: "" })).toEqual({});
  });
});
