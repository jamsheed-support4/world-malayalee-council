import type {
  Album,
  AnniversaryYear,
  Article,
  ByLaws,
  FaqGroup,
  FormReference,
  Publications,
  Video,
} from "@/lib/schemas/index.ts";
import { index, resources } from "./load.ts";

// ---------------------------------------------------------------- Gallery and videos

export async function getAlbums(): Promise<Album[]> {
  return resources.gallery;
}

export async function getAlbum(id: string): Promise<Album | null> {
  return index.album.get(id) ?? null;
}

/** All photos across the albums, as the gallery's "All albums (N photos)" counts them. */
export async function getPhotoCount(): Promise<number> {
  return resources.gallery.reduce((n, a) => n + a.photos.length, 0);
}

export async function getVideos(): Promise<Video[]> {
  return resources.videos;
}

// ---------------------------------------------------------------- Publications and archives

export async function getPublications(): Promise<Publications> {
  return resources.publications;
}

export async function getAnniversaryArchives(): Promise<AnniversaryYear[]> {
  return resources.anniversaries;
}

// ---------------------------------------------------------------- Articles

/** Articles in the reference's order, optionally only one language. */
export async function getArticles(lang?: Article["lang"]): Promise<Article[]> {
  return lang ? resources.articles.filter((a) => a.lang === lang) : resources.articles;
}

export async function getArticle(slug: string): Promise<Article | null> {
  return index.article.get(slug) ?? null;
}

// ---------------------------------------------------------------- FAQ, By-Laws, forms

export async function getFaq(): Promise<FaqGroup[]> {
  return resources.faq;
}

export async function getByLaws(): Promise<ByLaws> {
  return resources.bylaws;
}

/** Countries, dial codes, states, enquiry topics and office routing for the forms. */
export async function getFormReference(): Promise<FormReference> {
  return resources.forms;
}
