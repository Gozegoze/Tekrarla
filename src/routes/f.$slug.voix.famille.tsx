import { createFileRoute } from "@tanstack/react-router";
import { FamilyTab } from "@/components/parent/tabs";

export const Route = createFileRoute("/f/$slug/voix/famille")({
  component: FamilyTab,
});
