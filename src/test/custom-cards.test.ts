import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/data/words";
import { allCards } from "@/lib/cards";
import { deviceWords, groupActivity, type RecorderEvent } from "@/lib/activity";
import {
  addedSince,
  categoriesForAdding,
  newCardId,
  newCardIds,
  parseBulk,
  withCustomCards,
  type CustomCard,
} from "@/lib/custom-cards";
import { familyMessage, nudgeMessage, whatsappUrl } from "@/lib/family-message";

const card = (over: Partial<CustomCard>): CustomCard => ({
  id: "aile-x-11111111",
  category_id: "aile",
  kind: "word",
  tr: "hala",
  fr: "tante",
  sound: "",
  emoji: "👩",
  image_path: null,
  created_at: "2026-12-01T10:00:00.000Z",
  hidden: false,
  ...over,
});

describe("words added from the parent screen", () => {
  it("are appended at the end of their category and keep every existing card and id", () => {
    const before = allCards().map((c) => c.id);
    const merged = withCustomCards(CATEGORIES, [
      card({ id: "aile-x-2", tr: "amca", created_at: "2026-12-02T10:00:00.000Z" }),
      card({ id: "aile-x-1" }),
    ]);
    const aile = merged.find((c) => c.id === "aile");
    const staticAile = CATEGORIES.find((c) => c.id === "aile");
    expect(aile?.words.slice(0, staticAile?.words.length)).toEqual(staticAile?.words);
    expect(aile?.words.slice(-2).map((w) => w.id)).toEqual(["aile-x-1", "aile-x-2"]);
    const after = allCards(merged).map((c) => c.id);
    expect(after.filter((id) => !id.includes("-x-"))).toEqual(before);
    expect(after).toHaveLength(before.length + 2);
  });

  it("leaves hidden words out of the app and of the totals", () => {
    const merged = withCustomCards(CATEGORIES, [card({ hidden: true })]);
    expect(allCards(merged)).toHaveLength(allCards().length);
  });

  it("shows the generated picture, or the emoji when there is none", () => {
    const merged = withCustomCards(CATEGORIES, [
      card({ id: "aile-x-1", image_path: "aile-x-1-abc.webp" }),
      card({ id: "aile-x-2", emoji: "" }),
    ]);
    const words = merged.find((c) => c.id === "aile")?.words.slice(-2);
    expect(words?.[0]?.imageUrl).toBe("/api/public/image/aile-x-1-abc.webp");
    expect(words?.[1]?.imageUrl).toBeUndefined();
    expect(words?.[1]?.emoji).toBe(CATEGORIES.find((c) => c.id === "aile")?.emoji);
  });

  it("cannot be added to the phrase game, whose endings are written by hand", () => {
    expect(categoriesForAdding(CATEGORIES).some((c) => c.frames)).toBe(false);
  });

  it("get an id like aile-x-<short uuid>", () => {
    expect(newCardId("aile", "1a2b3c4d-5e6f-7890")).toBe("aile-x-1a2b3c4d");
  });

  it("reads several words at once, one per line", () => {
    const parsed = parseBulk("uçak | avion\n\nkuzu | agneau | mee mee\nsadece", "");
    expect(parsed.cards).toEqual([
      { tr: "uçak", fr: "avion", sound: "", emoji: "" },
      { tr: "kuzu", fr: "agneau", sound: "mee mee", emoji: "" },
    ]);
    expect(parsed.skipped).toBe(1);
  });
});

describe("new words for a returning contributor", () => {
  const cards = [
    { id: "aile-anne" },
    { id: "old", addedAt: "2026-11-01T00:00:00Z" },
    { id: "new-1", addedAt: "2026-12-05T00:00:00Z" },
    { id: "new-2", addedAt: "2026-12-06T00:00:00Z" },
  ];
  it("are the unrecorded cards added after their last recording", () => {
    const done = (id: string) => id === "new-2";
    expect(newCardIds(cards, "2026-12-01T00:00:00Z", done)).toEqual(["new-1"]);
  });
  it("do not exist for someone who never recorded", () => {
    expect(newCardIds(cards, null, () => false)).toEqual([]);
  });
});

