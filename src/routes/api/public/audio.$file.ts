import { createFileRoute } from "@tanstack/react-router";

// Recorded voices of the first family. The voices of family cards need the family token.
export const Route = createFileRoute("/api/public/audio/$file")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { serveAudio } = await import("@/lib/files.server");
        return serveAudio(request, "", params.file);
      },
    },
  },
});
