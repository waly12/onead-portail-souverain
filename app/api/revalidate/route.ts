import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@supabase/supabase-js";

// Invalidation à la demande du cache public, appelée par la régie après chaque écriture de contenu.
// revalidatePath n'agit que sur le process Next courant : en multi-répliques, prévoir un cache partagé.
export const runtime = "nodejs";

const SB_URL = process.env.SUPABASE_INTERNAL_URL || process.env.NEXT_PUBLIC_SUPABASE_URL; // interne (souverain) sinon public
const SB_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function POST(req: Request) {
  if (!SB_URL || !SB_ANON) return NextResponse.json({ error: "Service non configuré." }, { status: 503 });

  // Un jeton valide suffit : l'opération ne rafraîchit que du contenu public.
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const anon = createClient(SB_URL, SB_ANON, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await anon.auth.getUser(token);
  if (error || !data.user) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  // Invalidation globale (toutes pages, toutes langues) : coût négligeable à ce niveau de trafic.
  revalidatePath("/", "layout");

  return NextResponse.json({ ok: true });
}
