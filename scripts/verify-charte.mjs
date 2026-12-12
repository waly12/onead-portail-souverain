// Rapport de conformité à la charte graphique : npm run charte (code de sortie 1 en cas de violation).
import fs from "node:fs";
import path from "node:path";

// Portée et valeurs de référence de la charte
export const CONFIG = {
  scopeDirs: ["src/views/public", "src/components/admin"],
  scopeFiles: [
    "src/components/SiteHeader.jsx", "src/components/SiteFooter.jsx",
    "src/components/Pagination.tsx",
    "src/components/DataTable.tsx", "src/components/StatCard.tsx",
  ],
  css: "app/globals.css",
  publicDir: "src/views/public",
  tokens: { authority: "#0877BE", accent: "#2BA6E0" }, // bleu ONEAD et azur des accents
  heroGradient: "var(--color-onead-primary) 0%, var(--color-onead-primary-dark) 50%, var(--color-onead-dark) 100%",
  abandonedHexes: ["#0B5E66", "#00ABE9", "#00A056"], // ancienne palette, à ne plus utiliser
  emojiAllow: ["©", "★", "☆"], // copyright et étoile du drapeau
};

const EMOJI = /\p{Extended_Pictographic}/u;
function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  let out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (["node_modules", ".next", ".git"].includes(e.name)) continue;
    if (e.isDirectory()) out = out.concat(walk(p));
    else if (/\.(jsx?|tsx?)$/.test(e.name)) out.push(p);
  }
  return out;
}
function isComment(line) {
  const t = line.trim();
  return t.startsWith("//") || t.startsWith("*") || t.startsWith("/*");
}
function grepLines(files, re, { skipComments = false } = {}) {
  const hits = [];
  for (const f of files) {
    if (!fs.existsSync(f)) continue;
    fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
      if (skipComments && isComment(line)) return;
      if (re.test(line)) hits.push(`${f}:${i + 1}  «${line.trim().slice(0, 64)}»`);
    });
  }
  return hits;
}

// Audit, également utilisé par tests/charte.test.ts
export function audit(cfg = CONFIG) {
  const scope = [...cfg.scopeDirs.flatMap(walk), ...cfg.scopeFiles.filter(fs.existsSync)];
  const viewsAll = walk("src/views");
  const css = fs.existsSync(cfg.css) ? fs.readFileSync(cfg.css, "utf8") : "";
  const results = [];
  const add = (id, label, violations) => results.push({ id, label, violations });

  // Pas de texte noir
  add("no-black", "Zéro NOIR (text-gray-900 / text-black → doit être navy)",
    grepLines(scope, /\btext-gray-900\b|\btext-black\b/));

  // Pas d'emoji décoratif hors liste autorisée ; commentaires ignorés
  const emojiViol = [];
  for (const f of scope) {
    fs.readFileSync(f, "utf8").split("\n").forEach((line, i) => {
      if (isComment(line)) return;
      for (const ch of line) {
        if (EMOJI.test(ch) && !cfg.emojiAllow.includes(ch)) { emojiViol.push(`${f}:${i + 1}  (${ch})  «${line.trim().slice(0, 50)}»`); break; }
      }
    });
  }
  add("no-emoji", "Zéro EMOJI décoratif (© et ★ souverain autorisés)", emojiViol);

  // Pas d'animation à rebond
  add("no-bounce", "Aucun REBOND overshoot (cubic-bezier 0.34,1.56,0.64,1)",
    grepLines([...viewsAll, cfg.css], /cubic-bezier\(0\.34,\s*1\.56,\s*0\.64,\s*1\)/));

  // Pas d'effet verre sur le site public
  add("no-glass-public", "GLASSMORPHISM interdit en vitrine publique",
    grepLines(walk(cfg.publicDir), /glass-card/));

  // Ancienne palette absente
  const paletteRe = new RegExp(cfg.abandonedHexes.join("|"), "i");
  add("no-abandoned-palette", "Palette LOGO abandonnée absente (rollback)",
    grepLines([...viewsAll, ...walk("src/components"), cfg.css], paletteRe));

  // Dégradé du bandeau d'accueil conforme
  add("hero-intact", "HERO (dégradé charte) intact", css.includes(cfg.heroGradient) ? [] : [`${cfg.css} : dégradé hero « ${cfg.heroGradient} » absent`]);

  // Couleurs de la charte déclarées dans le CSS
  const tokViol = [];
  if (!new RegExp(`--color-onead-primary:\\s*${cfg.tokens.authority}`, "i").test(css)) tokViol.push(`${cfg.css} : token onead-primary (${cfg.tokens.authority}) absent`);
  if (!new RegExp(`--color-onead-secondary:\\s*${cfg.tokens.accent}`, "i").test(css)) tokViol.push(`${cfg.css} : token onead-secondary (${cfg.tokens.accent}) absent`);
  add("tokens", "TOKENS charte présents (bleu + azur)", tokViol);

  // Chaque actualité FR doit avoir sa traduction dans stats.ar.ts et stats.en.ts
  const readSafe = (p) => (fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "");
  const statsFr = readSafe("src/data/stats.ts");
  const statsAr = readSafe("src/data/stats.ar.ts");
  const statsEn = readSafe("src/data/stats.en.ts");
  const actuBlock = statsFr.match(/export const actualites[^[]*\[([\s\S]*?)\n\];/);
  const frActuIds = actuBlock ? [...actuBlock[1].matchAll(/\{\s*id:\s*(\d+),/g)].map((m) => +m[1]) : [];
  const blockIds = (src, name) => {
    const b = src.match(new RegExp(`export const ${name}[^{]*\\{([\\s\\S]*?)\\n\\};`));
    return new Set(b ? [...b[1].matchAll(/^\s*(\d+):/gm)].map((m) => +m[1]) : []);
  };
  const arIds = blockIds(statsAr, "actualitesAr");
  const enIds = blockIds(statsEn, "actualitesEn");
  const i18nViol = [];
  for (const id of frActuIds) {
    if (!arIds.has(id)) i18nViol.push(`actualité id ${id} : traduction AR manquante (mélange FR/AR)`);
    if (!enIds.has(id)) i18nViol.push(`actualité id ${id} : traduction EN manquante (mélange FR/EN)`);
  }
  add("i18n-coverage", "COHÉRENCE i18n : chaque actualité traduite en AR + EN (zéro mélange)", i18nViol);

  return { scopeCount: scope.length, results };
}

// Rapport en ligne de commande
function report() {
  const { scopeCount, results } = audit();
  const total = results.reduce((s, r) => s + r.violations.length, 0);
  const koRules = results.filter((r) => r.violations.length).length;
  console.log("\n================ RAPPORT DE CONFORMITÉ — Charte graphique ================");
  console.log(`Portée : ${scopeCount} fichiers scannés · ${results.length} règles\n`);
  for (const r of results) {
    if (r.violations.length === 0) {
      console.log(`[ OK ]  ${r.label}`);
    } else {
      console.log(`[ KO ]  ${r.label}  — ${r.violations.length} violation(s) :`);
      for (const v of r.violations) console.log(`          ${v}`);
    }
  }
  console.log("\n--------------------------------------------------------------------------");
  if (total === 0) console.log("RÉSULTAT : CONFORME — 0 violation. La charte est respectée.");
  else console.log(`RÉSULTAT : NON CONFORME — ${total} violation(s) sur ${koRules} règle(s).`);
  console.log("==========================================================================\n");
  return total;
}

// Le rapport n'est lancé qu'en exécution directe, pas à l'import.
const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
if (invokedDirectly) process.exit(report() === 0 ? 0 : 1);
