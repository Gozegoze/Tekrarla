import { editImage, GatewayError } from "@lovable.dev/ai-gateway";
import refAnne from "@/assets/cards/anne.webp?inline";
import refDede from "@/assets/cards/dede.webp?inline";
import refBebek from "@/assets/cards/bebek.webp?inline";
import refKedi from "@/assets/cards/kedi.webp?inline";
import refKopek from "@/assets/cards/kopek.webp?inline";
import refTavsan from "@/assets/cards/tavsan.webp?inline";
import refElma from "@/assets/cards/elma.webp?inline";
import refTop from "@/assets/cards/top.webp?inline";
import refKitap from "@/assets/cards/kitap.webp?inline";
import {
  categoriesForAdding,
  cleanText,
  kindFor,
  newCardId,
  type CustomCard,
  type NewCard,
} from "./custom-cards";
import { contentFor } from "./content";
import { familyByCode, familyBySlug, familyFiles, type Family } from "./families.server";
import { ADDED_WORDS_PER_FAMILY } from "./family-space";

const COLUMNS = "id, category_id, kind, tr, fr, sound, emoji, image_path, created_at, hidden";

// Existing illustrations given to the image model as the style to follow, by kind of subject.
const STYLE_REFERENCES: Record<string, string[]> = {
  aile: [refAnne, refDede, refBebek],
  hayvanlar: [refKedi, refKopek, refTavsan],
  default: [refElma, refTop, refKitap],
};

function dataUrlToBlob(dataUrl: string): Blob {
  const comma = dataUrl.indexOf(",");
  const text = atob(dataUrl.slice(comma + 1));
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  return new Blob([bytes], { type: "image/webp" });
}

/** Every added word, hidden ones included. Words are not secret, so anyone may ask. */
export async function listCustomCardRows(slug?: string): Promise<CustomCard[]> {
  const family = await familyBySlug(slug);
  if (!family) return [];
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("custom_cards")
    .select(COLUMNS)
    .eq("family_id", family.id)
    .order("created_at", { ascending: true })
    .limit(2000);
  if (error) throw new Error("list failed");
  return data;
}

export async function isCustomCardId(family: Family, cardId: string): Promise<boolean> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("custom_cards")
    .select("id")
    .eq("family_id", family.id)
    .eq("id", cardId)
    .limit(1);
  return (data?.length ?? 0) > 0;
}

type Result<T = object> =
  | ({ ok: true } & T)
  | { ok: false; reason: "code" | "invalid" | "server" | "full" };

export async function createCustomCards(input: {
  code: string;
  categoryId: string;
  cards: NewCard[];
}): Promise<Result<{ cards: CustomCard[] }>> {
  const family = await familyByCode(input.code);
  if (!family) return { ok: false, reason: "code" };
  const category = categoriesForAdding(contentFor(family.learnLang)).find((c) => c.id === input.categoryId);
  const rows = input.cards
    .map((card) => ({
      tr: cleanText(card.tr),
      fr: cleanText(card.fr),
      sound: cleanText(card.sound),
      emoji: card.emoji.trim().slice(0, 16),
    }))
    .filter((card) => card.tr);
  if (!category || rows.length === 0) return { ok: false, reason: "invalid" };
  const start = Date.now();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  // A family's list of added words has a ceiling, so no space grows without bound.
  const existing = await supabaseAdmin
    .from("custom_cards")
    .select("id", { count: "exact", head: true })
    .eq("family_id", family.id);
  if (existing.error) return { ok: false, reason: "server" };
  if ((existing.count ?? 0) + rows.length > ADDED_WORDS_PER_FAMILY) {
    return { ok: false, reason: "full" };
  }
  const { data, error } = await supabaseAdmin
    .from("custom_cards")
    .insert(
      rows.map((card, i) => ({
        ...card,
        family_id: family.id,
        id: newCardId(category.id, crypto.randomUUID()),
        category_id: category.id,
        kind: kindFor(category),
        // One millisecond apart, so the cards keep the order they were typed in.
        created_at: new Date(start + i).toISOString(),
      })),
    )
    .select(COLUMNS);
  if (error) return { ok: false, reason: "server" };
  return { ok: true, cards: data };
}

