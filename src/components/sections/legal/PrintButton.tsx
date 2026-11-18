"use client";

/** "Print or save as PDF" under the contents list. */
export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="cursor-pointer rounded-[5px] border border-rule bg-white px-3.5 py-2.5 text-[13.5px] max-nav:py-[14.5px] leading-none font-semibold text-forest hover:bg-cream print:hidden"
    >
      {label}
    </button>
  );
}
