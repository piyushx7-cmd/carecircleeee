import { createFileRoute } from "@tanstack/react-router";
import { CareCircleScreen } from "@/components/carecircle-screen";
export const Route = createFileRoute("/feedback")({
  head: () => ({
    meta: [
      { title: "Feedback — CareCircle" },
      {
        name: "description",
        content: "Share your experience and thank your community volunteers.",
      },
      { property: "og:title", content: "Feedback — CareCircle" },
      {
        property: "og:description",
        content: "Share your experience and thank your community volunteers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <CareCircleScreen screen="feedback" />;
}
