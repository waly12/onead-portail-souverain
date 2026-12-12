import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Le slug ADMIN_PATH n'est pas listé pour ne pas le divulguer.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
