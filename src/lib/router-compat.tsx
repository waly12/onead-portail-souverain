"use client";
// Liens et navigation conscients de la locale (préfixe /fr|/ar|/en automatique).
import type { ComponentProps, ReactNode } from "react";
import { Link as IntlLink, usePathname, useRouter } from "@/i18n/navigation";

type LinkProps = Omit<ComponentProps<typeof IntlLink>, "href"> & {
  to?: string;
  children?: ReactNode;
};

export function Link({ to, children, ...props }: LinkProps) {
  return (
    <IntlLink href={to || "/"} {...props}>
      {children}
    </IntlLink>
  );
}

export function useNavigate() {
  const router = useRouter();
  return (to: string | number, opts?: { replace?: boolean }) => {
    if (typeof to === "number") {
      if (to < 0) router.back();
      return;
    }
    if (opts && opts.replace) router.replace(to);
    else router.push(to);
  };
}

