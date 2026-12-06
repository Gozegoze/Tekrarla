import { createFileRoute } from "@tanstack/react-router";
import { CARD_IMAGE_PATTERN } from "@/lib/custom-cards";

// Pictures of added words are public to see: this address only ever serves one picture by name.
export const Route = createFileRoute("/api/public/image/$file")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const file = params.file;
        if (!CARD_IMAGE_PATTERN.test(file)) return new Response("Not found", { status: 404 });
        const { readCardImage } = await import("@/lib/custom-cards.server");
        const bytes = await readCardImage(file);
        if (!bytes) return new Response("Not found", { status: 404 });
        return new Response(bytes, {
          headers: {
            "Content-Type": "image/webp",
            "Content-Length": String(bytes.byteLength),
            // A redrawn picture gets a new name, so a name never changes content.
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
