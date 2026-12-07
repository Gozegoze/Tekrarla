// Serves a family's sounds and pictures. The first family's addresses have no slug; a slug
// only ever reaches the files stored under that family.
import { CARD_IMAGE_PATTERN } from "./custom-cards";
import { bearerToken, familyBySlug, familyByToken, familyFiles } from "./families.server";
import { FAMILY_PHOTO_PATTERN, isFamilyFile } from "./family";
import { RECORDING_FILE_PATTERN, mimeForExtension } from "./recordings";

const notFound = () => new Response("Not found", { status: 404 });
const unauthorized = () => new Response("Unauthorized", { status: 401 });

/** True when the request carries the token of exactly this family. */
async function holdsToken(request: Request, familyId: string): Promise<boolean> {
  const owner = await familyByToken(bearerToken(request));
  return owner?.id === familyId;
}

/**
 * One recorded voice. Voices are public to listen to, except those of family cards, which
 * say real names and need the family token.
 */
export async function serveAudio(request: Request, slug: string, file: string): Promise<Response> {
  if (!RECORDING_FILE_PATTERN.test(file)) return notFound();
  const family = await familyBySlug(slug);
  if (!family) return notFound();
  const personal = isFamilyFile(file);
  if (personal && !(await holdsToken(request, family.id))) return unauthorized();
  const bytes = await (await familyFiles(family, "recordings")).read(file);
  if (!bytes) return notFound();

  const headers = new Headers({
    "Content-Type": mimeForExtension(file.split(".").pop() ?? ""),
    "Cache-Control": `${personal ? "private" : "public"}, max-age=31536000, immutable`,
    "Accept-Ranges": "bytes",
  });
  if (personal) headers.set("Vary", "Authorization");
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
}

/** A family photo: only for a device that holds that family's token. */
export async function servePhoto(request: Request, slug: string, file: string): Promise<Response> {
  const family = await familyBySlug(slug);
  if (!family || !(await holdsToken(request, family.id))) return unauthorized();
  if (!FAMILY_PHOTO_PATTERN.test(file)) return notFound();
  const bytes = await (await familyFiles(family, "family-photos")).read(file);
  if (!bytes) return notFound();
  return new Response(bytes, {
    headers: {
      "Content-Type": file.endsWith(".webp") ? "image/webp" : "image/jpeg",
      "Content-Length": String(bytes.byteLength),
      // Kept by this device only, never by a shared cache.
      "Cache-Control": "private, max-age=31536000, immutable",
      Vary: "Authorization",
    },
  });
}

/** The picture of an added word. Pictures are public to see. */
export async function serveImage(slug: string, file: string): Promise<Response> {
  if (!CARD_IMAGE_PATTERN.test(file)) return notFound();
  const family = await familyBySlug(slug);
  if (!family) return notFound();
  const bytes = await (await familyFiles(family, "card-images")).read(file);
  if (!bytes) return notFound();
  return new Response(bytes, {
    headers: {
      "Content-Type": "image/webp",
      "Content-Length": String(bytes.byteLength),
      // A redrawn picture gets a new name, so a name never changes content.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
