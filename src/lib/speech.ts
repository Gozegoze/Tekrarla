// Pure rules for how a card is spoken. Kept free of browser APIs so they can be tested.

export const SPEECH_LANG = "tr-TR";
export const SPEECH_PITCH = 1.1;
/** Pause between the two repetitions of "Dire 2 fois", in milliseconds. */
export const REPEAT_PAUSE_MS = 800;

export function speechRate(slow: boolean): number {
  return slow ? 0.7 : 0.95;
}

type VoiceLike = { lang: string; localService?: boolean };

/** First voice whose language starts with "tr", preferring one installed on the device. */
export function pickTurkishVoice<T extends VoiceLike>(voices: readonly T[]): T | null {
  const turkish = voices.filter((v) => v.lang.toLowerCase().startsWith("tr"));
  return turkish.find((v) => v.localService) ?? turkish[0] ?? null;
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
