// Pure rules for the words a parent adds from the parent screen (table custom_cards).
import type { Category, Word } from "@/data/words";
import { fileBase } from "./family-space";

export type CustomCard = {
  id: string;
  category_id: string;
  kind: string;
  tr: string;
  fr: string;
  sound: string;
  emoji: string;
  image_path: string | null;
  created_at: string;
  hidden: boolean;
};

export type NewCard = { tr: string; fr: string; sound: string; emoji: string };

/** Longest text of a card field and most cards added in one go. */
export const MAX_CARD_TEXT = 80;
export const MAX_CARDS_AT_ONCE = 30;

export const CARD_IMAGE_PATTERN = /^[a-z0-9-]{1,120}\.webp$/;

/** Address of a generated picture, served by the app itself. */
export function cardImageUrl(imagePath: string, slug = ""): string {
  return `${fileBase(slug)}/image/${encodeURIComponent(imagePath)}`;
}

/** Words can be added to every category except the phrase game, whose endings are written by hand. */
export function categoriesForAdding(categories: readonly Category[]): Category[] {
  return categories.filter((category) => !category.frames);
}

export function kindFor(category: Pick<Category, "phrases">): "word" | "phrase" {
  return category.phrases ? "phrase" : "word";
}

/** A new id never collides with the ids of the data file: "aile-x-1a2b3c4d". */
export function newCardId(categoryId: string, random: string): string {
  return `${categoryId}-x-${random.replace(/[^a-z0-9]/g, "").slice(0, 8)}`;
}

export function cleanText(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, MAX_CARD_TEXT);
}

/** Several words at once: one per line, "turc | français" with an optional "| son". */
export function parseBulk(text: string, emoji: string): { cards: NewCard[]; skipped: number } {
  const cards: NewCard[] = [];
  let skipped = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const [tr = "", fr = "", sound = ""] = line.split("|").map(cleanText);
    if (!tr || !fr) {
      skipped += 1;
      continue;
    }
    cards.push({ tr, fr, sound, emoji });
  }
  return { cards, skipped };
}

function toWord(card: CustomCard, category: Category, slug: string): Word {
  return {
    id: card.id,
    emoji: card.emoji || category.emoji,
    tr: card.tr,
    fr: card.fr,
    addedAt: card.created_at,
    ...(card.sound ? { sound: card.sound } : {}),
    ...(card.image_path ? { imageUrl: cardImageUrl(card.image_path, slug) } : {}),
  };
}

/** The app's categories with the added words at the end of theirs. Hidden ones are left out. */
export function withCustomCards(
  categories: readonly Category[],
  custom: readonly CustomCard[],
  slug = "",
): Category[] {
  const shown = custom
    .filter((card) => !card.hidden)
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  if (shown.length === 0) return [...categories];
  const known = new Set(
    categories.flatMap((c) => [
      ...c.words.map((w) => w.id),
      ...(c.frames ?? []).flatMap((f) => f.items.map((i) => i.id)),
    ]),
  );
  return categories.map((category) => {
    if (category.frames) return category;
    const extra = shown.filter((card) => card.category_id === category.id && !known.has(card.id));
    return extra.length === 0
      ? category
      : { ...category, words: [...category.words, ...extra.map((c) => toWord(c, category, slug))] };
  });
}

/** The visible added words created after a moment ("" or null: all of them), oldest first. */
export function addedSince(custom: readonly CustomCard[], since: string | null): CustomCard[] {
  const from = since ? Date.parse(since) : Number.NEGATIVE_INFINITY;
  return custom
    .filter((card) => !card.hidden && Date.parse(card.created_at) > from)
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
}

/**
 * The cards a returning contributor has not recorded and that were added after `since`
 * (their last recording). Cards of the data file have no date: they are never "new".
 */
export function newCardIds(
  cards: readonly { id: string; addedAt?: string }[],
  since: string | null,
  isDone: (id: string) => boolean,
): string[] {
  if (!since) return [];
  const from = Date.parse(since);
  return cards
    .filter((card) => card.addedAt && Date.parse(card.addedAt) > from && !isDone(card.id))
    .map((card) => card.id);
}
