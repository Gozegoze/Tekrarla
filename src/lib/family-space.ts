// Pure rules for "families": each one is a separate space with its own child, code, voices,
// family cards, added words and activity. The first family (the one that existed before
// families did) has an empty slug and keeps every address, key and file name it always had.

/** The language a family's child learns. The other one is the helper language. */
export type LearnLang = "tr" | "fr";

export type FamilySpace = {
  /** "" for the first family; ten random characters for the others. */
  slug: string;
  learnLang: LearnLang;
};

export const DEFAULT_FAMILY_ID = "default";
export const DEFAULT_SPACE: FamilySpace = { slug: "", learnLang: "tr" };
export const SLUG_PATTERN = /^[a-z0-9]{10}$/;

/** A family made from another one learns the other language. */
export function otherLang(lang: LearnLang): LearnLang {
  return lang === "tr" ? "fr" : "tr";
}
/** The parent interface starts in the language the family already speaks. */
export function defaultUiLang(learnLang: LearnLang): LearnLang {
  return otherLang(learnLang);
}

export const APP_NAME: Record<LearnLang, string> = { tr: "Tekrarla !", fr: "Répète\u00A0!" };

/** Limits that keep self-service families from growing without bound. */
export const FAMILIES_PER_SOURCE_PER_DAY = 3;
export const FAMILIES_PER_DAY = 10;
export const FAMILIES_IN_ALL = 50;
export const ADDED_WORDS_PER_FAMILY = 200;

/** Name of a value kept on the device. The first family keeps the names it always had. */
export function storageKey(slug: string, name: string): string {
  return slug ? `tekrarla:f:${slug}:${name}` : `tekrarla:${name}`;
}
/** Name of the device's queue of takes waiting to be sent: one per family, never shared. */
export function queueName(slug: string): string {
  return slug ? `tekrarla-recorder:f:${slug}` : "tekrarla-recorder";
}

/**
 * What a device sends to prove it belongs to a family: the secret code or the family token,
 * with the family's slug in front for every family but the first.
 */
export function familyCredential(slug: string, secret: string): string {
  return slug && secret ? `f:${slug}:${secret}` : secret;
}
export function parseCredential(value: string): { slug: string; secret: string } {
  const found = /^f:([a-z0-9]{10}):([\s\S]+)$/.exec(value);
  return found ? { slug: found[1] ?? "", secret: found[2] ?? "" } : { slug: "", secret: value };
}

/** Where a file lives in storage: the first family's files have no folder, as always. */
export function storagePath(familyId: string, file: string): string {
  return familyId === DEFAULT_FAMILY_ID ? file : `f/${familyId}/${file}`;
}
/** Start of the addresses that serve a family's sounds and pictures. */
export function fileBase(slug: string): string {
  return slug ? `/api/public/f/${slug}` : "/api/public";
}
/** Address of a page of the app for this family. */
export function appPath(slug: string, path: "" | "/voix" | "/enregistrer"): string {
  return slug ? `/f/${slug}${path}` : path || "/";
}

/** A code is compared without caring about capitals or spaces around it (new families). */
export function tidyCode(code: string): string {
  return code.trim().toLowerCase().replace(/\s+/g, "-");
}
export const MIN_CODE_LENGTH = 8;

const CODE_WORDS = {
  tr: ["elma", "kedi", "top", "bulut", "deniz", "cicek", "gunes", "yildiz", "balon", "kitap", "muz", "kus", "agac", "ay", "cilek", "balik", "tavsan", "kopek", "araba", "ekmek", "sapka", "bahce", "park", "seker"],
  fr: ["pomme", "chat", "balle", "nuage", "soleil", "fleur", "lune", "etoile", "ballon", "livre", "banane", "oiseau", "arbre", "fraise", "poisson", "lapin", "chien", "voiture", "pain", "chapeau", "jardin", "parc", "sucre", "bateau"],
} as const;

/** A code that is easy to say and to type: three simple words and a number. */
export function proposeCode(lang: LearnLang, random: () => number = Math.random): string {
  const words: readonly string[] = CODE_WORDS[lang];
  const left = [...words];
  const picked: string[] = [];
  for (let i = 0; i < 3; i++) {
    const [word] = left.splice(Math.floor(random() * left.length), 1);
    if (word) picked.push(word);
  }
  return `${picked.join("-")}-${10 + Math.floor(random() * 90)}`;
}
