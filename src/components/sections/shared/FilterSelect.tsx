"use client";

export type FilterOption = { value: string; label: string; lang?: string };

type FilterSelectProps = {
  /** Accessible name ("Region"). */
  label: string;
  /** First option, matching every item ("All regions"). */
  allLabel: string;
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
};

/**
 * A filter dropdown. It is left out when the data gives it only one option or none,
 * because choosing would change nothing.
 */
export function FilterSelect({ label, allLabel, options, value, onChange }: FilterSelectProps) {
  if (options.length < 2) return null;
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="max-w-full min-w-0 rounded-md border border-sage-line bg-white p-2.5 text-base max-nav:py-3 leading-[1.2] text-ink tablet:text-[14.5px]"
    >
      <option value="">{allLabel}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value} lang={o.lang}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/** Distinct options in first-seen order. */
export function distinctOptions<T>(items: T[], pick: (item: T) => FilterOption): FilterOption[] {
  const seen = new Map<string, FilterOption>();
  for (const item of items) {
    const o = pick(item);
    if (!seen.has(o.value)) seen.set(o.value, o);
  }
  return [...seen.values()];
}
