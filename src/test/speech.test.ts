import { describe, expect, it } from "vitest";
import { SPEECH_PITCH, pickOtherIndex, pickTurkishVoice, speechRate } from "@/lib/speech";

describe("speech rules", () => {
  it("speaks slowly at 0.7 when Lent is on, 0.95 otherwise", () => {
    expect(speechRate(true)).toBe(0.7);
    expect(speechRate(false)).toBe(0.95);
  });

  it("uses pitch 1.1", () => {
    expect(SPEECH_PITCH).toBe(1.1);
  });

  it("picks a voice whose language starts with tr", () => {
    const voices = [
      { name: "Amélie", lang: "fr-FR" },
      { name: "Yelda", lang: "tr-TR" },
    ];
    expect(pickTurkishVoice(voices)?.name).toBe("Yelda");
    expect(pickTurkishVoice([{ name: "Amélie", lang: "fr-FR" }])).toBeNull();
  });

  it("goes to another card in Au hasard mode", () => {
    for (const r of [0, 0.3, 0.6, 0.99]) {
      expect(pickOtherIndex(5, 2, () => r)).not.toBe(2);
    }
  });
});
