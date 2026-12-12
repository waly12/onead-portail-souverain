// Politique de mot de passe ONEAD.
// Le mot de passe temporaire (communiqué en clair) doit être remplacé par un mot de passe conforme :
//   • longueur 10 à 12
//   • au moins 1 lettre majuscule
//   • au moins 1 chiffre
//   • au moins 1 caractère spécial de la liste blanche ci-dessous
//   • tout autre caractère non alphanumérique est refusé (nommé à l'utilisateur)
// Renvoie un message d'erreur, ou null si le mot de passe est valide.

// Caractères spéciaux acceptés (liste blanche).
const SPECIAL_OK = "!?@#$%&*()-_+=.,";
const SPECIAL_RE = /[!?@#$%&*()\-_+=.,]/;
const ALLOWED_RE = /[A-Za-z0-9!?@#$%&*()\-_+=.,]/;

// Affichage lisible de la liste blanche (espacé).
const SPECIAL_ALLOWED_DISPLAY = SPECIAL_OK.split("").join(" ");
export const PASSWORD_HINT = `10 à 12 caractères, 1 majuscule, 1 chiffre, 1 spécial (${SPECIAL_ALLOWED_DISPLAY}). Non acceptés : espace, guillemets, chevrons, barres.`;

export function validateNewPassword(pw: string): string | null {
  if (pw.length < 10 || pw.length > 12) return "Le mot de passe doit faire entre 10 et 12 caractères.";
  if (!/[A-Z]/.test(pw)) return "Ajoutez au moins une lettre majuscule.";
  if (!/[0-9]/.test(pw)) return "Ajoutez au moins un chiffre.";
  if (!SPECIAL_RE.test(pw)) return `Ajoutez au moins un caractère spécial parmi : ${SPECIAL_ALLOWED_DISPLAY}`;
  // Refuse tout caractère hors [lettres, chiffres, spéciaux acceptés] et le nomme.
  const bad = [...new Set(pw.split(""))].filter((c) => !ALLOWED_RE.test(c));
  if (bad.length) {
    const names = bad.map((c) => (c === " " ? "espace" : c));
    return `Caractère(s) non accepté(s) : ${names.join(" ")}. Autorisés : lettres, chiffres, et ${SPECIAL_ALLOWED_DISPLAY}`;
  }
  return null;
}
