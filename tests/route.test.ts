import { describe, it, expect } from "vitest";

// Contrat, pagination et filtres de la route statique des actualités.
import { GET } from "../app/api/site-actualites/route";

function call(qs: string) {
  return GET(new Request(`http://localhost/api/site-actualites${qs}`));
}

describe("GET /api/site-actualites — contrat + pagination + filtres (via fallback)", () => {
  it("renvoie { items, page, totalPages, totalDocs }", async () => {
    const json = await (await call("?page=1&limit=6")).json();
    expect(Array.isArray(json.items)).toBe(true);
    expect(typeof json.page).toBe("number");
    expect(typeof json.totalPages).toBe("number");
    expect(typeof json.totalDocs).toBe("number");
    expect(json.items.length).toBeLessThanOrEqual(6);
  });

  it("filtre zone=Arta", async () => {
    const json = await (await call("?zone=Arta")).json();
    expect(json.items.every((i: { zone: string }) => i.zone === "Arta")).toBe(true);
  });

  it("q sans correspondance → 0 (état vide)", async () => {
    const json = await (await call("?q=zzznomatch")).json();
    expect(json.items).toHaveLength(0);
    expect(json.totalDocs).toBe(0);
  });
});
