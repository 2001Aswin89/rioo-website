export type ProjectCategory =
  | "tvcs"
  | "branding"
  | "strategy"
  | "performance-seo"
  | "smm"
  | "films"
  | "offline"
  | "web";

export type Project = {
  slug: string;
  title: string;
  client: string;
  category: ProjectCategory;
  industry: string;
  description: string;
  image: string; // path under /public (e.g. /projects/booch-brand-film.webp)
  width: number;
  height: number;
  featured: boolean;
  sort_order: number;
};
