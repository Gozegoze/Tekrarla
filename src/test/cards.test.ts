import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/data/words";
import {
  allCards,
  frameParts,
  framePrompt,
  frameSentence,
  wordParts,
  wordPrompt,
} from "@/lib/cards";

const frame = (id: string) => {
  const found = CATEGORIES.flatMap((c) => c.frames ?? []).find((f) => f.id === id);
  if (!found) throw new Error(id);
  return found;
};
const item = (frameId: string, base: string) => {
  const found = frame(frameId).items.find((i) => i.base === base);
  if (!found) throw new Error(base);
  return found;
};

describe("cards", () => {
  it("gives every card a stable, unique id", () => {
    const ids = allCards().map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain("hayvanlar-kedi");
    expect(ids).toContain("cumle-acc-elma");
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
  });

  it("keeps the phrase game last, with 7 frames", () => {
    const last = CATEGORIES.at(-1);
    expect(last?.tr).toBe("Cümle oyunu");
    expect(last?.frames?.length).toBe(7);
  });

  it("includes the new family cards immediately after dede in the shared recording list", () => {
    const family = allCards().filter((card) => card.categoryId === "aile");
    const dede = family.findIndex((card) => card.id === "aile-dede");
    expect(family.slice(dede + 1, dede + 5).map((card) => [card.id, card.title, card.prompt])).toEqual([
      ["aile-anneanne", "anneanne", "Anneanne."],
      ["aile-teyze", "teyze", "Teyze."],
      ["aile-dayi", "dayı", "Dayı."],
      ["aile-kuzen", "kuzen", "Kuzen."],
    ]);
    expect(family[dede + 5]?.id).toBe("aile-abla");
    expect(family).toHaveLength(13);
  });

  it("builds the sentence from the frame, root and ending", () => {
    expect(frameSentence(frame("acc"), item("acc", "kitap"))).toBe("Bu kitabı istiyorum.");
    expect(frameSentence(frame("bak"), item("bak", "köpek"))).toBe("Köpeğe bak !");
    expect(frameSentence(frame("kedi"), item("kedi", "yatak"))).toBe("Kedi yatakta.");
  });

  it("capitalises the first letter the Turkish way", () => {
    expect(frameSentence({ tr: "___ bak !" }, { root: "inek", ending: "e" })).toBe("İneke bak !");
    expect(frameSentence(frame("geldik"), item("geldik", "ev"))).toBe("Evden geldik.");
  });

  it("says the word, then the sentence, or the sentence only", () => {
    const kitap = item("acc", "kitap");
    expect(frameParts(frame("acc"), kitap, true)).toEqual(["Kitap.", "Bu kitabı istiyorum."]);
    expect(frameParts(frame("acc"), kitap, false)).toEqual(["Bu kitabı istiyorum."]);
  });

  it("says the word then the animal sound", () => {
    expect(wordParts({ tr: "kedi", sound: "miyav miyav" })).toEqual(["Kedi. Miyav miyav !"]);
    expect(wordParts({ tr: "inek", sound: "möö" })).toEqual(["İnek. Möö !"]);
    expect(wordParts({ tr: "su" })).toEqual(["su"]);
  });

  it("tells the person recording exactly what to say", () => {
    expect(wordPrompt({ tr: "kedi", sound: "miyav miyav" }, false)).toBe("Kedi… miyav miyav!");
    expect(framePrompt(frame("bak"), item("bak", "köpek"))).toBe("Köpek. Köpeğe bak!");
    expect(wordPrompt({ tr: "Top nerede ?" }, true)).toBe("Top nerede?");
    expect(framePrompt(frame("acc"), item("acc", "kitap"))).toBe("Kitap. Bu kitabı istiyorum.");
  });
});
