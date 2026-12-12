// Client DeepL des scripts de traduction (source FR). Clé lue dans l'environnement ou .env.local.
import fs from "node:fs";
import path from "node:path";

export function loadDeeplKey(root = process.cwd()): string | undefined {
  if (process.env.DEEPL_API_KEY) return process.env.DEEPL_API_KEY;
  const envPath = path.join(root, ".env.local");
  if (!fs.existsSync(envPath)) return undefined;
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*DEEPL_API_KEY\s*=\s*(.+?)\s*$/);
    if (m) return m[1].replace(/^["']|["']$/g, "");
  }
  return undefined;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// DeepL traduit le contenu des accolades ICU ({zone}, {count, plural, …}) : chaque groupe
// est remplacé par un jeton numérique {0}, {1}… puis restauré après traduction.
function maskICU(text: string): { masked: string; tokens: string[] } {
  const tokens: string[] = [];
  let out = "";
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "{") {
      let depth = 0, j = i;
      for (; j < text.length; j++) {
        if (text[j] === "{") depth++;
        else if (text[j] === "}") { depth--; if (depth === 0) break; }
      }
      tokens.push(text.slice(i, j + 1));
      out += `{${tokens.length - 1}}`;
      i = j;
    } else out += text[i];
  }
  return { masked: out, tokens };
}
const unmaskICU = (text: string, tokens: string[]): string =>
  text.replace(/\{(\d+)\}/g, (_m, i) => tokens[+i] ?? `{${i}}`);

export function makeDeepl(key: string) {
  const host = key.endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com";

  // Traduit un lot (50 textes max par requête), avec nouvelle tentative progressive sur HTTP 429.
  async function batch(texts: string[], target: string): Promise<string[]> {
    if (texts.length === 0) return [];
    const masks = texts.map(maskICU);
    for (let attempt = 0; attempt < 5; attempt++) {
      const r = await fetch(`https://${host}/v2/translate`, {
        method: "POST",
        headers: { Authorization: `DeepL-Auth-Key ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ text: masks.map((m) => m.masked), source_lang: "FR", target_lang: target, preserve_formatting: true }),
      });
      if (r.status === 429) { await sleep(1500 * 2 ** attempt); continue; }
      if (!r.ok) throw new Error(`DeepL ${target} → HTTP ${r.status} ${await r.text().catch(() => "")}`);
      const j = (await r.json()) as { translations?: { text?: string }[] };
      return (j.translations ?? []).map((t, i) => unmaskICU(t.text ?? "", masks[i].tokens));
    }
    throw new Error(`DeepL ${target} → 429 persistant après retries`);
  }

  async function deepl(text: string, target: string): Promise<string> {
    return (await batch([text], target))[0] ?? "";
  }

  // Lots de 40 avec une pause, pour respecter la limite de débit du plan gratuit.
  async function deeplChunked(texts: string[], target: string, size = 40): Promise<string[]> {
    const out: string[] = [];
    for (let i = 0; i < texts.length; i += size) {
      out.push(...(await batch(texts.slice(i, i + size), target)));
      if (i + size < texts.length) await sleep(400);
    }
    return out;
  }

  return Object.assign(deepl, { batch, chunked: deeplChunked });
}

// Chaînes copiées sans traduction : sans lettre, sigle court, e-mail ou URL.
export function isNonTranslatable(s: string): boolean {
  const t = s.trim();
  if (!t) return true;
  if (!/[A-Za-zÀ-ÿ؀-ۿ]/.test(t)) return true;
  if (/^[A-Z0-9]{1,5}$/.test(t)) return true; // sigle (PDF, OMS, DJF…)
  if (/^\S+@\S+\.\S+$/.test(t)) return true;
  if (/^https?:\/\//.test(t)) return true;
  return false;
}
