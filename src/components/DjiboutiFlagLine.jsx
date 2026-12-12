// Liseré aux couleurs du drapeau de Djibouti en haut du site, avec faisceaux animés.
// Purement décoratif (aria-hidden) ; animation figée si prefers-reduced-motion.
export function DjiboutiFlagLine() {
  return (
    <div className="sticky top-0 z-[70] flex h-[3px] w-full overflow-hidden" aria-hidden="true">
      {/* Moitié bleu clair (faisceau centre → gauche) */}
      <div className="relative flex-1 overflow-hidden bg-[#6AB2E7]">
        <span className="onead-flag-beam--l pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/85 to-transparent" />
      </div>
      {/* Moitié verte (faisceau centre → droite) */}
      <div className="relative flex-1 overflow-hidden bg-[#12AD2B]">
        <span className="onead-flag-beam--r pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/85 to-transparent" />
      </div>
      {/* Emblème central : encoche élargie en longueur pour garder l'étoile lisible dans 3px */}
      <div className="absolute left-1/2 top-1/2 flex h-[3px] w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[1px] bg-white">
        <span className="text-[3px] leading-none text-[#d7141a]">★</span>
      </div>
    </div>
  );
}
