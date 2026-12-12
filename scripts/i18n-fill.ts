#!/usr/bin/env tsx
// Traduit via DeepL les actualités statiques de src/data/stats.ts vers stats.ar.ts et stats.en.ts.
// npm run i18n:fill : ajoute uniquement les identifiants manquants, sans modifier l'existant.
// npm run i18n:fill -- --dry : aperçu sans écriture.
// npm run i18n:fill -- --force : retraduit et remplace tout.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { actualites } from "../src/data/stats";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DRY = process.argv.includes("--dry");
const FORCE = process.argv.includes("--force");

// Un bloc Record<number> par langue cible
const TARGETS = [
  { lang: "AR", deepl: "AR", file: "src/data/stats.ar.ts", block: "actualitesAr" },
  { lang: "EN", deepl: "EN-US", file: "src/data/stats.en.ts", block: "actualitesEn" },
] as const;

// Clé DeepL lue dans l'environnement ou .env.local
function loadEnv(): string | undefined {
  if (process.env.DEEPL_API_KEY) return process.env.DEEPL_API_KEY;
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) return undefined;
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*DEEPL_API_KEY\s*=\s*(.+?)\s*$/);
    if (m) return m[1].replace(/^["']|["']$/g, "");
  }
  return undefined;
}
const KEY = loadEnv();

async function deepl(text: string, target: string): Promise<string> {
  const host = KEY?.endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com";
  const r = await fetch(`https://${host}/v2/translate`, {
    method: "POST",
    headers: { Authorization: `DeepL-Auth-Key ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ text: [text], source_lang: "FR", target_lang: target }),
  });
  if (!r.ok) throw new Error(`DeepL ${target} → HTTP ${r.status} ${await r.text().catch(() => "")}`);
  const j = (await r.json()) as { translations?: { text?: string }[] };
  return j.translations?.[0]?.text ?? "";
}

// Identifiants déjà traduits, lus dans le texte du fichier cible
function existingIds(fileText: string, block: string): Set<number> {
  const b = fileText.match(new RegExp(`export const ${block}[^{]*\\{([\\s\\S]*?)\\n\\};`));
  return new Set(b ? [...b[1].matchAll(/^\s*(\d+):/gm)].map((m) => +m[1]) : []);
}

const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ").trim();
const entry = (id: number, titre: string, description: string) =>
  `  ${id}: {\n    titre: "${esc(titre)}",\n    description:\n      "${esc(description)}",\n  },`;

async function run() {
  if (!KEY) {
    console.error("\n[i18n:fill] DEEPL_API_KEY introuvable (ni env ni .env.local). Abandon.\n");
    process.exit(2);
  }
  console.log(`\n================ REMPLISSAGE i18n via DeepL ================`);
  console.log(`Source : ${actualites.length} actualités (FR) · mode : ${FORCE ? "FORCE (re-traduit tout)" : "incrémental (manques only)"}${DRY ? " · DRY (aucune écriture)" : ""}\n`);

  let wrote = 0;
  for (const t of TARGETS) {
    const filePath = path.join(ROOT, t.file);
    let text = fs.readFileSync(filePath, "utf8");
    const have = existingIds(text, t.block);
    const todo = actualites.filter((a) => FORCE || !have.has(a.id));

    if (todo.length === 0) {
      console.log(`[${t.lang}] ${t.block} : couverture complète (${have.size}/${actualites.length}) — rien à faire.`);
      continue;
    }
    console.log(`[${t.lang}] ${t.block} : ${todo.length} à traduire → ${todo.map((a) => a.id).join(", ")}`);

    // Appels séquentiels pour respecter la limite de débit DeepL
    const built: string[] = [];
    for (const a of todo) {
      const [titre, description] = DRY
        ? [`«${a.titre}»`, `«${a.description}»`]
        : [await deepl(a.titre, t.deepl), await deepl(a.description, t.deepl)];
      built.push(entry(a.id, titre, description));
      console.log(`   · id ${a.id} : ${titre.slice(0, 48)}…`);
    }
    if (DRY) continue;

    if (FORCE) {
      // Régénère le bloc entier dans l'ordre de stats.ts
      const merged = actualites.map((a) => built[todo.indexOf(a)]).join("\n");
      text = text.replace(
        new RegExp(`(export const ${t.block}[^{]*\\{)[\\s\\S]*?(\\n\\};)`),
        `$1\n${merged}$2`,
      );
    } else {
      // Ajout avant l'accolade fermante du bloc
      text = text.replace(
        new RegExp(`(export const ${t.block}[^{]*\\{[\\s\\S]*?)(\\n\\};)`),
        `$1\n${built.join("\n")}$2`,
      );
    }
    fs.writeFileSync(filePath, text);
    wrote += todo.length;
    console.log(`   → écrit dans ${t.file}`);
  }

  console.log(`\n------------------------------------------------------------`);
  console.log(DRY ? "DRY : aucune écriture." : `TERMINÉ : ${wrote} entrée(s) écrite(s).`);
  console.log(`============================================================\n`);
}

run().catch((e) => {
  console.error(`\n[i18n:fill] ÉCHEC : ${e.message}\n`);
  process.exit(1);
});
