import { createFileRoute } from "@tanstack/react-router";
import { CareCircleScreen } from "@/components/carecircle-screen";
export const Route = createFileRoute("/requests")({
  head: () => ({
    meta: [
      { title: "Assistance requests — CareCircle" },
      {
        name: "description",
        content: "Request everyday assistance and track your volunteer’s progress.",
      },
      { property: "og:title", content: "Assistance requests — CareCircle" },
      {
        property: "og:description",
        content: "Request everyday assistance and track your volunteer’s progress.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <CareCircleScreen screen="requests" />;
}
