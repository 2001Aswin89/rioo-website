import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Client, Project } from "./types";
import localProjects from "@/data/projects.json";
import localClients from "@/data/clients.json";

/*
  DATA LAYER
  Projects and clients come from Supabase (Postgres) when the two env vars below are set, and from the
  local JSON files otherwise (the same data that seeds the database: see supabase/seed.sql).
  So the site always works: locally without any setup, and in production even if the database is down.

    NEXT_PUBLIC_SUPABASE_URL              https://<project-ref>.supabase.co
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY  sb_publishable_...   (or the legacy anon key)

  The key is the public one: Row Level Security only lets it READ published rows (supabase/schema.sql).
  We call Supabase's REST API (PostgREST) with fetch instead of adding the supabase-js package.

  Caching: 'use cache' + cacheLife('minutes') -> pages are prerendered, and a change in the database
  shows up on the live site within a few minutes without a redeploy.
*/

async function fromSupabase<T>(table: string, query: string): Promise<T[] | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null; // not configured -> use local data

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${table}?${query}`, {
      headers: { apikey: key, Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    return (await res.json()) as T[];
  } catch (err) {
    // a warning, not an error: the site keeps working on the local data
    console.warn(`[data] Supabase "${table}" unavailable, using local data:`, err instanceof Error ? err.message : err);
    return null;
  }
}

const byOrder = <T extends { sort_order: number }>(list: T[]) => list.slice().sort((a, b) => a.sort_order - b.sort_order);

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("projects");
  const rows = await fromSupabase<Project>(
    "projects",
    "select=slug,title,client,category,industry,description,image,width,height,featured,sort_order,services,strategy,approach,result&published=eq.true&order=sort_order.asc",
  );
  return rows?.length ? rows : byOrder(localProjects as Project[]);
}

export async function getFeaturedProjects(): Promise<Project[]> {
  return (await getProjects()).filter((p) => p.featured);
}

export async function getClients(): Promise<Client[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("clients");
  const rows = await fromSupabase<Client>(
    "clients",
    "select=slug,name,url,description,logo,logo_width,logo_height,sort_order&published=eq.true&order=sort_order.asc",
  );
  return rows?.length ? rows : byOrder(localClients as Client[]);
}

export async function getProject(slug: string): Promise<Project | undefined> {
  return (await getProjects()).find((p) => p.slug === slug);
}
