// The only module that reads src/content/. Everything is validated when this
// module loads, so a bad record fails `next build`. Phase 2 replaces this file
// with API calls; the functions in the other src/lib/data/* files keep their signatures.
import affiliates from "@/content/affiliates.json";
import anniversaries from "@/content/anniversaries.json";
import articles from "@/content/articles.json";
import bodies from "@/content/bodies.json";
import bylaws from "@/content/bylaws.json";
import conferences from "@/content/conferences.json";
import events from "@/content/events.json";
import faq from "@/content/faq.json";
import forms from "@/content/forms.json";
import forums from "@/content/forums.json";
import gallery from "@/content/gallery.json";
import history from "@/content/history.json";
import news from "@/content/news.json";
import people from "@/content/people.json";
import press from "@/content/press.json";
import projects from "@/content/projects.json";
import provinces from "@/content/provinces.json";
import publications from "@/content/publications.json";
import regions from "@/content/regions.json";
import roleGroups from "@/content/role-groups.json";
import roles from "@/content/roles.json";
import siteContact from "@/content/site.json";
import stats from "@/content/stats.json";
import terms from "@/content/terms.json";
import themes from "@/content/themes.json";
import videos from "@/content/videos.json";
import { SiteContact, SiteContent, Stats } from "@/lib/schemas/index.ts";

const site = SiteContent.parse({
  organisation: {
    people,
    terms,
    bodies,
    roles,
    roleGroups,
    regions,
    provinces,
    forums,
    affiliates,
  },
  records: { themes, projects, events, news, press, history, conferences },
  resources: { gallery, videos, publications, articles, anniversaries, faq, bylaws, forms },
});

export const organisation = site.organisation;
export const records = site.records;
export const resources = site.resources;

export const statistics: Stats = Stats.parse(stats);

export const contact: SiteContact = SiteContact.parse(siteContact);

/** Lookup tables built once from the validated data. */
export const index = {
  person: new Map(organisation.people.map((p) => [p.id, p])),
  role: new Map(organisation.roles.map((r) => [r.id, r])),
  body: new Map(organisation.bodies.map((b) => [b.id, b])),
  region: new Map(organisation.regions.map((r) => [r.slug, r])),
  province: new Map(organisation.provinces.map((p) => [p.slug, p])),
  forum: new Map(organisation.forums.map((f) => [f.slug, f])),
  theme: new Map(records.themes.map((t) => [t.slug, t])),
  project: new Map(records.projects.flatMap((p) => (p.slug ? [[p.slug, p] as const] : []))),
  event: new Map(records.events.map((e) => [e.slug, e])),
  news: new Map(records.news.map((n) => [`${n.year}/${n.slug}`, n])),
  milestone: new Map(records.history.milestones.map((m) => [m.id, m])),
  conference: new Map(records.conferences.map((c) => [c.year, c])),
  album: new Map(resources.gallery.map((a) => [a.id, a])),
  article: new Map(resources.articles.map((a) => [a.slug, a])),
};