export async function editCustomCard(input: {
  code: string;
  id: string;
  tr: string;
  fr: string;
  sound: string;
  emoji: string;
}): Promise<Result> {
  const family = await familyByCode(input.code);
  if (!family) return { ok: false, reason: "code" };
  const tr = cleanText(input.tr);
  if (!tr) return { ok: false, reason: "invalid" };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("custom_cards")
    .update({
      tr,
      fr: cleanText(input.fr),
      sound: cleanText(input.sound),
      emoji: input.emoji.trim().slice(0, 16),
    })
    .eq("family_id", family.id)
    .eq("id", input.id);
  return error ? { ok: false, reason: "server" } : { ok: true };
}

/** Hiding never deletes: the card and its recordings come back when it is shown again. */
export async function hideCustomCard(input: {
  code: string;
  id: string;
  hidden: boolean;
}): Promise<Result> {
  const family = await familyByCode(input.code);
  if (!family) return { ok: false, reason: "code" };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin
    .from("custom_cards")
    .update({ hidden: input.hidden })
    .eq("family_id", family.id)
    .eq("id", input.id);
  return error ? { ok: false, reason: "server" } : { ok: true };
}

function imagePrompt(
  card: Pick<CustomCard, "tr" | "fr" | "category_id">,
  learnLang: Family["learnLang"],
): string {
  // The French text is the clearer one for the model: it is the helper of a family that
  // learns Turkish, and the learned word of a family that learns French.
  const french = learnLang === "fr" ? card.tr : card.fr;
  const turkish = learnLang === "fr" ? card.fr : card.tr;
  const subject = french
    ? turkish
      ? `${french} (in Turkish: "${turkish}")`
      : `"${french}" (French)`
    : `"${turkish}" (Turkish)`;
  const framing =
    card.category_id === "aile"
      ? "A friendly head-and-shoulders portrait, framed like the reference portraits."
      : "One single subject, centred, filling most of the square.";
  return [
    `Draw one new illustration for a toddler's picture-word card. Subject: ${subject}.`,
    "The attached pictures are style references only: do not copy their subjects.",
    "Match their style exactly: soft, rounded, flat vector illustration, the same thick dark brown outline, the same warm palette, simple friendly shapes, the same level of detail.",
    framing,
    "No text, no letters, no numbers, no frame, no shadow on the ground, no background: the background must be fully transparent.",
  ].join(" ");
}

/** Draws (or redraws) the picture of an added word in the style of the existing cards. */
export async function makeCardImage(input: {
  code: string;
  id: string;
}): Promise<Result<{ imagePath: string }> | { ok: false; reason: "image" }> {
  const family = await familyByCode(input.code);
  if (!family) return { ok: false, reason: "code" };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const found = await supabaseAdmin
    .from("custom_cards")
    .select(COLUMNS)
    .eq("family_id", family.id)
    .eq("id", input.id)
    .maybeSingle();
  if (found.error) return { ok: false, reason: "server" };
  const card = found.data;
  if (!card) return { ok: false, reason: "invalid" };

  let encoded: string | undefined;
  try {
    const references = STYLE_REFERENCES[card.category_id] ?? STYLE_REFERENCES["default"] ?? [];
    const result = await editImage({
      model: "openai/gpt-image-2.5-sunburst",
      image: references.map(dataUrlToBlob),
      prompt: imagePrompt(card, family.learnLang),
      background: "transparent",
      output_format: "webp",
      output_compression: 85,
      quality: "medium",
      // The model cannot draw smaller than this; the app shows it at card size.
      size: "1024x1024",
      n: 1,
    });
    encoded = result.data?.[0]?.b64_json;
  } catch (error) {
    const detail =
      error instanceof GatewayError ? `${error.code} ${error.httpStatus ?? ""}` : String(error);
    console.error(`card image failed for ${card.id}: ${detail}`);
    return { ok: false, reason: "image" };
  }
  if (!encoded) return { ok: false, reason: "image" };

  const text = atob(encoded);
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  const imagePath = `${card.id}-${Date.now().toString(36)}.webp`;
  const files = await familyFiles(family, "card-images");
  const upload = await files.upload(imagePath, bytes, "image/webp");
  if (upload.error) return { ok: false, reason: "server" };
  const saved = await supabaseAdmin
    .from("custom_cards")
    .update({ image_path: imagePath })
    .eq("family_id", family.id)
    .eq("id", card.id);
  if (saved.error) {
    await files.remove([imagePath]);
    return { ok: false, reason: "server" };
  }
  if (card.image_path) await files.remove([card.image_path]);
  return { ok: true, imagePath };
}
