// The WhatsApp messages the parent sends to the people who record. They are written in the
// language those people speak, which is the one the child learns, whatever the interface says.
import type { LearnLang } from "./family-space";
import { frenchPunctuation } from "./punctuation";

const MAX_WORDS = 5;

// Letters of the Turkish alphabet, and the accented vowels whose Turkish sound is clear.
const TURKISH_LETTERS = "abcçdefgğhıijklmnoöprsştuüvyz";
const ACCENTED: Record<string, string> = {
  â: "a", à: "a", á: "a", é: "e", è: "e", ê: "e", ë: "e", î: "i", ï: "i", í: "i",
  ô: "o", ó: "o", û: "u", ù: "u", ú: "u",
};
const VOWELS = "aeıioöuü";

/**
 * The Turkish "of" form of a first name: apostrophe, vowel harmony on the last vowel, and
 * the buffer "n" after a vowel. "Elif'in", "Umut'un", "Ece'nin", "Ayla'nın", "Zoé'nin".
 * Null when the name ends with a letter Turkish does not have (q, w, x, another script) or
 * has no vowel: the ending cannot be chosen safely, so the message is worded without it.
 */
export function ofChildTr(name: string): string | null {
  const child = name.trim();
  const letters = [...child.toLocaleLowerCase("tr")].map((c) => ACCENTED[c] ?? c);
  const final = letters[letters.length - 1];
  if (!final || !TURKISH_LETTERS.includes(final)) return null;
  // A final "y" after a consonant is said "i": "Lily", "Emily".
  const before = letters[letters.length - 2];
  if (final === "y" && before && !VOWELS.includes(before)) letters[letters.length - 1] = "i";
  const vowels = letters.filter((c) => VOWELS.includes(c));
  const last = vowels[vowels.length - 1];
  if (!last) return null;
  const ending = "aı".includes(last) ? "ın" : "ou".includes(last) ? "un" : "öü".includes(last) ? "ün" : "in";
  const endsWithVowel = VOWELS.includes(letters[letters.length - 1] ?? "");
  return `${child}'${endsWithVowel ? "n" : ""}${ending}`;
}
/** "de Léa", "d'Elif". */
function ofChildFr(name: string): string {
  const child = name.trim();
  return /^[aeiouyhàâéèêëîïôöùûü]/i.test(child) ? `d'${child}` : `de ${child}`;
}

type Common = { link: string; child: string; lang: LearnLang };

/** The French rule on the sentence, never on the link put into it afterwards. */
const french = (template: string, link: string) =>
  frenchPunctuation(template).replace("{link}", link);

/** To everyone: how many words were added, a few of them, and the recording link. */
export function familyMessage(input: Common & { words: readonly string[] }): string {
  const n = input.words.length;
  const shown = input.words.slice(0, MAX_WORDS).join(", ");
  const child = input.child.trim();
  if (input.lang === "fr") {
    const more = n > MAX_WORDS ? " et d'autres" : "";
    const count = n === 1 ? "1 nouveau mot" : `${n} nouveaux mots`;
    const app = child ? `l'application ${ofChildFr(child)}` : "notre application";
    const ask = n === 1 ? "pourriez-vous l'enregistrer ?" : "pourriez-vous en enregistrer quelques-uns ?";
    return french(
      `Bonjour ! 🌟 J'ai ajouté ${count} à ${app} : ${shown}${more}. Si vous avez un moment, ${ask} Pas besoin de tout faire, même quelques mots, c'est déjà très bien 🙏
{link}
Merci beaucoup ❤️`,
      input.link,
    );
  }
  const more = n > MAX_WORDS ? " ve diğerleri" : "";
  const of = child ? ofChildTr(child) : null;
  // A name whose Turkish ending cannot be chosen gets a sentence without one.
  const start = !child
    ? `Uygulamamıza ${n} yeni kelime ekledim`
    : of
      ? `${of} uygulamasına ${n} yeni kelime ekledim`
      : `${child} için uygulamaya ${n} yeni kelime ekledim`;
  const ask = n === 1 ? "kaydedebilir misiniz?" : "birkaç tanesini kaydedebilir misiniz?";
  return `Merhaba! 🌟 ${start}: ${shown}${more}. Vaktiniz olursa ${ask} Hepsini kaydetmek zorunda değilsiniz, birkaç kelime bile çok güzel olur 🙏
${input.link}
Çok teşekkürler ❤️`;
}

/** To one person: how many of the new words they have not recorded yet. */
export function nudgeMessage(input: Common & { name: string; count: number }): string {
  const child = input.child.trim();
  if (input.lang === "fr") {
    const one = input.count === 1;
    const count = one ? "1 nouveau mot" : `${input.count} nouveaux mots`;
    return french(
      `Bonjour ${input.name} ! Il y a ${count}${child ? ` pour ${child}` : ""}, si tu veux ${one ? "l'enregistrer" : "les enregistrer"}, le lien est ici : {link} Merci beaucoup ❤️`,
      input.link,
    );
  }
  return `Merhaba ${input.name}! ${child ? `${child} için ` : ""}${input.count} yeni kelime var, kaydetmek istersen link burada: ${input.link} Çok teşekkürler ❤️`;
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
