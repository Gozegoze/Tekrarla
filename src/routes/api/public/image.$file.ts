import { createFileRoute } from "@tanstack/react-router";

// Pictures of added words are public to see: this address only ever serves one picture by name.
export const Route = createFileRoute("/api/public/image/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { serveImage } = await import("@/lib/files.server");
        return serveImage("", params.file);
      },
    },
  },
});
