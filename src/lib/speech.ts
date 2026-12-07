// Pure rules for how a card is spoken. Kept free of browser APIs so they can be tested.

export const SPEECH_LANG = "tr-TR";
/** The language the phone's voice speaks: the one the family's child learns. */
export const SPEECH_LANGS = { tr: "tr-TR", fr: "fr-FR" } as const;
export const SPEECH_PITCH = 1.1;
/** Pause between the two repetitions of "Dire 2 fois", in milliseconds. */
export const REPEAT_PAUSE_MS = 800;

export function speechRate(slow: boolean): number {
  return slow ? 0.7 : 0.95;
}

type VoiceLike = { lang: string; localService?: boolean };

/** First voice whose language starts with the given one, preferring one installed on the device. */
export function pickVoiceFor<T extends VoiceLike>(
  voices: readonly T[],
  lang: keyof typeof SPEECH_LANGS,
): T | null {
  const fitting = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
  // For French, a voice from France comes before one from Canada or Belgium.
  const home = fitting.filter((v) => v.lang.replace("_", "-").toLowerCase() === SPEECH_LANGS[lang].toLowerCase());
  const pool = home.length > 0 ? home : fitting;
  return pool.find((v) => v.localService) ?? pool[0] ?? null;
}
export function pickTurkishVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
  return pickVoiceFor(voices, "tr");
}

/** Random index in [0, length), different from the previous one whenever possible. */
export function pickOtherIndex(
  length: number,
  previous: number | null,
  random: () => number = Math.random,
): number {
  if (length <= 1) return 0;
  if (previous === null) return Math.floor(random() * length);
  const step = 1 + Math.floor(random() * (length - 1));
  return (previous + step) % length;
}
