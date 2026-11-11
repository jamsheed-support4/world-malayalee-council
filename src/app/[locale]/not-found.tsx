import { NotFoundView } from "@/components/sections/legal/NotFoundView";

/** Unknown paths inside a locale (the dev server; the static site uses 404.html). */
export default function NotFound() {
  return <NotFoundView />;
}
