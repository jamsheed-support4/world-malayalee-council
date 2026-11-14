import type { ImageInfo } from "@/lib/schemas/index.ts";

type ImgProps = {
  image: ImageInfo;
  alt: string;
  /** Language of the alt text when it differs from the page ("en" on a Malayalam page). */
  altLang?: "en";
  /** Rendered width hint for the browser, e.g. "(min-width: 1041px) 25vw, 50vw". */
  sizes?: string;
  /** Above the fold: loads eagerly with high priority. */
  priority?: boolean;
  /** Art direction: this image replaces `image` when `media` matches (e.g. the phone hero). */
  art?: { image: ImageInfo; media: string };
  className?: string;
  /** Classes for the wrapping <picture>. */
  pictureClassName?: string;
};

const srcSet = (image: ImageInfo, format: string) =>
  image.widths.map((w) => `${image.base}-${w}.${format} ${w}w`).join(", ");

/**
 * Responsive image from `pnpm images` variants: AVIF and WebP sources with width
 * descriptors, lazy by default, and width/height set so the page does not shift.
 * Works in server and client components (no hooks).
 */
export function Img({
  image,
  alt,
  altLang,
  sizes = "100vw",
  priority = false,
  art,
  className,
  pictureClassName,
}: ImgProps) {
  const fallback = `${image.base}-${image.widths[image.widths.length - 1]}.webp`;
  return (
    <picture className={pictureClassName}>
      {art
        ? art.image.formats.map((f) => (
            <source
              key={`art-${f}`}
              media={art.media}
              type={`image/${f}`}
              srcSet={srcSet(art.image, f)}
              sizes={sizes}
              width={art.image.width}
              height={art.image.height}
            />
          ))
        : null}
      {image.formats.map((f) => (
        <source key={f} type={`image/${f}`} srcSet={srcSet(image, f)} sizes={sizes} />
      ))}
      <img
        src={fallback}
        alt={alt}
        lang={altLang}
        width={image.width}
        height={image.height}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : undefined}
        className={className}
      />
    </picture>
  );
}
