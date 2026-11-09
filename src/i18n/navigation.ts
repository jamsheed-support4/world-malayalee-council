import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Locale-aware Link and helpers: English paths have no prefix, Malayalam paths start with /ml.
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
