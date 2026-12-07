import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/data/words";
import { FR_FRAMES } from "@/data/frames.fr";
import { FR_WORDS } from "@/data/words.fr";
import { allCards, frameParts, frameSentence, leadAndNoun, wordParts, wordPrompt } from "@/lib/cards";
import { contentFor } from "@/lib/content";
import { defaultIntro } from "@/lib/family";
import {
  familyCredential,
  otherLang,
  parseCredential,
  proposeCode,
  queueName,
  storageKey,
  storagePath,
} from "@/lib/family-space";
import { familyMessage } from "@/lib/family-message";
import { recordingLink, recordingUrl } from "@/lib/recordings";

describe("the first family keeps everything it had", () => {
  it("keeps its device keys, queue, file names and addresses", () => {
    expect(storageKey("", "recording-code")).toBe("tekrarla:recording-code");
    expect(storageKey("", "family-token")).toBe("tekrarla:family-token");
    expect(storageKey("", "settings")).toBe("tekrarla:settings");
    expect(queueName("")).toBe("tekrarla-recorder");
    expect(storagePath("default", "aile-anne-x.wav")).toBe("aile-anne-x.wav");
    expect(recordingUrl("aile-anne-x.wav")).toBe("/api/public/audio/aile-anne-x.wav");
    expect(recordingLink("https://x.app", "abc")).toBe("https://x.app/enregistrer?code=abc");
    expect(familyCredential("", "abc")).toBe("abc");
  });
  it("shows the same cards as the data file", () => {
    expect(contentFor("tr")).toBe(CATEGORIES);
  });
});

describe("another family is kept apart", () => {
  const slug = "abcde12345";
  it("has its own keys, queue, folder and addresses", () => {
    expect(storageKey(slug, "recording-code")).toBe("tekrarla:f:abcde12345:recording-code");
    expect(queueName(slug)).not.toBe(queueName(""));
    expect(storagePath("fam1", "aile-anne-x.wav")).toBe("f/fam1/aile-anne-x.wav");
    expect(recordingUrl("a.wav", slug)).toBe("/api/public/f/abcde12345/audio/a.wav");
    expect(recordingLink("https://x.app", "kedi-top-42", slug)).toBe(
      "https://x.app/f/abcde12345/enregistrer?code=kedi-top-42",
    );
  });
  it("marks its code with its slug, and reads it back", () => {
    expect(parseCredential(familyCredential(slug, "kedi-top-42"))).toEqual({
      slug,
      secret: "kedi-top-42",
    });
    expect(parseCredential("plain code")).toEqual({ slug: "", secret: "plain code" });
  });
  it("learns the other language than the family it was made from", () => {
    expect(otherLang("tr")).toBe("fr");
    expect(otherLang("fr")).toBe("tr");
  });
  it("proposes a code of three words and a number", () => {
    expect(proposeCode("tr", () => 0)).toMatch(/^[a-z]+-[a-z]+-[a-z]+-\d\d$/);
  });
});

describe("French content", () => {
  const french = contentFor("fr");
  it("has a French form for every word card, and nothing else", () => {
    const ids = CATEGORIES.flatMap((c) => c.words.map((w) => w.id)).sort();
    expect(Object.keys(FR_WORDS).sort()).toEqual(ids);
  });
  it("keeps ids, order and pictures, with French big and Turkish small", () => {
    const cat = french.find((c) => c.id === "hayvanlar");
    expect(cat?.tr).toBe("Les animaux");
    expect(cat?.fr).toBe("Hayvanlar");
    expect(cat?.words[0]).toMatchObject({
      id: "hayvanlar-kedi",
      tr: "le chat",
      fr: "kedi",
      sound: "miaou miaou",
      image: "kedi",
    });
    expect(french.map((c) => c.id)).toEqual(CATEGORIES.map((c) => c.id));
  });
  it("uses the owner's sentences", () => {
    const phrases = french.find((c) => c.id === "cumleler")?.words ?? [];
    expect(phrases.find((w) => w.id === "cumleler-gunaydin")?.tr).toBe("Bonjour\u00A0!");
    expect(phrases.find((w) => w.id === "cumleler-ben-yaparim")?.tr).toBe("C'est moi qui fais\u00A0!");
  });
  it("has the 57 cards of the Jeu des petits mots, each sentence holding its small word and noun", () => {
    const items = FR_FRAMES.flatMap((frame) => frame.items);
    expect(items).toHaveLength(57);
    expect(new Set(items.map((i) => i.id)).size).toBe(57);
    for (const item of items) expect(item.sentence).toContain(leadAndNoun(item));
  });
  it("says the noun with its small word, then the sentence as written", () => {
    const veux = FR_FRAMES[0];
    const eau = veux?.items.find((i) => i.root === "eau");
    if (!veux || !eau) throw new Error("missing");
    expect(frameSentence(veux, eau)).toBe("Je veux l'eau.");
    expect(frameParts(veux, eau, true, "fr")).toEqual(["L'eau.", "Je veux l'eau."]);
    const mamie = FR_FRAMES[2]?.items.find((i) => i.root === "mamie");
    expect(mamie?.base).toBe("mamie");
    const shoes = FR_FRAMES[6]?.items.find((i) => i.root === "chaussures");
    expect(shoes?.sentence).toBe("Ce sont mes chaussures !");
  });
  it("speaks and prompts in French", () => {
    expect(wordParts({ tr: "le chat", sound: "miaou miaou" }, "fr")).toEqual([
      "Le chat. Miaou miaou\u00A0!",
    ]);
    expect(wordPrompt({ tr: "fini !" }, false, "fr")).toBe("Fini\u00A0!");
    expect(wordPrompt({ tr: "le chat" }, false, "fr")).toBe("Le chat.");
    expect(allCards(french, "fr").length).toBe(109 + 57);
  });
  it("writes the default intro and the family message for the right child and language", () => {
    expect(defaultIntro("Mamie", "Léa", "fr")).toBe("Bonjour Léa, c'est Mamie\u00A0!");
    expect(defaultIntro("Ayşe abla", "Ayla", "tr")).toBe("Merhaba Ayla, ben Ayşe abla!");
    expect(familyMessage({ words: ["avion"], link: "L", child: "Elif", lang: "fr" })).toContain(
      "l'application d'Elif",
    );
  });
});

describe("no server query forgets the family", () => {
  const dir = join(process.cwd(), "src/lib");
  const files = readdirSync(dir).filter((f) => f.endsWith(".server.ts") || f.endsWith(".functions.ts"));
  const tables = ["recordings", "custom_cards", "family_cards", "recorder_events", "upload_errors"];
  it("every query on a family table names family_id", () => {
    for (const file of files) {
      const text = readFileSync(join(dir, file), "utf8");
      for (const table of tables) {
        let from = text.indexOf(`.from("${table}")`);
        while (from >= 0) {
          const statement = text.slice(from, text.indexOf(";", from));
          const scoped = statement.includes("family_id") || statement.includes(".from(table)");
          expect(scoped, `${file}: a query on ${table} without family_id`).toBe(true);
          from = text.indexOf(`.from("${table}")`, from + 1);
        }
      }
    }
  });
  it("only one file touches storage", () => {
    for (const file of files) {
      const text = readFileSync(join(dir, file), "utf8");
      if (file !== "families.server.ts") expect(text, file).not.toContain(".storage");
    }
  });
});
