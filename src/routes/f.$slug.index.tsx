import { createFileRoute } from "@tanstack/react-router";
import { ChildApp } from "@/components/tekrarla/ChildApp";

// The child's app of one family.
export const Route = createFileRoute("/f/$slug/")({
  // "c" is the open category; without it the home shows the category tiles.
  validateSearch: (search: Record<string, unknown>): { c?: string } => {
    const c = search["c"];
    return typeof c === "string" && c ? { c } : {};
  },
  component: FamilyHome,
});

function FamilyHome() {
  const { c } = Route.useSearch();
  return <ChildApp c={c} />;
}
