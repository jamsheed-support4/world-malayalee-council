import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Locale-aware navigation from next-intl: English paths have no prefix, Malayalam paths
// start with /ml. Import from "./navigation", which swaps in the site's own Link.
export const navigation = createNavigation(routing);
