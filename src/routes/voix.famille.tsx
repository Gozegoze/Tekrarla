import { createFileRoute } from "@tanstack/react-router";
import { FamilyTab } from "@/components/parent/tabs";

export const Route = createFileRoute("/voix/famille")({
  component: FamilyTab,
});
