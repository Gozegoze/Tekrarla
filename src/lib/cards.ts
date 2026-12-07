// Pure rules that turn the data file into cards: what is shown, spoken and recorded.
import { CATEGORIES, type Category, type Frame, type FrameItem, type Word } from "@/data/words";
import type { LearnLang } from "./family-space";
import { NBSP, punctuate, turkishPunctuation } from "./punctuation";

export { turkishPunctuation };

/** Pause between the word alone and the full sentence in the phrase game, in milliseconds. */
export const PART_PAUSE_MS = 450;

export function capitalizeTr(text: string): string {
  const first = text.charAt(0);
  return first.toLocaleUpperCase("tr") + text.slice(first.length);
}
/** First letter in capitals, the way the learned language writes it ("i" is "İ" in Turkish only). */
export function capitalize(text: string, lang: LearnLang = "tr"): string {
  if (lang === "tr") return capitalizeTr(text);
  const first = text.charAt(0);
  return first.toLocaleUpperCase("fr") + text.slice(first.length);
}

/** The small word(s) and the noun as they are written together: "l'" + "eau", "la" + " pomme". */
export function leadAndNoun(item: Pick<FrameItem, "lead" | "root">): string {
  const lead = item.lead ?? "";
  return lead ? `${lead}${lead.endsWith("'") ? "" : " "}${item.root}` : item.root;
}

/**
 * The sentence of a phrase game card. Turkish: the frame with ___ replaced by root + ending,
 * first letter capitalised the Turkish way. French: the sentence as the owner wrote it.
 */
export function frameSentence(
  frame: Pick<Frame, "tr">,
  item: Pick<FrameItem, "root" | "ending" | "sentence">,
) {
  return item.sentence ?? capitalizeTr(frame.tr.replace("___", item.root + item.ending));
}

/** What the phone says for a phrase game card: the word, a pause, the sentence; or the sentence only. */
export function frameParts(
  frame: Pick<Frame, "tr">,
  item: Pick<FrameItem, "root" | "ending" | "base" | "sentence">,
  wordThenSentence: boolean,
  lang: LearnLang = "tr",
): string[] {
  const sentence = frameSentence(frame, item);
  return wordThenSentence ? [`${capitalize(item.base, lang)}.`, sentence] : [sentence];
}

/** "kedi" + "miyav miyav" becomes "Kedi. Miyav miyav !"; words without a sound are spoken as is. */
export function wordParts(word: Pick<Word, "tr" | "sound">, lang: LearnLang = "tr"): string[] {
  if (!word.sound) return [word.tr];
  const said = `${capitalize(word.tr, lang)}. ${capitalize(word.sound, lang)} !`;
  // The Turkish line keeps the form it always had; French gets its non-breaking space.
  return [lang === "fr" ? punctuate(said, "fr") : said];
}


/** What the person recording is asked to say. */
export function wordPrompt(
  word: Pick<Word, "tr" | "sound">,
  phrase: boolean,
  lang: LearnLang = "tr",
): string {
  if (word.sound) {
    return `${capitalize(word.tr, lang)}… ${word.sound}${lang === "tr" ? "!" : `${NBSP}!`}`;
  }
  if (lang === "tr") return turkishPunctuation(phrase ? word.tr : `${capitalizeTr(word.tr)}.`);
  // A French word that already ends a sentence ("fini !", "bravo !") gets no full stop.
  const ended = /[.!?…]$/.test(word.tr);
  return punctuate(phrase || ended ? capitalize(word.tr, lang) : `${capitalize(word.tr, lang)}.`, "fr");
}
export function framePrompt(
  frame: Pick<Frame, "tr">,
  item: Pick<FrameItem, "root" | "ending" | "base" | "sentence">,
  lang: LearnLang = "tr",
): string {
  return punctuate(`${capitalize(item.base, lang)}. ${frameSentence(frame, item)}`, lang);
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

export function categoryCards(category: Category, lang: LearnLang = "tr"): RecordCard[] {
  const words = category.words.map((word) => ({
    id: word.id,
    categoryId: category.id,
    art: word,
    title: word.sound ? `${word.tr}, ${word.sound}` : word.tr,
    prompt: wordPrompt(word, category.phrases ?? false, lang),
    fr: word.fr,
    ...(word.addedAt ? { addedAt: word.addedAt } : {}),
  }));
  const framed = (category.frames ?? []).flatMap((frame) =>
    frame.items.map((item) => ({
      id: item.id,
      categoryId: category.id,
      art: item,
      title: frameSentence(frame, item),
      prompt: framePrompt(frame, item, lang),
      fr: item.fr,
    })),
  );
  return [...words, ...framed];
}

export function allCards(
  categories: readonly Category[] = CATEGORIES,
  lang: LearnLang = "tr",
): RecordCard[] {
  return categories.flatMap((category) => categoryCards(category, lang));
}

/** Letters as typed on any keyboard: "cilek" finds "çilek", "isik" finds "ışık". */
function plain(text: string): string {
  return text
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .replaceAll(NBSP, " ")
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
