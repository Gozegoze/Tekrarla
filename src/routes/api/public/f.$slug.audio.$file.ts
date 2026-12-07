import { createFileRoute } from "@tanstack/react-router";

// Recorded voices of one family: the slug only ever reaches that family's own files.
export const Route = createFileRoute("/api/public/f/$slug/audio/$file")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { serveAudio } = await import("@/lib/files.server");
        // An empty slug would mean the first family, which has its own address.
        if (!params.slug) return new Response("Not found", { status: 404 });
        return serveAudio(request, params.slug, params.file);
      },
    },
  },
});
