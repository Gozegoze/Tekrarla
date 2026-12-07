// Punctuation rules of the two languages. French puts a space before "!", "?", ":" and ";",
// and that space must never break the line; Turkish puts none before "!" and "?".

/** A space that never breaks the line (U+00A0). */
export const NBSP = "\u00A0";

/**
 * French: one non-breaking space before "!", "?", ":" and ";", added when it is missing.
 * Only a sign that ends a word is touched (followed by a space, a closing quote or the end),
 * so "https://…", "?code=" and "12:30" stay as they are.
 */
export function frenchPunctuation(text: string): string {
  return text.replace(/(\S)[ \u00A0\u202F]*([!?:;]+)(?=$|\s|»|"|”)/g, `$1${NBSP}$2`);
}

/** Turkish: no space before "!" or "?". */
export function turkishPunctuation(text: string): string {
  return text.replace(/[\s\u00A0]+([!?])/g, "$1");
}

/** The punctuation of a text written in the given language. */
export function punctuate(text: string, lang: "tr" | "fr"): string {
  return lang === "fr" ? frenchPunctuation(text) : turkishPunctuation(text);
}

/**
 * A set of French interface texts with the French rule applied to every sentence, including
 * the ones built by a function. Keeps the shape, so a missing key is still a type error.
 */
export function frenchTexts<T extends Record<string, unknown>>(texts: T): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(texts)) {
    if (typeof value === "string") out[key] = frenchPunctuation(value);
    else if (typeof value === "function") {
      out[key] = (...args: unknown[]) => {
        const made: unknown = (value as (...a: unknown[]) => unknown)(...args);
        return typeof made === "string" ? frenchPunctuation(made) : made;
      };
    } else if (Array.isArray(value)) {
      out[key] = value.map((v: unknown) => (typeof v === "string" ? frenchPunctuation(v) : v));
    } else out[key] = value;
  }
  return out as T;
}
