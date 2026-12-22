import { z } from "zod";
import { MAX_PROJECTS, canAddProject, type CreatorProject, type ProjectBoard, type ProjectResult, type ProjectScript } from "./projects";

/**
 * Projects live in the private Lovable Cloud table `cosai_projects`; scripts point at one through
 * `cosai_scripts.project_id`. Both are service-role only, so every call must receive an owner key
 * already verified on the server, and every statement filters by it.
 */
async function cloud() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
function fail(action: string, error: { message: string }): never {
  console.error(`Project storage ${action} failed`, error.message);
  throw new Error(`Your projects could not ${action}.`);
}
const titleSchema = z.object({ title: z.string() }).passthrough();

export async function readProjectBoard(ownerKey: string): Promise<ProjectBoard> {
  const client = await cloud();
  const [projects, scripts] = await Promise.all([
    client.from("cosai_projects").select("id, name, description, updated_at").eq("user_id", ownerKey).order("updated_at", { ascending: false }).order("id", { ascending: false }).limit(MAX_PROJECTS),
    client.from("cosai_scripts").select("id, project_id, document, updated_at").eq("user_id", ownerKey).order("updated_at", { ascending: false }).order("id", { ascending: false }).limit(100),
  ]);
  if (projects.error) fail("be loaded", projects.error);
  if (scripts.error) fail("be loaded", scripts.error);
  return {
    projects: (projects.data ?? []).map((row): CreatorProject => ({ id: row.id, name: row.name, description: row.description, updatedAt: new Date(row.updated_at).toISOString() })),
    scripts: (scripts.data ?? []).map((row): ProjectScript => {
      const parsed = titleSchema.safeParse(row.document);
      return { id: row.id, title: parsed.success ? parsed.data.title : "Untitled script", projectId: row.project_id, updatedAt: new Date(row.updated_at).toISOString() };
    }),
  };
}

export async function createProject(ownerKey: string, details: { name: string; description: string }): Promise<ProjectResult> {
  const client = await cloud();
  const existing = await client.from("cosai_projects").select("id", { count: "exact", head: true }).eq("user_id", ownerKey);
  if (existing.error) fail("be created", existing.error);
  if (!canAddProject(existing.count ?? 0)) return { ok: false, message: `You can keep up to ${MAX_PROJECTS} projects. Delete one to add another.` };
  const { error } = await client.from("cosai_projects").insert({ user_id: ownerKey, name: details.name, description: details.description });
  if (error) fail("be created", error);
  return { ok: true, message: "Project created." };
}

export async function updateProject(ownerKey: string, id: string, details: { name: string; description: string }): Promise<ProjectResult> {
  const client = await cloud();
  const { data, error } = await client.from("cosai_projects").update({ name: details.name, description: details.description, updated_at: new Date().toISOString() }).eq("id", id).eq("user_id", ownerKey).select("id");
  if (error) fail("be saved", error);
  return data?.length ? { ok: true, message: "Project saved." } : { ok: false, message: "That project was not found." };
}

/** Scripts in the project are kept; the database returns them to "no project". */
export async function deleteProject(ownerKey: string, id: string): Promise<ProjectResult> {
  const client = await cloud();
  const { data, error } = await client.from("cosai_projects").delete().eq("id", id).eq("user_id", ownerKey).select("id");
  if (error) fail("be deleted", error);
  return data?.length ? { ok: true, message: "Project deleted. Its scripts were kept." } : { ok: false, message: "That project was not found." };
}

export async function moveScript(ownerKey: string, scriptId: string, projectId: string | null): Promise<ProjectResult> {
  const client = await cloud();
  if (projectId) {
    const project = await client.from("cosai_projects").select("id").eq("id", projectId).eq("user_id", ownerKey).maybeSingle();
    if (project.error) fail("be updated", project.error);
    if (!project.data) return { ok: false, message: "That project was not found." };
  }
  const { data, error } = await client.from("cosai_scripts").update({ project_id: projectId }).eq("id", scriptId).eq("user_id", ownerKey).select("id");
  if (error) fail("be updated", error);
  return data?.length ? { ok: true, message: projectId ? "Script moved." : "Script removed from the project." } : { ok: false, message: "That script was not found." };
}
