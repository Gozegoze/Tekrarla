import { createFileRoute } from "@tanstack/react-router";
import { ActivityTab } from "@/components/parent/tabs";

export const Route = createFileRoute("/voix/activite")({
  component: ActivityTab,
});
