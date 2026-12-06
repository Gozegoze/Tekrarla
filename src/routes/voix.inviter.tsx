import { createFileRoute } from "@tanstack/react-router";
import { InviteTab } from "@/components/parent/tabs";

export const Route = createFileRoute("/voix/inviter")({
  component: InviteTab,
});
