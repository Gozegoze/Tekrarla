import { createFileRoute } from "@tanstack/react-router";
import { VoicesTab } from "@/components/parent/VoicesTab";

export const Route = createFileRoute("/f/$slug/voix/voix")({
  component: VoicesTab,
});
