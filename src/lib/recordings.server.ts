import { logRecorderEvent } from "./activity.server";
import { allCards } from "./cards";
import { contentFor } from "./content";
import { familyByCode, familyBySlug, familyFiles, type Family } from "./families.server";
import { isFamilyCardId } from "./family";
import {
  cleanName,
  extensionForMime,
  mimeForExtension,
  uploadProblem,
  type RecordingRow,
} from "./recordings";

/** A card of the data file, a family card, or a word added from the parent screen. */
async function isCardId(family: Family, cardId: string): Promise<boolean> {
  const cards = allCards(contentFor(family.learnLang), family.learnLang);
  if (cards.some((card) => card.id === cardId)) return true;
  if (isFamilyCardId(cardId)) {
    const { isFamilyCardRow } = await import("./family.server");
    return isFamilyCardRow(family, cardId);
  }
  const { isCustomCardId } = await import("./custom-cards.server");
  return isCustomCardId(family, cardId);
}

export type UploadResult =
  | { ok: true; filePath: string }
  | { ok: false; reason: "code" }
  // "rejected": the server will not take this file. "server": storing failed, try again later.
  | { ok: false; reason: "rejected" | "server"; detail: string };

export type UploadErrorReport = {
  familyId: string;
  source: "server" | "phone";
  message: string;
  mime: string;
  size: number;
  userAgent: string;
  cardId: string;
  name: string;
};

/** Notes a failed upload so it can be diagnosed without the phone. Never throws. */
export async function logUploadError(report: UploadErrorReport): Promise<void> {
  try {
    console.error(
      `upload failed (${report.source}): ${report.message} [${report.mime}, ${report.size} bytes]`,
    );
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("upload_errors").insert({
      family_id: report.familyId,
      source: report.source,
      message: report.message.slice(0, 500),
      mime: report.mime.slice(0, 120),
      size_bytes: Math.max(0, Math.round(report.size)),
      user_agent: report.userAgent.slice(0, 400),
      card_id: report.cardId.slice(0, 100),
      recorder_name: cleanName(report.name),
    });
  } catch {
    // the log is a help, never a reason to fail
  }
}

export async function saveRecording(input: {
  code: string;
  cardId: string;
  name: string;
  bytes: Uint8Array;
  type: string;
  userAgent: string;
  country: string;
  /** Added from the parent space for this contributor (a voice note they sent). */
  byParent?: boolean;
}): Promise<UploadResult> {
  const family = await familyByCode(input.code);
  if (!family) return { ok: false, reason: "code" };
  const note = (event: "upload_ok" | "upload_fail", error = "") =>
    logRecorderEvent({
      familyId: family.id,
      event,
      name: input.name,
      cardId: input.cardId,
      mime: input.type,
      size: input.bytes.byteLength,
      error,
      userAgent: input.userAgent,
      country: input.country,
      byParent: input.byParent ?? false,
    });
  const fail = async (reason: "rejected" | "server", detail: string): Promise<UploadResult> => {
    await note("upload_fail", `${reason}: ${detail}`);
    await logUploadError({
      familyId: family.id,
      source: "server",
      message: `${reason}: ${detail}`,
      mime: input.type,
      size: input.bytes.byteLength,
      userAgent: input.userAgent,
      cardId: input.cardId,
      name: input.name,
    });
    return { ok: false, reason, detail };
  };
  const ext = extensionForMime(input.type, input.bytes.subarray(0, 16));
  const name = cleanName(input.name);
  const problem = uploadProblem({
    size: input.bytes.byteLength,
    extension: ext,
    name,
    knownCard: await isCardId(family, input.cardId),
  });
  if (problem || !ext) return fail("rejected", problem ?? "not audio");

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const previous = await supabaseAdmin
    .from("recordings")
    .select("file_path")
    .eq("family_id", family.id)
    .eq("card_id", input.cardId)
    .eq("recorder_name", name);
  if (previous.error) return fail("server", `read: ${previous.error.message}`);

  const unique = crypto.randomUUID().slice(0, 8);
  const filePath = `${input.cardId}-${Date.now().toString(36)}-${unique}.${ext}`;
  const files = await familyFiles(family, "recordings");
  const upload = await files.upload(filePath, input.bytes, mimeForExtension(ext));
  if (upload.error) return fail("server", `storage: ${upload.error.message}`);

  // One take per family, card and contributor: a new take replaces only that person's previous one.
  const saved = await supabaseAdmin.from("recordings").upsert(
    {
      family_id: family.id,
      card_id: input.cardId,
      file_path: filePath,
      recorder_name: name,
      created_at: new Date().toISOString(),
    },
    { onConflict: "family_id,card_id,recorder_name" },
  );
  if (saved.error) {
    await files.remove([filePath]);
    return fail("server", `save: ${saved.error.message}`);
  }
  const old = previous.data.map((row) => row.file_path).filter((path) => path !== filePath);
  if (old.length > 0) await files.remove(old);
  await note("upload_ok");
  return { ok: true, filePath };
}

/** A failure seen on the phone itself (no answer, timeout). Only accepted with the code. */
export async function reportUploadError(
  input: Omit<UploadErrorReport, "source" | "familyId"> & { code: string; country: string },
): Promise<{ ok: boolean }> {
  const family = await familyByCode(input.code);
  if (!family) return { ok: false };
  await logUploadError({ ...input, familyId: family.id, source: "phone" });
  // A take that got through as text after all is not a failure in the activity list.
  if (!input.message.startsWith("file failed, sent as text")) {
    await logRecorderEvent({
      familyId: family.id,
      event: "upload_fail",
      name: input.name,
      cardId: input.cardId,
      mime: input.mime,
      size: input.size,
      error: `phone: ${input.message}`,
      userAgent: input.userAgent,
      country: input.country,
    });
  }
  return { ok: true };
}

/** Deletes one contributor's recording of one card. */
export async function removeRecording(input: {
  code: string;
  cardId: string;
  name: string;
}): Promise<{ ok: boolean }> {
  const family = await familyByCode(input.code);
  if (!family) return { ok: false };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const rows = await supabaseAdmin
    .from("recordings")
    .select("id, file_path")
    .eq("family_id", family.id)
    .eq("card_id", input.cardId)
    .eq("recorder_name", input.name);
  if (rows.error) throw new Error("delete failed");
  if (rows.data.length > 0) {
    const files = await familyFiles(family, "recordings");
    await files.remove(rows.data.map((row) => row.file_path));
    const deleted = await supabaseAdmin
      .from("recordings")
      .delete()
      .eq("family_id", family.id)
      .in(
        "id",
        rows.data.map((row) => row.id),
      );
    if (deleted.error) throw new Error("delete failed");
  }
  return { ok: true };
}

/**
 * The list of recorded voices a family's app shows. The table itself is closed to browsers.
 * Family cards are left out: their voices are listed with the family token only.
 */
export async function listRecordingRows(slug?: string): Promise<RecordingRow[]> {
  const family = await familyBySlug(slug);
  if (!family) return [];
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("recordings")
    .select("card_id, file_path, recorder_name, created_at")
    .eq("family_id", family.id)
    .not("card_id", "like", "fam-%")
    .order("created_at", { ascending: false })
    .limit(5000);
  if (error) throw new Error("list failed");
  return data;
}
