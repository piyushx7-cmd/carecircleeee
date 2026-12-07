import { createFileRoute } from "@tanstack/react-router";
import { CareCircleScreen } from "@/components/carecircle-screen";
export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Community administration — CareCircle" },
      {
        name: "description",
        content: "Review CareCircle members, assistance requests, and feedback.",
      },
      { property: "og:title", content: "Community administration — CareCircle" },
      {
        property: "og:description",
        content: "Review CareCircle members, assistance requests, and feedback.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <CareCircleScreen screen="admin" />;
}
