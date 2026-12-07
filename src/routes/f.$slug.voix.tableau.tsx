import { createFileRoute } from "@tanstack/react-router";
import { DashboardTab } from "@/components/parent/tabs";

export const Route = createFileRoute("/f/$slug/voix/tableau")({
  component: DashboardTab,
});
