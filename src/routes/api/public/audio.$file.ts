import { createFileRoute } from "@tanstack/react-router";
import { isFamilyFile } from "@/lib/family";
import { RECORDING_FILE_PATTERN, mimeForExtension } from "@/lib/recordings";

// Recorded voices are public to listen to: this address only ever serves one audio file by name.
// The voices of family cards say real names: they need the family token.
export const Route = createFileRoute("/api/public/audio/$file")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const file = params.file;
        if (!RECORDING_FILE_PATTERN.test(file)) return new Response("Not found", { status: 404 });
        const family = isFamilyFile(file);
        if (family) {
          const { hasFamilyToken } = await import("@/lib/family.server");
          if (!hasFamilyToken(request)) return new Response("Unauthorized", { status: 401 });
        }
        const { readRecordingFile } = await import("@/lib/recordings.server");
        const bytes = await readRecordingFile(file);
        if (!bytes) return new Response("Not found", { status: 404 });

        const headers = new Headers({
          "Content-Type": mimeForExtension(file.split(".").pop() ?? ""),
          "Cache-Control": `${family ? "private" : "public"}, max-age=31536000, immutable`,
          "Accept-Ranges": "bytes",
        });
        if (family) headers.set("Vary", "Authorization");
        // iPhone and iPad ask for audio in pieces.
        const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
        if (range && (range[1] || range[2])) {
          const total = bytes.byteLength;
          let start = range[1] ? Number(range[1]) : total - Number(range[2]);
          let end = range[1] && range[2] ? Number(range[2]) : total - 1;
          start = Math.max(0, start);
          end = Math.min(end, total - 1);
          if (start > end) {
            headers.set("Content-Range", `bytes */${total}`);
            return new Response(null, { status: 416, headers });
          }
          headers.set("Content-Range", `bytes ${start}-${end}/${total}`);
          headers.set("Content-Length", String(end - start + 1));
          return new Response(bytes.slice(start, end + 1), { status: 206, headers });
        }
        headers.set("Content-Length", String(bytes.byteLength));
        return new Response(bytes, { headers });
      },
    },
  },
});
