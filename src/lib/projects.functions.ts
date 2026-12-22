import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { moveScriptInput, projectDetailsInput, projectIdInput, projectUpdateInput } from "./projects";

async function requireOwner(): Promise<string> {
  const { requireAccountUserId } = await import("./account-identity.server");
  return requireAccountUserId();
}

export const getProjectBoard = createServerFn({ method: "GET" }).handler(async () => {
  const ownerKey = await requireOwner();
  setResponseHeader("Cache-Control", "private, no-store");
  const { readProjectBoard } = await import("./project-store.server");
  return readProjectBoard(ownerKey);
});

export const addProject = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => projectDetailsInput.parse(input))
  .handler(async ({ data }) => {
    const ownerKey = await requireOwner();
    const { createProject } = await import("./project-store.server");
    return createProject(ownerKey, data);
  });

export const saveProject = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => projectUpdateInput.parse(input))
  .handler(async ({ data }) => {
    const ownerKey = await requireOwner();
    const { updateProject } = await import("./project-store.server");
    return updateProject(ownerKey, data.id, { name: data.name, description: data.description });
  });

export const removeProject = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => projectIdInput.parse(input))
  .handler(async ({ data }) => {
    const ownerKey = await requireOwner();
    const { deleteProject } = await import("./project-store.server");
    return deleteProject(ownerKey, data.id);
  });

export const moveScriptToProject = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => moveScriptInput.parse(input))
  .handler(async ({ data }) => {
    const ownerKey = await requireOwner();
    const { moveScript } = await import("./project-store.server");
    return moveScript(ownerKey, data.scriptId, data.projectId);
  });
