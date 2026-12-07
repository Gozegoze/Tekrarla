// What a family sees and hears depends on the language its child learns. The card ids, the
// pictures and the order are the same for everyone (src/data/words.ts); only the texts change.
import {
  CATEGORIES,
  FRAME_EXPLANATION,
  FRAME_EXPLANATION_TR,
  PARENT_TIPS,
  PARENT_TIPS_TR,
  type Category,
} from "@/data/words";
import { FR_FRAMES } from "@/data/frames.fr";
import { FR_CATEGORY_TITLES, FR_WORDS } from "@/data/words.fr";
import type { LearnLang } from "./family-space";
import type { Lang } from "./i18n";
import { frenchPunctuation, turkishPunctuation } from "./punctuation";

// The French game as the owner wrote it, with the French space before "!", "?", ":" and ";"
// made non-breaking. Nothing else is touched: no form is ever built here.
const FRENCH_FRAMES = FR_FRAMES.map((frame) => ({
  ...frame,
  tr: frenchPunctuation(frame.tr),
  fr: turkishPunctuation(frame.fr),
  rule: frenchPunctuation(frame.rule),
  items: frame.items.map((item) => ({
    ...item,
    base: frenchPunctuation(item.base),
    fr: turkishPunctuation(item.fr),
    ...(item.sentence ? { sentence: frenchPunctuation(item.sentence) } : {}),
  })),
}));

function frenchCategory(category: Category): Category {
  const title = FR_CATEGORY_TITLES[category.id] ?? category.fr;
  const base = { ...category, tr: frenchPunctuation(title), fr: category.tr, hintTr: category.tr };
  if (category.frames) return { ...base, words: [], frames: FRENCH_FRAMES };
  return {
    ...base,
    words: category.words.map((word) => {
      const { sound: _turkishSound, ...rest } = word;
      const french = FR_WORDS[word.id];
      return {
        ...rest,
        // Learned text first, helper second: see the note on the Word type.
        tr: frenchPunctuation(french?.fr ?? word.fr),
        fr: turkishPunctuation(word.tr),
        ...(french?.sound ? { sound: frenchPunctuation(french.sound) } : {}),
      };
    }),
  };
}

const FRENCH_CATEGORIES: Category[] = CATEGORIES.map(frenchCategory);

/** The categories and cards of the app for a family, before its own added words. */
export function contentFor(learnLang: LearnLang): Category[] {
  return learnLang === "fr" ? FRENCH_CATEGORIES : CATEGORIES;
}

/** The home greeting speaks to the child, in the language they learn. */
export function greeting(learnLang: LearnLang) {
  if (learnLang === "fr") {
    return {
      hello: (name: string) =>
        frenchPunctuation(name.trim() ? `Bonjour ${name.trim()} !` : "Bonjour !"),
      question: frenchPunctuation("On apprend quoi aujourd'hui ?"),
    };
  }
  return {
    hello: (name: string) => (name.trim() ? `Merhaba ${name.trim()}!` : "Merhaba!"),
    question: "Bugün ne öğrenelim?",
  };
}

/**
 * The first name the home screen greets. The name typed on the device comes first. A family
 * made later also has the name given when it was created, known only with its family token;
 * the first family keeps its rule: the device's name or none.
 */
export function greetingName(slug: string, deviceName: string, familyName: string): string {
  return deviceName.trim() || (slug ? familyName.trim() : "");
}

/** Title of the category of real family members: learned language big, helper small. */
export function familyTitles(learnLang: LearnLang): Pick<Category, "tr" | "fr" | "hintTr"> {
  return learnLang === "fr"
    ? { tr: "Ma famille", fr: "ailem", hintTr: "gerçek ailemiz" }
    : { tr: "Ailem", fr: "ma famille", hintTr: "gerçek ailemiz" };
}

// Tips for the parent of a child who learns French. Written for review: src/data/texts-review.md.
const FR_TIPS: Record<Lang, string[]> = {
  fr: [
    "Touchez la carte, attendez qu'elle répète, puis dites le mot vous-même : votre voix compte plus que celle du téléphone.",
    "Quelques cartes par jour suffisent. Revenez aux mêmes plutôt que d'en ajouter.",
    "Reprenez les mots dans la vraie vie : « Tu veux de l'eau ? » au moment de boire.",
    "Si votre enfant dit « eau » pour « Je veux de l'eau », c'est gagné. Répondez avec la phrase complète, sans corriger.",
    "Félicitez : « Bravo ! » ou « Super ! ».",
  ],
  tr: [
    "Karta dokunun, tekrar etmesini bekleyin, sonra kelimeyi kendiniz söyleyin: sizin sesiniz telefonun sesinden daha önemlidir.",
    "Günde birkaç kart yeter. Yenilerini eklemek yerine aynı kartlara dönün.",
    'Kelimeleri günlük hayatta tekrarlayın: su içme zamanı "Tu veux de l\'eau\u00A0?" deyin.',
    '"Je veux de l\'eau" yerine "eau" derse bu bir başarıdır. Düzeltmeden, tam cümleyle cevap verin.',
    'Tebrik edin: "Bravo\u00A0!" ya da "Super\u00A0!".',
  ],
};

export function parentTips(learnLang: LearnLang, lang: Lang): string[] {
  if (learnLang === "fr") return lang === "fr" ? FR_TIPS.fr.map(frenchPunctuation) : FR_TIPS.tr;
  return lang === "tr" ? PARENT_TIPS_TR : PARENT_TIPS.map(frenchPunctuation);
}

const FR_GAME_EXPLANATION: Record<Lang, string> = {
  fr: "Même phrase, mot différent : le petit mot placé devant change selon le mot (le, la, l') et selon la question (où, d'où, avec qui), et la couleur le montre. Devant une voyelle, le et la deviennent l' (l'eau, l'arbre) ; à + le devient au, de + le devient du.",
  tr: "Aynı cümle, farklı kelime: ismin önündeki küçük kelime isme (le, la, l') ve soruya (nereye, nereden, kiminle) göre değişir, renk de bunu gösterir. Ünlüyle başlayan kelimelerin önünde le ve la, l' olur (l'eau, l'arbre); à + le au olur, de + le du olur.",
};

/** Shown under the frame buttons of the phrase game. */
export function frameExplanation(learnLang: LearnLang, lang: Lang): string {
  if (learnLang === "fr") {
    return lang === "fr" ? frenchPunctuation(FR_GAME_EXPLANATION.fr) : FR_GAME_EXPLANATION.tr;
  }
  return lang === "tr" ? FRAME_EXPLANATION_TR : frenchPunctuation(FRAME_EXPLANATION);
}
