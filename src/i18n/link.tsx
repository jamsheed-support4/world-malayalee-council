"use client";

import { type ComponentProps, type FocusEvent, type PointerEvent, useRef } from "react";
import { navigation } from "./navigation-base";

type Props = ComponentProps<typeof navigation.Link>;

/**
 * The locale-aware Link, prefetching on hover or keyboard focus instead of when it scrolls
 * into view. Next's default prefetches every link in view as the page loads (a page shows
 * dozens), and each prefetch also loads that page's scripts, which competes with the page
 * itself on a phone connection. A `prefetch` prop still wins.
 */
export function Link({ prefetch, href, locale, onPointerEnter, onFocus, ...rest }: Props) {
  const router = navigation.useRouter();
  const done = useRef(false);
  const warm = () => {
    if (done.current || prefetch !== undefined || typeof href !== "string") return;
    done.current = true;
    router.prefetch(href, locale ? { locale } : undefined);
  };

  return (
    <navigation.Link
      {...rest}
      href={href}
      locale={locale}
      prefetch={prefetch ?? false}
      onPointerEnter={(e: PointerEvent<HTMLAnchorElement>) => {
        warm();
        onPointerEnter?.(e);
      }}
      onFocus={(e: FocusEvent<HTMLAnchorElement>) => {
        warm();
        onFocus?.(e);
      }}
    />
  );
}
