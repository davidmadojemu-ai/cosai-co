import { createFileRoute } from "@tanstack/react-router";

import { AdminCommandCentre } from "@/components/admin/admin-command-centre";
import { ADMIN_SECTIONS, type AdminSectionId } from "@/lib/admin-prototype";

export const Route = createFileRoute("/admin")({
  validateSearch: (search: Record<string, unknown>): { section: AdminSectionId } => ({
    section: ADMIN_SECTIONS.includes(search["section"] as AdminSectionId)
      ? (search["section"] as AdminSectionId)
      : "overview",
  }),
  head: () => ({
    meta: [
      { title: "COSAi Command Centre" },
      {
        name: "description",
        content: "Private COSAi operations with verified data sources and protected access.",
      },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "COSAi Command Centre" },
      { property: "og:description", content: "Private COSAi administration and operations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OwnerConsolePage,
});

function OwnerConsolePage() {
  const { section } = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <AdminCommandCentre
      section={section}
      onNavigate={(nextSection) => {
        void navigate({ search: (previous) => ({ ...previous, section: nextSection }) });
      }}
    />
  );
}
