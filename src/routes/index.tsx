import { createFileRoute } from "@tanstack/react-router";
import { ChildApp } from "@/components/tekrarla/ChildApp";

const TITLE = "Tekrarla ! Imagier sonore turc pour les tout-petits";
const DESCRIPTION =
  "Touche une image, écoute le mot en turc, répète. Un imagier sonore pour apprendre le turc à deux ans, avec un parent.";

export const Route = createFileRoute("/")({
  // "c" is the open category; without it the home shows the category tiles.
  validateSearch: (search: Record<string, unknown>): { c?: string } => {
    const c = search["c"];
    return typeof c === "string" && c ? { c } : {};
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { c } = Route.useSearch();
  return <ChildApp c={c} />;
}
