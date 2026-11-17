import { cx } from "@/lib/cx";
import type { ImageInfo } from "@/lib/schemas/index.ts";
import { Img } from "./Img";

/** Initials for a portrait placeholder; titles such as Dr. and Adv. are skipped. */
export function initials(name: string): string {
  return name
    .replace(/\b(Dr|Prof|Adv|Rev|Fr|Mr|Mrs|Ms)\.\s*/gi, "")
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

type PortraitProps = {
  image: ImageInfo | null;
  /** null: the name is unknown; the placeholder shows `unknownMark` instead of initials. */
  name: string | null;
  sizes: string;
  /** Size and colour of the initials. */
  initialsClass: string;
  /** Shown when there is no name (the reference shows "?"). */
  unknownMark?: string;
  /** Alt text; defaults to the name. Pass "" when the name is written next to the photo. */
  alt?: string;
};

/**
 * A leader's photo, or their initials when the reference has no photo. Fills its parent:
 * the photo is cropped to the frame (cover, centre top), whatever its own shape.
 */
export function Portrait({
  image,
  name,
  sizes,
  initialsClass,
  unknownMark = "",
  alt,
}: PortraitProps) {
  if (image)
    return (
      <Img
        image={image}
        alt={alt ?? name ?? ""}
        altLang="en"
        sizes={sizes}
        pictureClassName="block size-full"
        className="size-full object-cover object-top"
      />
    );
  return (
    <span aria-hidden="true" className={cx("font-display font-semibold", initialsClass)}>
      {name ? initials(name) : unknownMark}
    </span>
  );
}
