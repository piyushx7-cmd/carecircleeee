import { createFileRoute } from "@tanstack/react-router";
import { CareCircleScreen } from "@/components/carecircle-screen";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CareCircle — Your caring community" },
      {
        name: "description",
        content:
          "A helping hand for everyday life. Request assistance, connect with volunteers, and keep loved ones close with CareCircle.",
      },
      { property: "og:title", content: "CareCircle — Your caring community" },
      {
        property: "og:description",
        content: "A helping hand for everyday life, from a community that cares.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
function Index() {
  return <CareCircleScreen />;
}
