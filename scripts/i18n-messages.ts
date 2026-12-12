#!/usr/bin/env tsx
// Complète messages/ar.json et messages/en.json depuis messages/fr.json via DeepL,
// avec la même structure que fr.json ; les traductions existantes sont conservées.
// npm run i18n:messages : remplit les clés manquantes.
// npm run i18n:messages -- --dry : rapport sans écriture.
// npm run i18n:messages -- --only=Faq : limite à une branche.
// npm run i18n:messages -- --force : retraduit et remplace tout.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadDeeplKey, makeDeepl, isNonTranslatable } from "./_deepl";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DRY = process.argv.includes("--dry");
const FORCE = process.argv.includes("--force");
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7);

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
const read = (f: string): Json => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const get = (o: Json, p: string[]): Json | undefined =>
  p.reduce<Json | undefined>((a, k) => (a && typeof a === "object" && !Array.isArray(a) ? (a as Record<string, Json>)[k] : undefined), o);

async function run() {
  const key = loadDeeplKey(ROOT);
  if (!key) { console.error("\n[i18n:messages] DEEPL_API_KEY introuvable. Abandon.\n"); process.exit(2); }
  const deepl = makeDeepl(key);
  const fr = read("messages/fr.json");

  const targets = [
    { lang: "AR", deepl: "AR", file: "messages/ar.json" },
    { lang: "EN", deepl: "EN-US", file: "messages/en.json" },
  ];

  console.log(`\n============ SYNCHRO CATALOGUES via DeepL (FR = source) ============`);
  console.log(`Mode : ${FORCE ? "FORCE" : "manques only"}${ONLY ? ` · branche « ${ONLY} »` : ""}${DRY ? " · DRY" : ""}\n`);

  for (const t of targets) {
    const prev = read(t.file);
    // Valeurs FR à traduire, filtrées par --only
    const jobs: { pathArr: string[]; fr: string }[] = [];
    const walk = (node: Json, pathArr: string[]) => {
      if (node && typeof node === "object" && !Array.isArray(node)) {
        for (const [k, v] of Object.entries(node)) walk(v, [...pathArr, k]);
      } else if (typeof node === "string") {
        if (ONLY && !pathArr.join(".").startsWith(ONLY)) return;
        const existing = get(prev, pathArr);
        const needs = FORCE || typeof existing !== "string" || existing === "";
        if (needs) jobs.push({ pathArr, fr: node });
      }
    };
    walk(fr, []);

    const translated = new Map<string, string>();
    if (!DRY && jobs.length) {
      // Les valeurs techniques sont copiées, les autres traduites par lots.
      const toTranslate = jobs.filter((j) => !isNonTranslatable(j.fr));
      for (const j of jobs.filter((j) => isNonTranslatable(j.fr))) translated.set(j.pathArr.join(" "), j.fr);
      const results = await deepl.chunked(toTranslate.map((j) => j.fr), t.deepl);
      toTranslate.forEach((j, i) => translated.set(j.pathArr.join(" "), results[i] ?? j.fr));
    }

    // Reconstruit le catalogue cible dans l'ordre de fr.json.
    const build = (node: Json, pathArr: string[]): Json => {
      if (node && typeof node === "object" && !Array.isArray(node)) {
        const o: Record<string, Json> = {};
        for (const [k, v] of Object.entries(node)) o[k] = build(v, [...pathArr, k]);
        return o;
      }
      if (typeof node === "string") {
        const kk = pathArr.join(" ");
        if (translated.has(kk)) return translated.get(kk)!;
        const existing = get(prev, pathArr);
        return typeof existing === "string" && existing !== "" ? existing : node;
      }
      return node;
    };
    const out = build(fr, []);

    console.log(`[${t.lang}] ${jobs.length} clé(s) à ${FORCE ? "re-traduire" : "remplir"}${jobs.length ? " → " + jobs.slice(0, 6).map((j) => j.pathArr.join(".")).join(", ") + (jobs.length > 6 ? "…" : "") : ""}`);
    if (!DRY && jobs.length) {
      fs.writeFileSync(path.join(ROOT, t.file), JSON.stringify(out, null, 2) + "\n");
      console.log(`   → écrit dans ${t.file}`);
    }
  }
  console.log(`\n${DRY ? "DRY : aucune écriture." : "TERMINÉ."}`);
  console.log(`====================================================================\n`);
}

run().catch((e) => { console.error(`\n[i18n:messages] ÉCHEC : ${e.message}\n`); process.exit(1); });
