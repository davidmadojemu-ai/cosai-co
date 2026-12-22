import { z } from "zod";

/** Most projects one account can keep. */
export const MAX_PROJECTS = 50;

export const projectDetailsInput = z.object({
  name: z.string().trim().min(1, "Give the project a name.").max(80, "Keep the name under 80 characters."),
  description: z.string().trim().max(300, "Keep the note under 300 characters.").default(""),
});
export const projectUpdateInput = projectDetailsInput.extend({ id: z.string().uuid() });
export const projectIdInput = z.object({ id: z.string().uuid() });
export const moveScriptInput = z.object({ scriptId: z.string().uuid(), projectId: z.string().uuid().nullable() });

export interface CreatorProject { id: string; name: string; description: string; updatedAt: string }
export interface ProjectScript { id: string; title: string; projectId: string | null; updatedAt: string }
export interface ProjectBoard { projects: CreatorProject[]; scripts: ProjectScript[] }
export type ProjectResult = { ok: true; message: string } | { ok: false; message: string };

/** Whether an account holding `count` projects may add another. */
export function canAddProject(count: number): boolean {
  return count < MAX_PROJECTS;
}

/** Scripts grouped by project id; scripts in no project, or in one that no longer exists, come back under `loose`. */
export function groupScripts(board: ProjectBoard): { byProject: Map<string, ProjectScript[]>; loose: ProjectScript[] } {
  const byProject = new Map<string, ProjectScript[]>(board.projects.map((project) => [project.id, []]));
  const loose: ProjectScript[] = [];
  for (const script of board.scripts) {
    const group = script.projectId ? byProject.get(script.projectId) : undefined;
    (group ?? loose).push(script);
  }
  return { byProject, loose };
}
