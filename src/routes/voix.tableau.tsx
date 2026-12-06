import { createFileRoute } from "@tanstack/react-router";
import { DashboardTab } from "@/components/parent/tabs";

export const Route = createFileRoute("/voix/tableau")({
  component: DashboardTab,
});
