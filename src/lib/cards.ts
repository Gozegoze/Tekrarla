// Pure rules that turn the data file into cards: what is shown, spoken and recorded.
import { CATEGORIES, type Category, type Frame, type FrameItem, type Word } from "@/data/words";

/** Pause between the word alone and the full sentence in the phrase game, in milliseconds. */
export const PART_PAUSE_MS = 450;

export function capitalizeTr(text: string): string {
  const first = text.charAt(0);
  return first.toLocaleUpperCase("tr") + text.slice(first.length);
}

/** The frame with ___ replaced by root + ending, first letter capitalised the Turkish way. */
export function frameSentence(frame: Pick<Frame, "tr">, item: Pick<FrameItem, "root" | "ending">) {
  return capitalizeTr(frame.tr.replace("___", item.root + item.ending));
}

/** What the phone says for a phrase game card: the word, a pause, the sentence; or the sentence only. */
export function frameParts(
  frame: Pick<Frame, "tr">,
  item: Pick<FrameItem, "root" | "ending" | "base">,
  wordThenSentence: boolean,
): string[] {
  const sentence = frameSentence(frame, item);
  return wordThenSentence ? [`${capitalizeTr(item.base)}.`, sentence] : [sentence];
}

/** "kedi" + "miyav miyav" becomes "Kedi. Miyav miyav !"; words without a sound are spoken as is. */
export function wordParts(word: Pick<Word, "tr" | "sound">): string[] {
  if (!word.sound) return [word.tr];
  return [`${capitalizeTr(word.tr)}. ${capitalizeTr(word.sound)} !`];
}

/** Turkish punctuation for the recording page: no space before "!" or "?". */
export function turkishPunctuation(text: string): string {
  return text.replace(/\s+([!?])/g, "$1");
}

/** What the person recording is asked to say, shown after "Söyleyin:". */
export function wordPrompt(word: Pick<Word, "tr" | "sound">, phrase: boolean): string {
  if (word.sound) return `${capitalizeTr(word.tr)}… ${word.sound}!`;
  return turkishPunctuation(phrase ? word.tr : `${capitalizeTr(word.tr)}.`);
}
export function framePrompt(
  frame: Pick<Frame, "tr">,
  item: Pick<FrameItem, "root" | "ending" | "base">,
): string {
  return turkishPunctuation(`${capitalizeTr(item.base)}. ${frameSentence(frame, item)}`);
}

export type CardArtData = Pick<Word, "emoji" | "image" | "blob" | "balls" | "imageUrl" | "photo">;

/** One card to record, in the order of the app. */
export type RecordCard = {
  id: string;
  categoryId: string;
  art: CardArtData;
  /** Turkish text, shown very large. */
  title: string;
  /** Exactly what to say. */
  prompt: string;
  fr: string;
  /** When the card was added from the parent screen; cards of the data file have none. */
  addedAt?: string;
  /** A family card recorded by the person it shows. */
  own?: boolean;
};

export function categoryCards(category: Category): RecordCard[] {
  const words = category.words.map((word) => ({
    id: word.id,
    categoryId: category.id,
    art: word,
    title: word.sound ? `${word.tr}, ${word.sound}` : word.tr,
    prompt: wordPrompt(word, category.phrases ?? false),
    fr: word.fr,
    ...(word.addedAt ? { addedAt: word.addedAt } : {}),
  }));
  const framed = (category.frames ?? []).flatMap((frame) =>
    frame.items.map((item) => ({
      id: item.id,
      categoryId: category.id,
      art: item,
      title: frameSentence(frame, item),
      prompt: framePrompt(frame, item),
      fr: item.fr,
    })),
  );
  return [...words, ...framed];
}

export function allCards(categories: readonly Category[] = CATEGORIES): RecordCard[] {
  return categories.flatMap(categoryCards);
}

/** Letters as typed on any keyboard: "cilek" finds "çilek", "isik" finds "ışık". */
function plain(text: string): string {
  return text
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

/** The cards whose Turkish text or French meaning holds what was typed; all when nothing is. */
export function matchCards<T extends { title: string; fr: string }>(
  cards: readonly T[],
  query: string,
): T[] {
  const wanted = plain(query);
  if (!wanted) return [...cards];
  const starts: T[] = [];
  const holds: T[] = [];
  for (const card of cards) {
    const title = plain(card.title);
    if (title.startsWith(wanted)) starts.push(card);
    else if (title.includes(wanted) || plain(card.fr).includes(wanted)) holds.push(card);
  }
  return [...starts, ...holds];
}
