import { createFileRoute } from "@tanstack/react-router";
import { FAMILY_PHOTO_PATTERN } from "@/lib/family";

// Family photos are private: this address answers only a device that holds the family token.
export const Route = createFileRoute("/api/public/family-photo/$file")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { hasFamilyToken, readFamilyPhoto } = await import("@/lib/family.server");
        if (!hasFamilyToken(request)) return new Response("Unauthorized", { status: 401 });
        const file = params.file;
        if (!FAMILY_PHOTO_PATTERN.test(file)) return new Response("Not found", { status: 404 });
        const bytes = await readFamilyPhoto(file);
        if (!bytes) return new Response("Not found", { status: 404 });
        return new Response(bytes, {
          headers: {
            "Content-Type": file.endsWith(".webp") ? "image/webp" : "image/jpeg",
            "Content-Length": String(bytes.byteLength),
            // Kept by this device only, never by a shared cache.
            "Cache-Control": "private, max-age=31536000, immutable",
            Vary: "Authorization",
          },
        });
      },
    },
  },
});
