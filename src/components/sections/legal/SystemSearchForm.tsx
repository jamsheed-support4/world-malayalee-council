"use client";

import { useRouter } from "@/i18n/navigation";
import { useState } from "react";

/** Search box on the system pages: goes to the search page with the term. */
export function SystemSearchForm({
  label,
  placeholder,
  button,
  initial,
}: {
  label: string;
  placeholder: string;
  button: string;
  initial: string;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initial);
  return (
    <form
      role="search"
      action="/search"
      onSubmit={(e) => {
        e.preventDefault();
        const term = q.trim();
        if (term) router.push(`/search?q=${encodeURIComponent(term)}`);
      }}
      className="mx-auto mb-[18px] flex max-w-[560px] gap-2"
    >
      <label className="relative flex-1 text-left">
        <span className="sr-only">{label}</span>
        <input
          type="search"
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-md border border-closed-line bg-white py-3.5 pr-3.5 pl-[42px] text-base leading-[1.2] text-ink-deep outline-kasavu"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-desc"
        >
          <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </label>
      <button
        type="submit"
        className="flex-none cursor-pointer rounded-md border-0 bg-action px-5 text-[15px] leading-none font-semibold text-white hover:bg-forest"
      >
        {button}
      </button>
    </form>
  );
}
