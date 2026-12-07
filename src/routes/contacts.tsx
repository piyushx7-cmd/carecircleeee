import { createFileRoute } from "@tanstack/react-router";
import { CareCircleScreen } from "@/components/carecircle-screen";
export const Route = createFileRoute("/contacts")({
  head: () => ({
    meta: [
      { title: "Emergency contacts — CareCircle" },
      { name: "description", content: "Keep trusted family and friends one call away." },
      { property: "og:title", content: "Emergency contacts — CareCircle" },
      { property: "og:description", content: "Keep trusted family and friends one call away." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <CareCircleScreen screen="contacts" />;
}
