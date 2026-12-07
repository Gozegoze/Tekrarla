import { createFileRoute } from "@tanstack/react-router";

// Photos of one family: only for a device that holds that family's token.
export const Route = createFileRoute("/api/public/f/$slug/family-photo/$file")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { servePhoto } = await import("@/lib/files.server");
        if (!params.slug) return new Response("Unauthorized", { status: 401 });
        return servePhoto(request, params.slug, params.file);
      },
    },
  },
});
