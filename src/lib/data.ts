import "server-only";
import type { Client, Project } from "./types";
import localProjects from "@/data/projects.json";
import localClients from "@/data/clients.json";

/*
  Data layer for projects.
  Right now it reads the local seed file (src/data/projects.json, the same data that seeds the database).
  The Work-page branch switches this to Supabase, keeping this file as the fallback.
*/
const all = (localProjects as Project[]).slice().sort((a, b) => a.sort_order - b.sort_order);

export async function getProjects(): Promise<Project[]> {
  return all;
}

export async function getFeaturedProjects(): Promise<Project[]> {
  return all.filter((p) => p.featured);
}

const clients = (localClients as Client[]).slice().sort((a, b) => a.sort_order - b.sort_order);
export async function getClients(): Promise<Client[]> {
  return clients;
}
