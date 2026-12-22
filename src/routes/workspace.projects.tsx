import { createFileRoute } from "@tanstack/react-router";
import { WorkspaceProjects } from "@/components/site/workspace-projects";

export const Route = createFileRoute("/workspace/projects")({
  head: () => ({ meta: [
    { title: "Projects — COSAi" },
    { name: "description", content: "Group your saved COSAi scripts into projects and reopen them." },
    { property: "og:title", content: "Projects — COSAi" },
    { property: "og:description", content: "Group your saved COSAi scripts into projects and reopen them." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  component: ProjectsPage,
});

function ProjectsPage() {
  return <WorkspaceProjects />;
}
