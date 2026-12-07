import { createFileRoute } from "@tanstack/react-router";
import { CareCircleScreen } from "@/components/carecircle-screen";
export const Route = createFileRoute("/messages")({
  head: () => ({
    meta: [
      { title: "Messages — CareCircle" },
      { name: "description", content: "Connect with your assigned CareCircle volunteer." },
      { property: "og:title", content: "Messages — CareCircle" },
      { property: "og:description", content: "Connect with your assigned CareCircle volunteer." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <CareCircleScreen screen="messages" />;
}
