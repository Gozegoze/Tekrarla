import { createFileRoute } from "@tanstack/react-router";

// Family photos are private: this address answers only a device that holds the family token.
export const Route = createFileRoute("/api/public/family-photo/$file")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { servePhoto } = await import("@/lib/files.server");
        return servePhoto(request, "", params.file);
      },
    },
  },
});
