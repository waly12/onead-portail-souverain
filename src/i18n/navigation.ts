import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Navigation avec préfixe de langue automatique : à utiliser à la place de next/link et next/navigation.
export const { Link, usePathname, useRouter } = createNavigation(routing);
