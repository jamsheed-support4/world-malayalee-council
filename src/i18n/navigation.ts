import { navigation } from "./navigation-base";

// Locale-aware Link and helpers: English paths have no prefix, Malayalam paths start with /ml.
// Link prefetches on hover and focus, not on view (./link.tsx).
export { Link } from "./link";
export const { redirect, usePathname, useRouter, getPathname } = navigation;
