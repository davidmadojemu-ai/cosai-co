import { Outlet, createFileRoute } from "@tanstack/react-router";

// Layout for every signed-in workspace section. Each section gates itself on the account session.
export const Route = createFileRoute("/workspace")({ component: () => <Outlet /> });
