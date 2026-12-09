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

export type Client = {
  slug: string;
  name: string;
  url: string | null; // official website, when known
  description: string; // follows the name: "<name> is ..."
  logo: string; // white logo on transparent, under /public/clients
  logo_width: number;
  logo_height: number;
  sort_order: number;
};
