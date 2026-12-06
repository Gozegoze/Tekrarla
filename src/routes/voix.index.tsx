import { createFileRoute, redirect } from "@tanstack/react-router";

// The parent space opens on its dashboard.
export const Route = createFileRoute("/voix/")({
  beforeLoad: () => {
    throw redirect({ to: "/voix/tableau", replace: true });
  },
});
