import { useCallback, useEffect, useState } from "react";
import { DEFAULT_CATEGORY_ID } from "@/data/words";
import type { Lang } from "@/lib/i18n";
import { defaultUiLang, storageKey, type FamilySpace } from "@/lib/family-space";
import { ALL_VOICES } from "@/lib/recordings";
import { useFamilySpace } from "./use-family-space";

export type Settings = {
  slow: boolean;
  twice: boolean;
  random: boolean;
  category: string;
  /** Selected sentence frame of the phrase game. */
  frame: string;
  /** Phrase game: say the word alone, then the sentence. */
  wordThenSentence: boolean;
  /** "Quelle voix ?": a contributor's name, or ALL_VOICES for everyone in turn. */
  voice: string;
  /** Language of the parent interface. */
  lang: Lang;
  /** "Mode enfant": the home hides every parent control. Switched on in the parent space. */
  childMode: boolean;
  /** The child's first name for the greeting, kept on this device only. */
  childName: string;
};

const DEFAULTS: Settings = {
  slow: true,
  twice: false,
  random: false,
  category: DEFAULT_CATEGORY_ID,
  frame: "",
  wordThenSentence: true,
  voice: ALL_VOICES,
  lang: "fr",
  childMode: false,
  childName: "",
};

/** The parent interface starts in the language the family already speaks. */
function defaultsFor(space: FamilySpace): Settings {
  return { ...DEFAULTS, lang: defaultUiLang(space.learnLang) };
}

function read(space: FamilySpace): Settings {
  const DEFAULTS = defaultsFor(space);
  try {
    const raw = window.localStorage.getItem(storageKey(space.slug, "settings"));
    if (!raw) return DEFAULTS;
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return DEFAULTS;
    const stored = data as Record<string, unknown>;
    const bool = (key: keyof Settings) =>
      typeof stored[key] === "boolean" ? (stored[key] as boolean) : (DEFAULTS[key] as boolean);
    const category = stored["category"];
    const frame = stored["frame"];
    const voice = stored["voice"];
    const childName = stored["childName"];
    return {
      slow: bool("slow"),
      twice: bool("twice"),
      random: bool("random"),
      // The family category only exists once its cards are loaded: the page checks the id itself.
      category: typeof category === "string" && category ? category : DEFAULTS.category,
      frame: typeof frame === "string" ? frame : DEFAULTS.frame,
      wordThenSentence: bool("wordThenSentence"),
      voice: typeof voice === "string" ? voice : DEFAULTS.voice,
      lang: stored["lang"] === "tr" ? "tr" : stored["lang"] === "fr" ? "fr" : DEFAULTS.lang,
      childMode: bool("childMode"),
      childName: typeof childName === "string" ? childName.slice(0, 30) : DEFAULTS.childName,
    };
  } catch {
    return DEFAULTS;
  }
}

/** Parent toggles and last category, remembered on this device. */
export function useSettings() {
  const space = useFamilySpace();
  const [settings, setSettings] = useState<Settings>(() => defaultsFor(space));
  // The family whose settings were read: nothing is written before that, nor under another family.
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const loaded = loadedFor === space.slug;

  // Storage is read after the first render so the server and the browser draw the same page.
  useEffect(() => {
    setSettings(read(space));
    setLoadedFor(space.slug);
  }, [space]);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(storageKey(space.slug, "settings"), JSON.stringify(settings));
    } catch {
      // Private browsing: the choices simply last for this visit.
    }
  }, [settings, loaded, space]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  return { settings, update, loaded };
}
