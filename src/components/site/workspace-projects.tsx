import { forwardRef, useState, type ComponentPropsWithoutRef, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { AccountUser } from "@/lib/account-session";
import { addProject, getProjectBoard, moveScriptToProject, removeProject, saveProject } from "@/lib/projects.functions";
import { MAX_PROJECTS, canAddProject, groupScripts, type CreatorProject, type ProjectResult, type ProjectScript } from "@/lib/projects";
import { WorkspaceFrame, workspacePanel } from "./workspace-frame";

const selectClass = "h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring sm:w-52";

export interface WorkspaceProjectsProps extends ComponentPropsWithoutRef<"div"> {}
/** Lets a creator group saved scripts into projects and reopen them. */
export const WorkspaceProjects = forwardRef<HTMLDivElement, WorkspaceProjectsProps>(function WorkspaceProjects(props, ref) {
  return <WorkspaceFrame {...props} ref={ref} title="Projects" description="Group your saved scripts by video, series or client, and reopen them whenever you need.">
    {(user) => <ProjectsContent user={user} />}
  </WorkspaceFrame>;
});

function ProjectsContent({ user }: { user: AccountUser }) {
  const queryClient = useQueryClient();
  const read = useServerFn(getProjectBoard);
  const add = useServerFn(addProject);
  const save = useServerFn(saveProject);
  const remove = useServerFn(removeProject);
  const move = useServerFn(moveScriptToProject);
  const queryKey = ["workspace-projects", user.id];
  const board = useQuery({ queryKey, queryFn: () => read(), retry: false });
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editing, setEditing] = useState<CreatorProject | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const settle = {
    onSuccess: (result: ProjectResult) => {
      if (result.ok) { setNotice(result.message); setProblem(null); } else { setProblem(result.message); setNotice(null); }
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: () => { setProblem("That change could not be saved. Nothing was lost; please try again."); setNotice(null); },
  };
  const creating = useMutation({ mutationFn: () => add({ data: { name, description } }), ...settle, onSuccess: (result: ProjectResult) => { settle.onSuccess(result); if (result.ok) { setName(""); setDescription(""); } } });
  const saving = useMutation({ mutationFn: (project: CreatorProject) => save({ data: { id: project.id, name: project.name, description: project.description } }), ...settle, onSuccess: (result: ProjectResult) => { settle.onSuccess(result); if (result.ok) setEditing(null); } });
  const deleting = useMutation({ mutationFn: (id: string) => remove({ data: { id } }), ...settle });
  const moving = useMutation({ mutationFn: (input: { scriptId: string; projectId: string | null }) => move({ data: input }), ...settle });
  const busy = creating.isPending || saving.isPending || deleting.isPending || moving.isPending;

  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (!busy) creating.mutate(); };
  const projects = board.data?.projects ?? [];
  const grouped = board.data ? groupScripts(board.data) : null;
  const full = !canAddProject(projects.length);

  const scriptRow = (script: ProjectScript) => <li key={script.id} className="flex flex-col gap-3 border-t border-hairline py-4 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0">
      <p className="break-words font-semibold">{script.title}</p>
      <p className="mt-1 text-xs text-muted-foreground">Updated {script.updatedAt.slice(0, 10)}</p>
    </div>
    <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
      <label className="sr-only" htmlFor={`move-${script.id}`}>Project for {script.title}</label>
      <select id={`move-${script.id}`} className={selectClass} value={script.projectId && grouped?.byProject.has(script.projectId) ? script.projectId : ""} disabled={busy} onChange={(event) => moving.mutate({ scriptId: script.id, projectId: event.target.value || null })}>
        <option value="">No project</option>
        {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
      </select>
      <Button asChild variant="outline" className="shrink-0"><Link to="/workspace" search={{ script: script.id }} aria-label={`Open script: ${script.title}`}>Open</Link></Button>
    </div>
  </li>;

  return <>
    {notice ? <p role="status" className="rounded-xl border border-hairline bg-surface p-4 text-sm">{notice}</p> : null}
    {problem ? <p role="alert" className="rounded-xl border border-orange p-4 text-sm">{problem}</p> : null}
    {board.isError ? <p role="alert" className="rounded-xl border border-orange p-4 text-sm">Your projects could not be loaded. Reload the page to try again.</p> : null}

    <section aria-labelledby="new-project-title" className={workspacePanel}>
      <h2 id="new-project-title" className="font-display text-lg font-bold">New project</h2>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-4">
        <label htmlFor="project-name" className="block text-sm font-medium">Name<Input id="project-name" className="mt-2" required maxLength={80} value={name} disabled={busy || full} onChange={(event) => setName(event.target.value)} /></label>
        <label htmlFor="project-note" className="block text-sm font-medium">Note <span className="font-normal text-muted-foreground">(optional)</span><Textarea id="project-note" className="mt-2 min-h-20" maxLength={300} value={description} disabled={busy || full} onChange={(event) => setDescription(event.target.value)} /></label>
        {full ? <p className="text-sm text-muted-foreground">You have reached {MAX_PROJECTS} projects. Delete one to add another.</p> : null}
        <Button type="submit" variant="hero" disabled={busy || full || !board.data} className="w-full sm:w-fit">{creating.isPending ? "Creating…" : "Create project"}</Button>
      </form>
    </section>

    {board.isPending ? <p className="text-sm text-muted-foreground">Loading your projects…</p> : null}
    {board.data && projects.length === 0 ? <section className={`${workspacePanel} text-center text-muted-foreground`}><FolderOpen className="mx-auto mb-3 size-8" aria-hidden="true" /><p>No projects yet. Create one above, then move your scripts into it.</p></section> : null}

    {grouped ? projects.map((project) => {
      const scripts = grouped.byProject.get(project.id) ?? [];
      const titleId = `project-${project.id}`;
      const draft = editing?.id === project.id ? editing : null;
      return <section key={project.id} aria-labelledby={titleId} className={workspacePanel}>
        {draft ? <form className="flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); if (!busy) saving.mutate(draft); }}>
          <h2 id={titleId} className="sr-only">Edit {project.name}</h2>
          <label htmlFor={`name-${project.id}`} className="block text-sm font-medium">Name<Input id={`name-${project.id}`} className="mt-2" required maxLength={80} value={draft.name} disabled={busy} onChange={(event) => setEditing({ ...draft, name: event.target.value })} /></label>
          <label htmlFor={`note-${project.id}`} className="block text-sm font-medium">Note<Textarea id={`note-${project.id}`} className="mt-2 min-h-20" maxLength={300} value={draft.description} disabled={busy} onChange={(event) => setEditing({ ...draft, description: event.target.value })} /></label>
          <div className="flex flex-wrap gap-3"><Button type="submit" variant="hero" disabled={busy}>{saving.isPending ? "Saving…" : "Save project"}</Button><Button type="button" variant="outline" disabled={busy} onClick={() => setEditing(null)}>Cancel</Button></div>
        </form> : <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 id={titleId} className="break-words font-display text-xl font-bold">{project.name}</h2>
            {project.description ? <p className="mt-2 break-words text-sm text-muted-foreground">{project.description}</p> : null}
            <p className="mt-2 text-xs text-muted-foreground">{scripts.length} {scripts.length === 1 ? "script" : "scripts"}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button type="button" variant="outline" disabled={busy} aria-label={`Edit project: ${project.name}`} onClick={() => setEditing(project)}>Edit</Button>
            <Button type="button" variant="outline" disabled={busy} aria-label={`Delete project: ${project.name}`} onClick={() => { if (window.confirm(`Delete "${project.name}"? Its scripts are kept.`)) deleting.mutate(project.id); }}>Delete</Button>
          </div>
        </div>}
        {scripts.length ? <ul className="mt-5">{scripts.map(scriptRow)}</ul> : <p className="mt-5 border-t border-hairline pt-4 text-sm text-muted-foreground">No scripts here yet. Choose this project for a script below.</p>}
      </section>;
    }) : null}

    {grouped ? <section aria-labelledby="loose-title" className={workspacePanel}>
      <h2 id="loose-title" className="font-display text-lg font-bold">Not in a project</h2>
      {grouped.loose.length ? <ul className="mt-4">{grouped.loose.map(scriptRow)}</ul> : <p className="mt-3 text-sm text-muted-foreground">{board.data?.scripts.length ? "Every saved script is in a project." : <>No saved scripts yet. <Link to="/workspace" className="underline underline-offset-4">Write your first script</Link>.</>}</p>}
    </section> : null}
  </>;
}
