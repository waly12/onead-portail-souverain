import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";

// Régie servie sous le slug ADMIN_PATH (réécrit vers /admin, /admin direct → 404), puis routage i18n.
const intlMiddleware = createMiddleware(routing);
const ADMIN_SLUG = (process.env.ADMIN_PATH || "admin").replace(/^\/+|\/+$/g, "");

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (ADMIN_SLUG && ADMIN_SLUG !== "admin") {
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      return new NextResponse("Not Found", { status: 404 });
    }
    if (pathname === `/${ADMIN_SLUG}` || pathname.startsWith(`/${ADMIN_SLUG}/`)) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin" + pathname.slice(`/${ADMIN_SLUG}`.length);
      return NextResponse.rewrite(url);
    }
  }

  return intlMiddleware(req);
}

export const config = {
  // Exclut l'API, les routes internes et les fichiers statiques.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
