import { createFileRoute } from "@tanstack/react-router";

// Pictures of the words one family added.
export const Route = createFileRoute("/api/public/f/$slug/image/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { serveImage } = await import("@/lib/files.server");
        if (!params.slug) return new Response("Not found", { status: 404 });
        return serveImage(params.slug, params.file);
      },
    },
  },
});
