import Link from "next/link";
import type { ComponentProps } from "react";

import { defaultLocale, localePath } from "@/i18n/config";

type PageLinkProps = ComponentProps<"a"> & { href: string };

const ROOT = localePath(defaultLocale);

/**
 * A link to any page of the site. The home page of the default locale is a
 * rewrite of `/`, and Vercel answers 404 when `next/link` asks for its data, so
 * that one is loaded as a document.
 */
export function PageLink({ href, ...props }: PageLinkProps) {
  const [path] = href.split("#");

  return path === "" || path === ROOT ? (
    <a href={href} {...props} />
  ) : (
    <Link href={href} {...props} />
  );
}
