import { describe, expect, it } from "vitest";
import { FR_FRAMES } from "@/data/frames.fr";
import { FR_CATEGORY_TITLES, FR_WORDS } from "@/data/words.fr";
import { allCards, framePrompt, wordPrompt } from "@/lib/cards";
import { contentFor, frameExplanation, greeting, greetingName, parentTips } from "@/lib/content";
import { defaultIntro } from "@/lib/family";
import { familyMessage, nudgeMessage, ofChildTr } from "@/lib/family-message";
import { APP_NAME } from "@/lib/family-space";
import { TEXT, textFor } from "@/lib/i18n";
import { NBSP, frenchPunctuation, turkishPunctuation } from "@/lib/punctuation";
import { RECORDER_TEXT } from "@/lib/recorder-text";

// A sign that ends a word (the rule leaves "https://", "?code=" and "12:30" alone).
const SIGN = /(.)([!?:;]+)(?=$|\s|»|"|”)/g;
/** Every "!", "?", ":" or ";" of the text that is not right after a non-breaking space. */
function unspaced(text: string): string[] {
  return [...text.matchAll(SIGN)].filter((m) => m[1] !== NBSP).map((m) => m[0]);
}
/** Every string of a set of texts, the functions called with sample values. */
function strings(texts: Record<string, unknown>): string[] {
  const out: string[] = [];
  for (const value of Object.values(texts)) {
    if (typeof value === "string") out.push(value);
    else if (typeof value === "function") {
      for (const args of [
        ["Elif", 1, 3],
        [5, 9, 2],
        ["Répète", { child: "c", parent: "p", record: "r" }, "code-12"],
      ]) {
        try {
          const made: unknown = (value as (...a: unknown[]) => unknown)(...args);
          if (typeof made === "string") out.push(made);
        } catch {
          // Sample values of the wrong kind for this sentence.
        }
      }
    }
  }
  return out;
}

describe("French punctuation", () => {
  it("puts a non-breaking space before ! ? : ;", () => {
    expect(frenchPunctuation("Bonjour Elif !")).toBe(`Bonjour Elif${NBSP}!`);
    expect(frenchPunctuation("Bonjour Elif!")).toBe(`Bonjour Elif${NBSP}!`);
    expect(frenchPunctuation("On apprend quoi aujourd'hui ?")).toBe(
      `On apprend quoi aujourd'hui${NBSP}?`,
    );
    expect(frenchPunctuation("Bonjour Elif, c'est Ayşe !")).toBe(`Bonjour Elif, c'est Ayşe${NBSP}!`);
    expect(frenchPunctuation("au = à + le ; à la : ici")).toBe(`au = à + le${NBSP}; à la${NBSP}: ici`);
  });
  it("leaves links, codes and times alone", () => {
    const link = "https://x.test/f/abc/enregistrer?code=f:abc:pomme-12";
    expect(frenchPunctuation(link)).toBe(link);
    expect(frenchPunctuation("à 12:30")).toBe("à 12:30");
  });
  it("applies to the owner's French words, sentences and game", () => {
    const french = contentFor("fr");
    const shown = [
      ...french.map((c) => c.tr),
      ...french.flatMap((c) => c.words.flatMap((w) => [w.tr, w.sound ?? ""])),
      ...french.flatMap((c) =>
        (c.frames ?? []).flatMap((f) => [f.tr, f.rule, ...f.items.flatMap((i) => [i.sentence ?? "", i.base])]),
      ),
      ...allCards(french, "fr").map((card) => card.prompt),
    ];
    for (const text of shown) expect(unspaced(text), text).toEqual([]);
    const words = french.find((c) => c.id === "sozler")?.words ?? [];
    expect(words.find((w) => w.id === "sozler-bitti")?.tr).toBe(`fini${NBSP}!`);
    expect(wordPrompt({ tr: "le chat", sound: "miaou miaou" }, false, "fr")).toBe(
      `Le chat… miaou miaou${NBSP}!`,
    );
    const regarde = FR_FRAMES[1];
    const chat = regarde?.items[0];
    if (!regarde || !chat) throw new Error("missing");
    expect(framePrompt(regarde, chat, "fr")).toBe(`Le chat. Regarde le chat${NBSP}!`);
  });
  it("is already followed by the data as the owner typed it (a plain space, never none)", () => {
    const typed = [
      ...Object.values(FR_WORDS).flatMap((w) => [w.fr, w.sound ?? ""]),
      ...Object.values(FR_CATEGORY_TITLES),
      ...FR_FRAMES.flatMap((f) => [f.tr, f.rule, ...f.items.flatMap((i) => [i.sentence ?? "", i.base])]),
    ];
    for (const text of typed) {
      const glued = [...text.matchAll(SIGN)].filter((m) => m[1] !== " " && m[1] !== NBSP);
      expect(glued.map((m) => m[0]), text).toEqual([]);
    }
  });
  it("applies to every French interface text, the recording page and the messages", () => {
    const texts = [
      ...strings(TEXT.fr),
      ...strings(textFor("fr", "fr")),
      ...strings(RECORDER_TEXT.fr),
      ...parentTips("fr", "fr"),
      ...parentTips("tr", "fr"),
      frameExplanation("fr", "fr"),
      frameExplanation("tr", "fr"),
      greeting("fr").hello("Elif"),
      greeting("fr").hello(""),
      greeting("fr").question,
      defaultIntro("Ayşe", "Elif", "fr"),
      APP_NAME.fr,
    ];
    for (const text of texts) expect(unspaced(text), text).toEqual([]);
    expect(greeting("fr").hello("Elif")).toBe(`Bonjour Elif${NBSP}!`);
    expect(greeting("fr").question).toBe(`On apprend quoi aujourd'hui${NBSP}?`);
    expect(defaultIntro("Ayşe", "Elif", "fr")).toBe(`Bonjour Elif, c'est Ayşe${NBSP}!`);
  });
  it("never alters the link or the code inside a message", () => {
    const link = "https://x.test/f/abcdefghij/enregistrer?code=f:abcdefghij:secret!";
    const all = familyMessage({ words: ["avion"], link, child: "Elif", lang: "fr" });
    expect(all).toContain(`${link}\n`);
    expect(all).toContain(`Bonjour${NBSP}! 🌟`);
    expect(all).toContain(`l'application d'Elif${NBSP}: avion.`);
    const one = nudgeMessage({ name: "Léa", count: 2, link, child: "Elif", lang: "fr" });
    expect(one).toContain(`ici${NBSP}: ${link} Merci`);
    const note = RECORDER_TEXT.fr.noteToSelf("Tekrarla !", { child: "c", parent: "p", record: link }, "mot-de-passe!");
    expect(note).toContain(`: ${link}\n`);
    expect(note.endsWith(`Code secret${NBSP}: mot-de-passe!`)).toBe(true);
  });
});

describe("Turkish punctuation", () => {
  it("has no space before ! or ?", () => {
    expect(turkishPunctuation("Anne, gel !")).toBe("Anne, gel!");
    expect(turkishPunctuation("Bu ne ?")).toBe("Bu ne?");
  });
  it("holds for the Turkish recording page, messages, greeting and the Turkish side of the French app", () => {
    const french = contentFor("fr");
    const texts = [
      ...strings(RECORDER_TEXT.tr),
      greeting("tr").hello("Elif"),
      greeting("tr").question,
      defaultIntro("Ayşe", "Elif", "tr"),
      familyMessage({ words: ["uçak"], link: "L", child: "Elif", lang: "tr" }),
      nudgeMessage({ name: "Ayşe", count: 2, link: "L", child: "Elif", lang: "tr" }),
      ...french.flatMap((c) => c.words.map((w) => w.fr)),
      ...french.flatMap((c) => (c.frames ?? []).flatMap((f) => [f.fr, ...f.items.map((i) => i.fr)])),
      ...allCards(contentFor("tr"), "tr").map((card) => card.prompt),
    ];
    for (const text of texts) expect(text, text).not.toMatch(/[\s\u00A0][!?]/);
  });
});

describe("Turkish 'of' form of the child's name", () => {
  it("follows the apostrophe, vowel harmony and buffer n rules", () => {
    expect(ofChildTr("Elif")).toBe("Elif'in");
    expect(ofChildTr("Umut")).toBe("Umut'un");
    expect(ofChildTr("Ece")).toBe("Ece'nin");
    expect(ofChildTr("Ayla")).toBe("Ayla'nın");
    expect(ofChildTr("Zoé")).toBe("Zoé'nin");
    expect(ofChildTr("Gül")).toBe("Gül'ün");
    expect(ofChildTr("Ömer")).toBe("Ömer'in");
    expect(ofChildTr("Cansu")).toBe("Cansu'nun");
    expect(ofChildTr("Işık")).toBe("Işık'ın");
  });
  it("gives up when the name ends with a letter Turkish does not have", () => {
    expect(ofChildTr("Max")).toBeNull();
    expect(ofChildTr("Andrew")).toBeNull();
    expect(ofChildTr("Мария")).toBeNull();
  });
  it("words the message without the ending in that case", () => {
    expect(familyMessage({ words: ["uçak", "kuzu"], link: "L", child: "Max", lang: "tr" })).toContain(
      "Merhaba! 🌟 Max için uygulamaya 2 yeni kelime ekledim: uçak, kuzu.",
    );
    expect(familyMessage({ words: ["uçak"], link: "L", child: "Elif", lang: "tr" })).toContain(
      "Elif'in uygulamasına 1 yeni kelime ekledim: uçak.",
    );
  });
});

describe("name of the home greeting", () => {
  it("keeps the first family's rule: the name typed on the device, or none", () => {
    expect(greetingName("", "Ayla", "Ayla")).toBe("Ayla");
    expect(greetingName("", "", "Ayla")).toBe("");
  });
  it("uses a new family's own child name until the device has one", () => {
    expect(greetingName("abcdefghij", "", "Elif")).toBe("Elif");
    expect(greetingName("abcdefghij", "Elo", "Elif")).toBe("Elo");
    expect(greetingName("abcdefghij", "", "")).toBe("");
  });
});
