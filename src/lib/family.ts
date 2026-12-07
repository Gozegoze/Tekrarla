// Pure rules for the family cards: real people, their photo and their own voice.
import { frenchPunctuation } from "./punctuation";
import type { Category } from "@/data/words";
import type { RecordCard } from "./cards";
import { familyTitles } from "./content";
import { fileBase, type LearnLang } from "./family-space";
import { cleanName, sameName, type RecordingRow } from "./recordings";

export type FamilyCard = {
  id: string;
  display_name: string;
  relation_fr: string;
  intro_tr: string;
  /** The contributor this card belongs to: only their recording plays on it. */
  recorder_name: string;
  photo_path: string | null;
  sort_order: number;
  hidden: boolean;
  created_at: string;
};

export const FAMILY_CATEGORY_ID = "ailem";
const ID_PREFIX = "fam-";

export const FAMILY_PHOTO_PATTERN = /^fam-[a-z0-9-]{1,100}\.(webp|jpg)$/;
/** Photos are stored at most this wide, and never heavier than this. */
export const FAMILY_PHOTO_PX = 800;
export const MAX_PHOTO_BYTES = 1_500_000;
export const MAX_FAMILY_TEXT = 80;

export function newFamilyId(random: string): string {
  return `${ID_PREFIX}${random.replace(/[^a-z0-9]/g, "").slice(0, 8)}`;
}
export function isFamilyCardId(cardId: string): boolean {
  return cardId.startsWith(ID_PREFIX);
}
/** Photos and recordings of family cards are named after the card: they are never public. */
export function isFamilyFile(file: string): boolean {
  return file.startsWith(ID_PREFIX);
}

/** Address of a photo. It only answers a device that holds the family token. */
export function familyPhotoUrl(photoPath: string, slug = ""): string {
  return `${fileBase(slug)}/family-photo/${encodeURIComponent(photoPath)}`;
}

export function cleanFamilyText(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, MAX_FAMILY_TEXT);
}

/**
 * The sentence a person is asked to say when none was written, in the language the child
 * learns: "Merhaba Ayla, ben Ayşe abla!" or "Bonjour Léa, c'est Mamie !".
 */
export function defaultIntro(displayName: string, childName: string, lang: LearnLang): string {
  const name = cleanFamilyText(displayName);
  const child = childName.trim();
  if (lang === "fr") {
    return frenchPunctuation(child ? `Bonjour ${child}, c'est ${name} !` : `Bonjour, c'est ${name} !`);
  }
  return child ? `Merhaba ${child}, ben ${name}!` : `Merhaba, ben ${name}!`;
}
export function introSentence(
  card: Pick<FamilyCard, "display_name" | "intro_tr">,
  childName: string,
  lang: LearnLang,
): string {
  const written = card.intro_tr.replaceAll("{display_name}", card.display_name).trim();
  if (written) return lang === "fr" ? frenchPunctuation(written) : written;
  return defaultIntro(card.display_name, childName, lang);
}

/** Visible cards in the parent's order. */
export function visibleFamily(cards: readonly FamilyCard[]): FamilyCard[] {
  return cards
    .filter((card) => !card.hidden)
    .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at));
}

type Photos = Readonly<Record<string, string>>;
function art(card: FamilyCard, photos: Photos) {
  const url = card.photo_path ? photos[card.photo_path] : undefined;
  return { emoji: "🙂", photo: true, ...(url ? { imageUrl: url } : {}) };
}

/** The category "Ailem", or null when there is no card to show. */
export function familyCategory(
  cards: readonly FamilyCard[],
  photos: Photos,
  lang: LearnLang = "tr",
): Category | null {
  const shown = visibleFamily(cards);
  if (shown.length === 0) return null;
  return {
    id: FAMILY_CATEGORY_ID,
    emoji: "👨‍👩‍👧",
    ...familyTitles(lang),
    words: shown.map((card) => ({
      id: card.id,
      tr: card.display_name,
      fr: card.relation_fr,
      ...art(card, photos),
    })),
  };
}

/** "Ailem" comes first, before every other category. */
export function withFamily(categories: readonly Category[], family: Category | null): Category[] {
  return family ? [family, ...categories] : [...categories];
}

/** A family card only ever plays the voice of the person it shows. */
export function familyVoices<T extends Pick<RecordingRow, "card_id" | "recorder_name">>(
  cards: readonly FamilyCard[],
  rows: readonly T[],
): T[] {
  const owner = new Map(cards.map((card) => [card.id, card.recorder_name]));
  return rows.filter((row) => {
    const name = owner.get(row.card_id);
    return !!name && sameName(name, row.recorder_name);
  });
}

/** The cards a contributor records about themselves: shown first on the recording page. */
export function ownRecordCards(
  cards: readonly FamilyCard[],
  who: string,
  photos: Photos,
  childName = "",
  lang: LearnLang = "tr",
): RecordCard[] {
  if (!cleanName(who)) return [];
  return visibleFamily(cards)
    .filter((card) => sameName(card.recorder_name, who))
    .map((card) => ({
      id: card.id,
      categoryId: FAMILY_CATEGORY_ID,
      art: art(card, photos),
      title: card.display_name,
      prompt: introSentence(card, childName, lang),
      fr: card.relation_fr,
      own: true,
    }));
}

/** The order after moving one card up (-1) or down (+1). */
export function movedOrder(ids: readonly string[], id: string, by: -1 | 1): string[] {
  const from = ids.indexOf(id);
  const to = from + by;
  if (from < 0 || to < 0 || to >= ids.length) return [...ids];
  const next = [...ids];
  const other = next[to];
  if (other === undefined) return next;
  next[to] = id;
  next[from] = other;
  return next;
}

/**
 * The square cut out of a photo. Zoom 1 is the biggest centred square; a bigger zoom cuts a
 * smaller one. x and y (0 to 1, 0.5 = centre) move it, without ever leaving the photo.
 */
export function cropSquare(
  width: number,
  height: number,
  zoom: number,
  x = 0.5,
  y = 0.5,
): { sx: number; sy: number; side: number } {
  const side = Math.min(width, height) / Math.max(1, zoom);
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  return { sx: (width - side) * clamp(x), sy: (height - side) * clamp(y), side };
}

/** What the first bytes of a photo say it is. Only webp and jpeg are stored. */
export function photoKind(head: Uint8Array): "webp" | "jpg" | null {
  const text = (from: number, value: string) =>
    [...value].every((char, i) => head[from + i] === char.charCodeAt(0));
  if (text(0, "RIFF") && text(8, "WEBP")) return "webp";
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return "jpg";
  return null;
}
