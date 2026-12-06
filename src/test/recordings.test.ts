import { describe, expect, it } from "vitest";
import {
  RECORDING_REPEAT_PAUSE_MS,
  createSilenceDetector,
  encodeWav,
  ALL_VOICES,
  contributorNames,
  pickVoice,
  sameName,
  voicesByCard,
  pickRecorderMime,
  recordingLink,
  trimAndNormalise,
  MAX_RECORDING_BYTES,
  extensionForMime,
  takeState,
  uploadProblem,
} from "@/lib/recordings";

describe("recordings", () => {
  const rows = [
    {
      card_id: "hayvanlar-kedi",
      recorder_name: "Nene",
      file_path: "nene-old.wav",
      created_at: "2026-12-01T10:00:00Z",
    },
    {
      card_id: "hayvanlar-kedi",
      recorder_name: "Nene",
      file_path: "nene-new.wav",
      created_at: "2026-12-03T10:00:00Z",
    },
    {
      card_id: "hayvanlar-kedi",
      recorder_name: "Dede",
      file_path: "dede.wav",
      created_at: "2026-12-02T10:00:00Z",
    },
    {
      card_id: "aile-anne",
      recorder_name: "Teyze",
      file_path: "teyze.wav",
      created_at: "2026-12-02T10:00:00Z",
    },
  ];

  it("keeps one voice per contributor for a card, their latest take", () => {
    const voices = voicesByCard(rows);
    expect(voices.get("hayvanlar-kedi")?.map((v) => v.file_path)).toEqual([
      "dede.wav",
      "nene-new.wav",
    ]);
    expect(voices.get("aile-anne")?.length).toBe(1);
    expect(contributorNames(rows)).toEqual(["Dede", "Nene", "Teyze"]);
  });

  it("plays a different contributor at each tap with Toutes, à tour de rôle", () => {
    const kedi = voicesByCard(rows).get("hayvanlar-kedi") ?? [];
    const played = [0, 1, 2, 3].map((turn) => pickVoice(kedi, ALL_VOICES, turn)?.recorder_name);
    expect(played).toEqual(["Dede", "Nene", "Dede", "Nene"]);
  });

  it("plays the chosen contributor, else another one, else the phone's voice", () => {
    const voices = voicesByCard(rows);
    const kedi = voices.get("hayvanlar-kedi") ?? [];
    expect(pickVoice(kedi, "Nene", 0)?.recorder_name).toBe("Nene");
    expect(pickVoice(kedi, "Nene", 1)?.recorder_name).toBe("Nene");
    expect(pickVoice(voices.get("aile-anne") ?? [], "Nene", 0)?.recorder_name).toBe("Teyze");
    expect(pickVoice([], "Nene", 0)).toBeNull();
    expect(pickVoice([], ALL_VOICES, 0)).toBeNull();
  });

  it("treats the same first name typed differently as one contributor", () => {
    expect(sameName(" nene ", "Nene")).toBe(true);
    expect(sameName("Nene", "Dede")).toBe(false);
  });

  it("waits 1.5 s between the two plays of Dire 2 fois", () => {
    expect(RECORDING_REPEAT_PAUSE_MS).toBe(1500);
  });

  it("stops 1.5 s after the voice goes quiet, never before someone spoke", () => {
    const detect = createSilenceDetector();
    expect(detect(0, 3000)).toBe("continue");
    expect(detect(0.3, 3500)).toBe("continue");
    expect(detect(0, 4900)).toBe("continue");
    expect(detect(0, 5000)).toBe("stop");
  });

  it("stops after 10 s whatever happens", () => {
    const detect = createSilenceDetector();
    expect(detect(0.3, 9900)).toBe("continue");
    expect(detect(0.3, 10000)).toBe("stop");
  });

  it("records in webm where possible, mp4 otherwise", () => {
    expect(pickRecorderMime(() => true)).toBe("audio/webm;codecs=opus");
    expect(pickRecorderMime((t) => t === "audio/mp4")).toBe("audio/mp4");
    expect(pickRecorderMime(() => false)).toBeUndefined();
  });

  it("builds the secret recording link", () => {
    expect(recordingLink("https://example.com", "a b")).toBe(
      "https://example.com/enregistrer?code=a%20b",
    );
  });

  it("trims silence around the voice and raises the volume", () => {
    const rate = 1000;
    const samples = new Float32Array(3000);
    for (let i = 1000; i < 2000; i++) samples[i] = 0.3;
    const out = trimAndNormalise(samples, rate);
    expect(out.length).toBe(1000 + 120 + 250 - 1);
    expect(Math.max(...out)).toBeCloseTo(0.9, 5);
    expect(encodeWav(out, rate).byteLength).toBe(44 + out.length * 2);
  });

  it("accepts every audio type a phone can name, with or without parameters", () => {
    expect(extensionForMime("audio/mp4;codecs=mp4a.40.2")).toBe("m4a");
    expect(extensionForMime("audio/x-m4a")).toBe("m4a");
    expect(extensionForMime("audio/aac")).toBe("m4a");
    expect(extensionForMime("audio/webm;codecs=opus")).toBe("webm");
    expect(extensionForMime("audio/wav")).toBe("wav");
    expect(extensionForMime("Audio/OGG; codecs=opus")).toBe("ogg");
    // An audio type nobody heard of is still stored.
    expect(extensionForMime("audio/something-new")).toBe("audio");
    // No type at all: the file itself says what it is.
    const wav = new Uint8Array(encodeWav(new Float32Array(4), 22050));
    expect(extensionForMime("", wav)).toBe("wav");
    expect(extensionForMime("text/html", new Uint8Array([60, 104, 116, 109]))).toBeNull();
  });

  it("refuses a recording only for a real problem, and takes up to 8 MB", () => {
    const fine = { size: 300_000, extension: "wav" as const, name: "Ayşe", knownCard: true };
    expect(uploadProblem(fine)).toBeNull();
    expect(MAX_RECORDING_BYTES).toBe(8 * 1024 * 1024);
    expect(uploadProblem({ ...fine, size: MAX_RECORDING_BYTES })).toBeNull();
    expect(uploadProblem({ ...fine, size: MAX_RECORDING_BYTES + 1 })).toBe("too big");
    expect(uploadProblem({ ...fine, size: 0 })).toBe("empty");
  });

  it("shows the green check only once the server has the take", () => {
    const none = { onServer: false, waitingOnPhone: false, sentThisVisit: false };
    expect(takeState(none)).toBe("none");
    expect(takeState({ ...none, waitingOnPhone: true })).toBe("waiting");
    // A new take of a card the server already has is still waiting until it is sent.
    expect(takeState({ ...none, onServer: true, waitingOnPhone: true })).toBe("waiting");
    expect(takeState({ ...none, onServer: true })).toBe("sent");
    expect(takeState({ ...none, sentThisVisit: true })).toBe("sent");
  });
});
