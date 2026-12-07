import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/data/words";
import {
  cropSquare,
  defaultIntro,
  familyCategory,
  familyVoices,
  introSentence,
  isFamilyFile,
  movedOrder,
  ownRecordCards,
  photoKind,
  withFamily,
  type FamilyCard,
} from "@/lib/family";

const card = (over: Partial<FamilyCard>): FamilyCard => ({
  id: "fam-11111111",
  display_name: "Ayşe abla",
  relation_fr: "cousine de maman",
  intro_tr: "",
  recorder_name: "Ayşe",
  photo_path: "fam-11111111-abc.webp",
  sort_order: 1,
  hidden: false,
  created_at: "2026-12-06T10:00:00.000Z",
  ...over,
});

describe("family cards", () => {
  it("ask the person to say 'Merhaba Ayla, ben <name>!' unless another sentence is written", () => {
    expect(introSentence(card({}), "Ayla", "tr")).toBe("Merhaba Ayla, ben Ayşe abla!");
    expect(defaultIntro("Nene", "Ayla", "tr")).toBe("Merhaba Ayla, ben Nene!");
    expect(introSentence(card({ intro_tr: "Selam Ayla, ben {display_name}!" }), "Ayla", "tr")).toBe(
      "Selam Ayla, ben Ayşe abla!",
    );
  });

  it("put 'Ailem' first, before Aile, with visible cards in the parent's order", () => {
    const family = familyCategory(
      [
        card({ id: "fam-2", display_name: "Nene", sort_order: 2 }),
        card({ id: "fam-3", display_name: "Dayı Mehmet", sort_order: 3, hidden: true }),
        card({ id: "fam-1", sort_order: 1 }),
      ],
      { "fam-11111111-abc.webp": "blob:photo" },
    );
    expect(family?.words.map((w) => w.tr)).toEqual(["Ayşe abla", "Nene"]);
    expect(family?.words[0]).toMatchObject({
      fr: "cousine de maman",
      photo: true,
      imageUrl: "blob:photo",
    });
    const all = withFamily(CATEGORIES, family);
    expect(all.map((c) => c.id).slice(0, 2)).toEqual(["ailem", "aile"]);
    expect(all.slice(1)).toEqual(CATEGORIES);
  });

  it("show no family category at all when there is no card to show", () => {
    expect(familyCategory([card({ hidden: true })], {})).toBeNull();
    expect(withFamily(CATEGORIES, null)).toEqual(CATEGORIES);
  });

  it("play only the voice of the person the card shows", () => {
    const rows = [
      { card_id: "fam-11111111", recorder_name: "ayşe " },
      { card_id: "fam-11111111", recorder_name: "Zeynep" },
      { card_id: "fam-other", recorder_name: "Ayşe" },
    ];
    expect(familyVoices([card({})], rows)).toEqual([rows[0]]);
    expect(familyVoices([card({ recorder_name: "" })], rows)).toEqual([]);
  });

  it("give a contributor their own card to record, matched by name, and nobody else's", () => {
    const cards = [card({}), card({ id: "fam-2", display_name: "Nene", recorder_name: "Nene" })];
    const own = ownRecordCards(cards, " AYŞE", {}, "Ayla", "tr");
    expect(own).toHaveLength(1);
    expect(own[0]).toMatchObject({
      id: "fam-11111111",
      prompt: "Merhaba Ayla, ben Ayşe abla!",
      own: true,
    });
    expect(ownRecordCards(cards, "Zeynep", {})).toEqual([]);
    expect(ownRecordCards(cards, "", {})).toEqual([]);
    expect(ownRecordCards([card({ hidden: true })], "Ayşe", {})).toEqual([]);
  });

  it("treat photos and recordings of family cards as private files", () => {
    expect(isFamilyFile("fam-11111111-abc.wav")).toBe(true);
    expect(isFamilyFile("aile-anne-abc.wav")).toBe(false);
  });

  it("cut a centred square that never leaves the photo", () => {
    expect(cropSquare(1200, 800, 1)).toEqual({ sx: 200, sy: 0, side: 800 });
    expect(cropSquare(1200, 800, 2)).toEqual({ sx: 400, sy: 200, side: 400 });
    expect(cropSquare(1200, 800, 2, 5, -1)).toEqual({ sx: 800, sy: 0, side: 400 });
  });

  it("move a card up or down without losing any", () => {
    expect(movedOrder(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
    expect(movedOrder(["a", "b", "c"], "c", 1)).toEqual(["a", "b", "c"]);
  });

  it("store only webp and jpeg photos", () => {
    expect(photoKind(new TextEncoder().encode("RIFF0000WEBPVP8 "))).toBe("webp");
    expect(photoKind(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("jpg");
    expect(photoKind(new TextEncoder().encode("<svg xmlns"))).toBeNull();
  });
});
