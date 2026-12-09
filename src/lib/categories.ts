import type { ProjectCategory } from "./types";

/* Labels for the Work page "Sort By" menu (Figma order) and the industries / forms panel. */
export const CATEGORIES: { value: ProjectCategory; label: string }[] = [
  { value: "tvcs", label: "TVCs" },
  { value: "branding", label: "Branding Projects" },
  { value: "strategy", label: "Strategy & Planning" },
  { value: "performance-seo", label: "Performance & SEO" },
  { value: "smm", label: "Social Media Management" },
  { value: "films", label: "Films & Photoshoots" },
  { value: "offline", label: "Offline Creatives" },
  { value: "web", label: "Web & Mobile" }, // not in the Figma list, but one of RIOO's services
];

export const INDUSTRIES: { value: string; label: string }[] = [
  { value: "travel", label: "Travel" },
  { value: "real-estate", label: "Real Estate" },
  { value: "finance", label: "Finance" },
  { value: "food-beverage", label: "Food and Beverage" },
  { value: "education", label: "Education" },
  { value: "healthcare", label: "Healthcare" },
  { value: "fashion-lifestyle", label: "Fashion & Lifestyle" },
  { value: "technology", label: "Technology" },
  { value: "home-interiors", label: "Home & Interiors" },
  { value: "sports", label: "Sports" },
  { value: "community", label: "Community" },
  { value: "b2b", label: "B2B Industries" },
];

export const categoryLabel = (v: string) => CATEGORIES.find((c) => c.value === v)?.label ?? "All";
export const industryLabel = (v: string) => INDUSTRIES.find((c) => c.value === v)?.label ?? v;
