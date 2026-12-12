// Rendu d'un contenu riche : le HTML est assaini (liste blanche, sans jsdom) puis stylé (.rich) ;
// un texte brut sans balise est affiché en conservant les sauts de ligne.
const hasTags = (s) => /<[a-z!/][\s\S]*>/i.test(s || "");

// Extrait en texte brut (cartes tronquées, métadonnées).
export function excerpt(html) {
  const v = (html || "").toString();
  const text = hasTags(v) ? v.replace(/<[^>]+>/g, " ") : v;
  return text
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/\s+/g, " ").trim();
}

// Assainissement par liste blanche de balises et d'attributs, adapté à un contenu
// saisi par des administrateurs authentifiés via l'éditeur TipTap.
const ALLOWED = new Set(["p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "h2", "h3", "blockquote", "a", "span", "img"]);
const attr = (attrs, name) => {
  const m = attrs.match(new RegExp(name + "\\s*=\\s*(\"([^\"]*)\"|'([^']*)')", "i"));
  return m ? (m[2] ?? m[3] ?? "") : null;
};
function sanitize(html) {
  let s = (html || "").toString();
  s = s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
  return s.replace(/<(\/?)([a-z0-9]+)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi, (_m, slash, tagRaw, attrs) => {
    const tag = tagRaw.toLowerCase();
    if (!ALLOWED.has(tag)) return "";
    if (slash) return `</${tag}>`;
    if (tag === "img") {
      const src = attr(attrs, "src") || "";
      if (!/^\s*(?:https?:|\/)/i.test(src)) return ""; // seules les URL http(s) ou relatives
      const alt = (attr(attrs, "alt") || "").replace(/"/g, "&quot;");
      return `<img src="${src.replace(/"/g, "&quot;")}" alt="${alt}" loading="lazy" decoding="async">`;
    }
    let safe = "";
    if (tag === "a") {
      const href = attr(attrs, "href") || "";
      if (/^\s*(?:https?:|mailto:|tel:|\/|#)/i.test(href)) safe += ` href="${href.replace(/"/g, "&quot;")}" rel="noopener noreferrer" target="_blank"`;
    }
    const style = attr(attrs, "style");
    const al = style && style.match(/text-align:\s*(left|right|center|justify)/i);
    if (al) safe += ` style="text-align:${al[1].toLowerCase()}"`;
    const dir = attr(attrs, "dir");
    if (dir && /^(?:ltr|rtl)$/i.test(dir)) safe += ` dir="${dir.toLowerCase()}"`;
    return `<${tag}${safe}>`;
  });
}

export default function RichText({ html, className = "", as: Tag = "div" }) {
  const v = (html || "").toString();
  if (!v.trim()) return null;
  if (!hasTags(v)) {
    return <Tag className={`rich whitespace-pre-line ${className}`}>{v}</Tag>;
  }
  return <Tag className={`rich ${className}`} dangerouslySetInnerHTML={{ __html: sanitize(v) }} />;
}
