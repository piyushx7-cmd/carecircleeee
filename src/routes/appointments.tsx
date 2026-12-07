import { createFileRoute } from "@tanstack/react-router";
import { CareCircleScreen } from "@/components/carecircle-screen";
export const Route = createFileRoute("/appointments")({
  head: () => ({
    meta: [
      { title: "Appointments — CareCircle" },
      {
        name: "description",
        content: "Manage upcoming appointments and keep important dates close.",
      },
      { property: "og:title", content: "Appointments — CareCircle" },
      {
        property: "og:description",
        content: "Manage upcoming appointments and keep important dates close.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <CareCircleScreen screen="appointments" />;
}
