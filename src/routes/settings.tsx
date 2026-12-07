import { createFileRoute } from "@tanstack/react-router";
import { CareCircleScreen } from "@/components/carecircle-screen";
export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "My account — CareCircle" },
      {
        name: "description",
        content: "Manage your CareCircle profile and volunteer availability.",
      },
      { property: "og:title", content: "My account — CareCircle" },
      {
        property: "og:description",
        content: "Manage your CareCircle profile and volunteer availability.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <CareCircleScreen screen="settings" />;
}
