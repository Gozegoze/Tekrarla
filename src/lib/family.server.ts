import {
  MAX_PHOTO_BYTES,
  cleanFamilyText,
  newFamilyId,
  photoKind,
  type FamilyCard,
} from "./family";
import { cleanName, type RecordingRow } from "./recordings";
import { familyByCode, familyByToken, familyFiles, type Family } from "./families.server";

const COLUMNS =
  "id, display_name, relation_fr, intro_tr, recorder_name, photo_path, sort_order, hidden, created_at";

export async function isFamilyCardRow(family: Family, cardId: string): Promise<boolean> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("family_cards")
    .select("id")
    .eq("family_id", family.id)
    .eq("id", cardId)
    .limit(1);
  return (data?.length ?? 0) > 0;
}

/** Names, photos and voices of the family: only for a device that holds the token. */
export async function listFamilyData(
  token: string,
): Promise<
  | { ok: true; cards: FamilyCard[]; recordings: RecordingRow[]; childName: string }
  | { ok: false }
> {
  const family = await familyByToken(token);
  if (!family) return { ok: false };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const [cards, recordings, names] = await Promise.all([
    supabaseAdmin
      .from("family_cards")
      .select(COLUMNS)
      .eq("family_id", family.id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(500),
    supabaseAdmin
      .from("recordings")
      .select("card_id, file_path, recorder_name, created_at")
      .eq("family_id", family.id)
      .like("card_id", "fam-%")
      .limit(2000),
    // The child's first name is private too: it comes with the token, never without.
    supabaseAdmin.from("families").select("child_name").eq("id", family.id).maybeSingle(),
  ]);
  if (cards.error || recordings.error) throw new Error("list failed");
  return {
    ok: true,
    cards: cards.data,
    recordings: recordings.data,
    childName: names.data?.child_name ?? "",
  };
}

type Result<T = object> =
  | ({ ok: true } & T)
  | { ok: false; reason: "code" | "invalid" | "photo" | "server" };

/** Adds a card (no id) or changes one. A photo replaces the previous one. */
export async function saveFamilyCardRow(input: {
  code: string;
  id?: string | undefined;
  displayName: string;
  relationFr: string;
  introTr: string;
  recorderName: string;
  photo?: Uint8Array | undefined;
}): Promise<Result<{ id: string }>> {
  const family = await familyByCode(input.code);
  if (!family) return { ok: false, reason: "code" };
  const displayName = cleanFamilyText(input.displayName);
  if (!displayName) return { ok: false, reason: "invalid" };
  const kind = input.photo ? photoKind(input.photo.subarray(0, 16)) : null;
  if (input.photo && (!kind || input.photo.byteLength > MAX_PHOTO_BYTES)) {
    return { ok: false, reason: "photo" };
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const fields = {
    display_name: displayName,
    relation_fr: cleanFamilyText(input.relationFr),
    intro_tr: cleanFamilyText(input.introTr),
    recorder_name: cleanName(input.recorderName),
  };

  let id = input.id;
  let oldPhoto: string | null = null;
  if (id) {
    const found = await supabaseAdmin
      .from("family_cards")
      .select("photo_path")
      .eq("family_id", family.id)
      .eq("id", id)
      .maybeSingle();
    if (found.error) return { ok: false, reason: "server" };
    if (!found.data) return { ok: false, reason: "invalid" };
    oldPhoto = found.data.photo_path;
    const saved = await supabaseAdmin
      .from("family_cards")
      .update(fields)
      .eq("family_id", family.id)
      .eq("id", id);
    if (saved.error) return { ok: false, reason: "server" };
  } else {
    const last = await supabaseAdmin
      .from("family_cards")
      .select("sort_order")
      .eq("family_id", family.id)
      .order("sort_order", { ascending: false })
      .limit(1);
    if (last.error) return { ok: false, reason: "server" };
    id = newFamilyId(crypto.randomUUID());
    const saved = await supabaseAdmin
      .from("family_cards")
      .insert({ ...fields, family_id: family.id, id, sort_order: (last.data[0]?.sort_order ?? 0) + 1 });
    if (saved.error) return { ok: false, reason: "server" };
  }

  if (input.photo && kind) {
    const photoPath = `${id}-${Date.now().toString(36)}.${kind}`;
    const files = await familyFiles(family, "family-photos");
    const upload = await files.upload(
      photoPath,
      input.photo,
      kind === "webp" ? "image/webp" : "image/jpeg",
    );
    if (upload.error) return { ok: false, reason: "photo" };
    const linked = await supabaseAdmin
      .from("family_cards")
      .update({ photo_path: photoPath })
      .eq("family_id", family.id)
      .eq("id", id);
    if (linked.error) {
      await files.remove([photoPath]);
      return { ok: false, reason: "photo" };
    }
    if (oldPhoto) await files.remove([oldPhoto]);
  }
  return { ok: true, id };
}

/** Hiding never deletes: the card, its photo and its recording come back when shown again. */
export async function hideFamilyCard(input: {
  code: string;
  id: string;
  hidden: boolean;
}): Promise<Result> {
  const family = await familyByCode(input.code);
  if (!family) return { ok: false, reason: "code" };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("family_cards")
    .update({ hidden: input.hidden })
    .eq("family_id", family.id)
    .eq("id", input.id);
  return error ? { ok: false, reason: "server" } : { ok: true };
}

/** The cards take the order of the given ids. */
export async function orderFamilyCards(input: { code: string; ids: string[] }): Promise<Result> {
  const family = await familyByCode(input.code);
  if (!family) return { ok: false, reason: "code" };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const results = await Promise.all(
    input.ids.map((id, i) =>
      supabaseAdmin
        .from("family_cards")
        .update({ sort_order: i + 1 })
        .eq("family_id", family.id)
        .eq("id", id),
    ),
  );
  return results.some((r) => r.error) ? { ok: false, reason: "server" } : { ok: true };
}
