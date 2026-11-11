import { useTranslations } from "next-intl";
import type { DatePrecision } from "@/lib/schemas/index.ts";

/** How precisely a date is known ("day range"), in the page language. */
export function PrecisionValue({ value }: { value: DatePrecision }) {
  const t = useTranslations("Precision");
  return <>{t(value)}</>;
}
