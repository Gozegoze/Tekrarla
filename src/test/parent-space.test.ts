import { describe, expect, it } from "vitest";
import { activeNames, groupActivity, lastActivity, type RecorderEvent } from "@/lib/activity";
import {
  cutAndNormalise,
  hasVoice,
  moveHandle,
  splitOnSilence,
  voiceBounds,
} from "@/lib/audio-import";
import { matchCards } from "@/lib/cards";

const RATE = 1000;
/** Silence and loud stretches, given in seconds. */
function sound(parts: [seconds: number, level: number][]): Float32Array {
  const out: number[] = [];
  for (const [seconds, level] of parts) {
    for (let i = 0; i < seconds * RATE; i++) out.push(i % 2 === 0 ? level : -level);
  }
  return Float32Array.from(out);
}

describe("a sound file added by the parent", () => {
  it("cuts the silence before and after the voice", () => {
    const { start, end } = voiceBounds(
      sound([
        [1, 0],
        [1, 0.5],
        [2, 0],
      ]),
      RATE,
    );
    expect(start).toBe(880);
    expect(end).toBe(2249);
  });

  it("finds one part per word when splitting on silences", () => {
    const parts = splitOnSilence(
      sound([
        [0.5, 0],
        [0.6, 0.5],
        [0.8, 0],
        [0.4, 0.4],
        [1, 0],
      ]),
      RATE,
    );
    expect(parts).toHaveLength(2);
    expect(parts[0]?.start).toBeGreaterThanOrEqual(400);
    expect(parts[0]?.end).toBeLessThanOrEqual(1300);
    expect(parts[1]?.start).toBeGreaterThanOrEqual(1800);
    expect(parts[1]?.end).toBeLessThanOrEqual(2500);
  });

  it("keeps a short pause inside one word and ignores a click", () => {
    const parts = splitOnSilence(
      sound([
        [0.3, 0.5],
        [0.2, 0],
        [0.3, 0.5],
        [1, 0],
        [0.04, 0.5],
        [1, 0],
      ]),
      RATE,
    );
    expect(parts).toHaveLength(1);
  });

  it("says when a file holds no voice", () => {
    expect(hasVoice(sound([[1, 0.001]]))).toBe(false);
    expect(splitOnSilence(sound([[1, 0.001]]), RATE)).toEqual([]);
  });

  it("brings the kept part to a steady volume", () => {
    const cut = cutAndNormalise(
      sound([
        [1, 0],
        [1, 0.3],
      ]),
      { start: 1000, end: 1500 },
    );
    expect(cut).toHaveLength(500);
    expect(Math.abs(cut[0] ?? 0)).toBeCloseTo(0.9, 5);
  });

  it("never lets a handle cross the other one or leave the file", () => {
    const span = { start: 1000, end: 2000 };
    expect(moveHandle(span, "start", 5000, 3000, RATE)).toEqual({ start: 1900, end: 2000 });
    expect(moveHandle(span, "start", -50, 3000, RATE)).toEqual({ start: 0, end: 2000 });
    expect(moveHandle(span, "end", 9000, 3000, RATE)).toEqual({ start: 1000, end: 3000 });
    expect(moveHandle(span, "end", 0, 3000, RATE)).toEqual({ start: 1000, end: 1100 });
  });
});

describe("searching a card", () => {
  const cards = [
    { title: "çilek", fr: "fraise" },
    { title: "ışık", fr: "lumière" },
    { title: "kedi, miyav miyav", fr: "chat" },
  ];
  it("finds Turkish letters typed on any keyboard, and the French meaning", () => {
    expect(matchCards(cards, "cil").map((c) => c.title)).toEqual(["çilek"]);
    expect(matchCards(cards, "ISIK").map((c) => c.title)).toEqual(["ışık"]);
    expect(matchCards(cards, "chat").map((c) => c.title)).toEqual(["kedi, miyav miyav"]);
    expect(matchCards(cards, "")).toHaveLength(3);
  });
});

describe("activity seen from the parent space", () => {
  const now = Date.parse("2026-12-06T12:00:00Z");
  const event = (over: Partial<RecorderEvent>): RecorderEvent => ({
    created_at: "2026-12-05T10:00:00Z",
    recorder_name: "Ayşe",
    event: "upload_ok",
    card_id: "aile-anne",
    user_agent: "iPhone",
    country: "TR",
    error: "",
    by_parent: false,
    ...over,
  });

  const take = (name: string, at: string, cardId = "aile-anne") => ({
    card_id: cardId,
    recorder_name: name,
    created_at: at,
  });

  it("counts as active only people who took part themselves in the last 7 days", () => {
    const names = activeNames(
      [
        event({}),
        event({ recorder_name: "ayşe" }),
        event({ recorder_name: "Nene", created_at: "2026-11-20T10:00:00Z" }),
        event({ recorder_name: "Dede", by_parent: true }),
        event({ recorder_name: null, event: "open" }),
      ],
      [
        take("Dede", "2026-12-05T10:00:00Z"),
        take("Sevil", "2026-12-04T10:00:00Z"),
        take("Eski", "2026-11-01T10:00:00Z"),
      ],
      now,
    );
    expect(names).toEqual(["Ayşe", "Sevil"]);
  });

  it("shows the latest visit or own recording as last activity, never a sound the parent added", () => {
    const events = [
      event({}),
      event({ recorder_name: "Dede", by_parent: true, created_at: "2026-12-06T09:00:00Z" }),
    ];
    expect(lastActivity(events, [take("Dede", "2026-12-06T09:00:00Z")])).toEqual({
      names: ["Ayşe"],
      at: "2026-12-05T10:00:00Z",
      userAgent: "iPhone",
    });
    expect(lastActivity([], [take("Sevil", "2026-12-04T10:00:00Z")])).toEqual({
      names: ["Sevil"],
      at: "2026-12-04T10:00:00Z",
      userAgent: null,
    });
    expect(lastActivity([], [])).toBeNull();
  });

  it("keeps sounds added by the parent apart from the person's own visit", () => {
    const visits = groupActivity([event({}), event({ recorder_name: "Dede", by_parent: true })]);
    expect(visits).toHaveLength(2);
    expect(visits.find((v) => v.byParent)?.names).toEqual(["Dede"]);
    expect(visits.find((v) => !v.byParent)?.names).toEqual(["Ayşe"]);
  });
});
