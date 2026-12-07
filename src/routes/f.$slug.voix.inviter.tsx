import { createFileRoute } from "@tanstack/react-router";
import { InviteTab } from "@/components/parent/tabs";

export const Route = createFileRoute("/f/$slug/voix/inviter")({
  component: InviteTab,
});
