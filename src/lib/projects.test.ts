import { describe, expect, it } from "vitest";
import { MAX_PROJECTS, canAddProject, groupScripts, projectDetailsInput } from "./projects";

const script = (id: string, projectId: string | null) => ({ id, title: id, projectId, updatedAt: "2026-12-22T00:00:00.000Z" });

describe("creator projects", () => {
  it("requires a name of 1 to 80 characters and trims it", () => {
    expect(projectDetailsInput.safeParse({ name: "   " }).success).toBe(false);
    expect(projectDetailsInput.safeParse({ name: "x".repeat(81) }).success).toBe(false);
    expect(projectDetailsInput.parse({ name: "  Launch week  " })).toEqual({ name: "Launch week", description: "" });
  });
  it("stops an account at 50 projects", () => {
    expect(MAX_PROJECTS).toBe(50);
    expect(canAddProject(49)).toBe(true);
    expect(canAddProject(50)).toBe(false);
  });
  it("keeps every script: grouped under its project, or loose when it has none or the project is gone", () => {
    const board = { projects: [{ id: "p1", name: "A", description: "", updatedAt: "" }], scripts: [script("s1", "p1"), script("s2", null), script("s3", "deleted")] };
    const { byProject, loose } = groupScripts(board);
    expect(byProject.get("p1")?.map((item) => item.id)).toEqual(["s1"]);
    expect(loose.map((item) => item.id)).toEqual(["s2", "s3"]);
  });
});
