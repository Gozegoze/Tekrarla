import { createFileRoute, redirect } from "@tanstack/react-router";

// A family's parent space opens on its dashboard.
export const Route = createFileRoute("/f/$slug/voix/")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/f/$slug/voix/tableau", params: { slug: params.slug }, replace: true });
  },
});
