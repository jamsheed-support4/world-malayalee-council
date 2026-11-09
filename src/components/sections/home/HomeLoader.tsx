"use client";

import { useEffect, useState } from "react";
import { Img } from "@/components/ui";
import { cx } from "@/lib/cx";
import type { ImageInfo } from "@/lib/schemas/index.ts";

/**
 * Loading screen from the reference: logo, gold bar and name over cream. It is in the
 * server HTML, fades 250ms after the page has loaded (6s at most) and is then removed.
 */
export function HomeLoader({ logo, label }: { logo: ImageInfo; label: string }) {
  const [state, setState] = useState<"on" | "fading" | "gone">("on");

  useEffect(() => {
    let done = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const finish = () => {
      if (done) return;
      done = true;
      setState("fading");
      timers.push(setTimeout(() => setState("gone"), 700));
    };
    const onLoad = () => timers.push(setTimeout(finish, 250));
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    timers.push(setTimeout(finish, 6000));
    return () => {
      window.removeEventListener("load", onLoad);
      timers.forEach(clearTimeout);
    };
  }, []);

  if (state === "gone") return null;
  return (
    <div
      id="wmc-loader"
      aria-hidden="true"
      className={cx(
        "fixed inset-0 z-[9999] flex flex-col items-center justify-center gap-[18px] bg-cream transition-[opacity,visibility] duration-500",
        state === "fading" && "invisible opacity-0",
      )}
    >
      <Img
        image={logo}
        alt=""
        sizes="220px"
        priority
        className="h-auto w-[min(220px,50vw)] animate-loader-pulse motion-reduce:animate-none"
      />
      <div className="h-[3px] w-40 overflow-hidden rounded-xs bg-rule-faint">
        <div className="h-full w-2/5 animate-loader-bar bg-kasavu motion-reduce:animate-none" />
      </div>
      <p className="m-0 text-xs leading-none font-semibold tracking-[0.18em] text-forest uppercase">
        {label}
      </p>
    </div>
  );
}