describe("family messages", () => {
  const link = "https://x.test/enregistrer?code=abc";
  it("lists the new words and the link", () => {
    expect(familyMessage({ words: ["uçak", "kuzu"], link, child: "Ayla", lang: "tr" })).toBe(
      `Merhaba! 🌟 Ayla'nın uygulamasına 2 yeni kelime ekledim: uçak, kuzu. Vaktiniz olursa birkaç tanesini kaydedebilir misiniz? Hepsini kaydetmek zorunda değilsiniz, birkaç kelime bile çok güzel olur 🙏\n${link}\nÇok teşekkürler ❤️`,
    );
  });
  it("names at most 5 words, then 've diğerleri'", () => {
    const text = familyMessage({ words: ["a", "b", "c", "d", "e", "f", "g"], link, child: "Ayla", lang: "tr" });
    expect(text).toContain("7 yeni kelime ekledim: a, b, c, d, e ve diğerleri.");
  });
  it("prepares a personal reminder", () => {
    expect(nudgeMessage({ name: "Ayşe", count: 3, link, child: "Ayla", lang: "tr" })).toBe(
      `Merhaba Ayşe! Ayla için 3 yeni kelime var, kaydetmek istersen link burada: ${link} Çok teşekkürler ❤️`,
    );
  });
  it("opens WhatsApp with the message", () => {
    expect(whatsappUrl("Merhaba ❤️ a&b")).toBe(
      `https://wa.me/?text=${encodeURIComponent("Merhaba ❤️ a&b")}`,
    );
  });
  it("counts only visible words added after the date", () => {
    const list = [
      card({ id: "a", created_at: "2026-12-01T00:00:00Z" }),
      card({ id: "b", created_at: "2026-12-05T00:00:00Z" }),
      card({ id: "c", created_at: "2026-12-06T00:00:00Z", hidden: true }),
    ];
    expect(addedSince(list, "2026-12-02T00:00:00Z").map((c) => c.id)).toEqual(["b"]);
    expect(addedSince(list, "").map((c) => c.id)).toEqual(["a", "b"]);
  });
});

describe("activity", () => {
  it("names a phone and its browser in plain words", () => {
    expect(
      deviceWords(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
      ),
    ).toEqual({ device: "iPhone", browser: "Safari" });
    expect(
      deviceWords(
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 WhatsApp/2.24",
      ),
    ).toEqual({ device: "Android", browser: "WhatsApp" });
    expect(
      deviceWords(
        "Mozilla/5.0 (Linux; Android 14; SM-A546B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36",
      ),
    ).toEqual({ device: "Samsung", browser: "Samsung Internet" });
  });

  it("counts sounds sent and failures per phone and per day", () => {
    const event = (over: Partial<RecorderEvent>): RecorderEvent => ({
      created_at: "2026-12-06T10:00:00Z",
      recorder_name: null,
      event: "open",
      card_id: "",
      user_agent: "phone-a",
      country: "TR",
      error: "",
      by_parent: false,
      ...over,
    });
    const visits = groupActivity([
      event({}),
      event({ event: "name", recorder_name: "Ayşe", created_at: "2026-12-06T10:01:00Z" }),
      event({ event: "upload_ok", recorder_name: "Ayşe", created_at: "2026-12-06T10:02:00Z" }),
      event({ event: "upload_ok", recorder_name: "Ayşe", created_at: "2026-12-06T10:03:00Z" }),
      event({
        event: "upload_fail",
        recorder_name: "Ayşe",
        created_at: "2026-12-06T10:04:00Z",
        error: "server: storage",
      }),
      event({ user_agent: "phone-b", created_at: "2026-12-06T11:00:00Z" }),
    ]);
    expect(visits).toHaveLength(2);
    expect(visits[1]).toMatchObject({
      names: ["Ayşe"],
      sent: 2,
      failed: 1,
      lastError: "server: storage",
      country: "TR",
    });
    expect(visits[0]).toMatchObject({ names: [], sent: 0, failed: 0 });
  });
});

describe("a message about a single new word", () => {
  const link = "https://example.test/enregistrer?code=abc";
  const NB = "\u00a0";

  it("asks to record it, not a few of them", () => {
    const tr = familyMessage({ words: ["uçak"], link, child: "Ayla", lang: "tr" });
    expect(tr).toContain("1 yeni kelime ekledim: uçak. Vaktiniz olursa kaydedebilir misiniz? Hepsini");
    expect(tr).not.toContain("birkaç tanesini");
    const fr = familyMessage({ words: ["l'avion"], link, child: "Elif", lang: "fr" });
    expect(fr).toContain(`pourriez-vous l'enregistrer${NB}? Pas besoin`);
    expect(fr).not.toContain("quelques-uns");
    expect(familyMessage({ words: ["a", "b"], link, child: "Elif", lang: "fr" })).toContain(
      "pourriez-vous en enregistrer quelques-uns",
    );
  });

  it("says l'enregistrer to one person in French", () => {
    expect(nudgeMessage({ name: "Léa", count: 1, link, child: "Elif", lang: "fr" })).toBe(
      `Bonjour Léa${NB}! Il y a 1 nouveau mot pour Elif, si tu veux l'enregistrer, le lien est ici${NB}: ${link} Merci beaucoup ❤️`,
    );
    expect(nudgeMessage({ name: "Léa", count: 2, link, child: "Elif", lang: "fr" })).toContain(
      "si tu veux les enregistrer",
    );
  });
});
