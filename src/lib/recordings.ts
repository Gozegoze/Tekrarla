// Pure rules for recorded voices. Browser and server calls live elsewhere.
import { appPath, fileBase } from "./family-space";

/** Pause between the two plays of a recording with "Dire 2 fois", in milliseconds. */
export const RECORDING_REPEAT_PAUSE_MS = 1500;
/** Recording stops by itself after this much silence following speech. */
export const SILENCE_STOP_MS = 1500;
/** A recording never lasts longer than this. */
export const MAX_RECORDING_MS = 10_000;

export type RecordingRow = {
  card_id: string;
  file_path: string;
  recorder_name: string;
  created_at: string;
};

/** Value of the parent setting "Quelle voix ?" that means "Toutes, à tour de rôle". */
export const ALL_VOICES = "";

/** A contributor is the first name they typed, tidied up. */
export function cleanName(name: string): string {
  return name.replace(/\s+/g, " ").trim().slice(0, 40);
}
/** "nene" and "Nene " are the same person. */
export function sameName(a: string, b: string): boolean {
  return cleanName(a).toLocaleLowerCase("tr") === cleanName(b).toLocaleLowerCase("tr");
}

type Voice = Pick<RecordingRow, "card_id" | "recorder_name" | "created_at">;

/** The voices of each card: one per contributor (their latest take), in name order. */
export function voicesByCard<T extends Voice>(rows: readonly T[]): Map<string, T[]> {
  const cards = new Map<string, Map<string, T>>();
  for (const row of rows) {
    const voices = cards.get(row.card_id) ?? new Map<string, T>();
    const current = voices.get(row.recorder_name);
    if (!current || row.created_at > current.created_at) voices.set(row.recorder_name, row);
    cards.set(row.card_id, voices);
  }
  return new Map(
    [...cards].map(([cardId, voices]) => [
      cardId,
      [...voices.values()].sort((a, b) => a.recorder_name.localeCompare(b.recorder_name, "tr")),
    ]),
  );
}

/** Everyone who recorded at least one card, in name order. */
export function contributorNames(rows: readonly Pick<RecordingRow, "recorder_name">[]): string[] {
  return [...new Set(rows.map((row) => row.recorder_name))].sort((a, b) =>
    a.localeCompare(b, "tr"),
  );
}

/**
 * Which voice a tap plays. With "Toutes, à tour de rôle" each tap takes the next contributor.
 * A chosen contributor is used when they recorded the card; otherwise any other one, in turn.
 * Null means nobody recorded the card: the phone's voice speaks.
 */
export function pickVoice<T extends Pick<RecordingRow, "recorder_name">>(
  voices: readonly T[],
  choice: string,
  turn: number,
): T | null {
  if (voices.length === 0) return null;
  const chosen =
    choice === ALL_VOICES ? undefined : voices.find((voice) => voice.recorder_name === choice);
  return chosen ?? voices[turn % voices.length] ?? null;
}

/** Address of a stored recording, served by the app itself. */
export function recordingUrl(filePath: string, slug = ""): string {
  return `${fileBase(slug)}/audio/${encodeURIComponent(filePath)}`;
}

export const RECORDING_FILE_PATTERN = /^[a-z0-9-]{1,120}\.(wav|webm|m4a|ogg|mp3|audio)$/;

/** audio/webm where the browser can, audio/mp4 otherwise (iPhone and iPad). */
export function pickRecorderMime(isSupported: (type: string) => boolean): string | undefined {
  return ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find(isSupported);
}

/** The biggest recording the server stores. A 10 s take is far below it. */
export const MAX_RECORDING_BYTES = 8 * 1024 * 1024;

export type RecordingExtension = "wav" | "webm" | "m4a" | "ogg" | "mp3" | "audio";

/** "audio/mp4;codecs=mp4a.40.2" is "audio/mp4". */
export function baseMime(type: string): string {
  return type.split(";")[0]?.trim().toLowerCase() ?? "";
}

/** What the first bytes of a file say it is, whatever the phone called it. */
function sniffAudio(head: Uint8Array): RecordingExtension | null {
  const text = (from: number, value: string) =>
    [...value].every((char, i) => head[from + i] === char.charCodeAt(0));
  if (text(0, "RIFF") && text(8, "WAVE")) return "wav";
  if (head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3) return "webm";
  if (text(4, "ftyp")) return "m4a";
  if (text(0, "OggS")) return "ogg";
  if (text(0, "ID3")) return "mp3";
  return null;
}

/**
 * The file extension a recording is stored under. Every audio type is accepted, with or
 * without parameters after ";". A phone that names no type at all is accepted when the
 * file itself is recognisable sound. Null only for something that is clearly not audio.
 */
export function extensionForMime(type: string, head?: Uint8Array): RecordingExtension | null {
  const base = baseMime(type);
  const kind = base.replace(/^audio\/(x-)?/, "");
  const isAudio = base.startsWith("audio/");
  if (isAudio) {
    if (kind === "wav" || kind === "wave" || kind === "vnd.wave") return "wav";
    if (kind === "webm") return "webm";
    if (["mp4", "m4a", "aac", "aacp", "mp4a-latm", "3gpp", "3gpp2"].includes(kind)) return "m4a";
    if (kind === "ogg" || kind === "opus") return "ogg";
    if (kind === "mpeg" || kind === "mp3") return "mp3";
  }
  const sniffed = head ? sniffAudio(head) : null;
  if (sniffed) return sniffed;
  return isAudio ? "audio" : null;
}
export function mimeForExtension(ext: string): string {
  const types: Record<string, string> = {
    wav: "audio/wav",
    webm: "audio/webm",
    m4a: "audio/mp4",
    ogg: "audio/ogg",
    mp3: "audio/mpeg",
  };
  return types[ext] ?? "application/octet-stream";
}

/** Why the server refuses a recording, or null when it takes it. Only real problems count. */
export function uploadProblem(file: {
  size: number;
  extension: RecordingExtension | null;
  name: string;
  knownCard: boolean;
}): "empty" | "too big" | "not audio" | "no name" | "unknown card" | null {
  if (file.size === 0) return "empty";
  if (file.size > MAX_RECORDING_BYTES) return "too big";
  if (!file.extension) return "not audio";
  if (!cleanName(file.name)) return "no name";
  if (!file.knownCard) return "unknown card";
  return null;
}

/**
 * What the recording page shows next to a card: a green check only once the server has the
 * take, an orange clock while it is still on the phone.
 */
export function takeState(take: {
  onServer: boolean;
  waitingOnPhone: boolean;
  sentThisVisit: boolean;
}): "none" | "waiting" | "sent" {
  if (take.waitingOnPhone) return "waiting";
  return take.onServer || take.sentThisVisit ? "sent" : "none";
}

/** The secret link sent to the person who records. */
export function recordingLink(origin: string, code: string, slug = ""): string {
  return `${origin}${appPath(slug, "/enregistrer")}?code=${encodeURIComponent(code)}`;
}

/**
 * Decides when a recording ends: 1.5 s of silence once the person has spoken, or 10 s in all.
 * Feed it the loudness (0 to 1) and the time since the start.
 */
export function createSilenceDetector(threshold = 0.035) {
  let lastLoud: number | null = null;
  return (level: number, elapsedMs: number): "continue" | "stop" => {
    if (elapsedMs >= MAX_RECORDING_MS) return "stop";
    if (level >= threshold) lastLoud = elapsedMs;
    if (lastLoud !== null && elapsedMs - lastLoud >= SILENCE_STOP_MS) return "stop";
    return "continue";
  };
}

/** Cuts the silence before and after the voice and brings the volume to a steady level. */
export function trimAndNormalise(samples: Float32Array, sampleRate: number): Float32Array {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i] ?? 0));
  if (peak < 0.005) return samples;
  const threshold = Math.max(0.012, peak * 0.07);
  let first = 0;
  while (first < samples.length && Math.abs(samples[first] ?? 0) < threshold) first++;
  let last = samples.length - 1;
  while (last > first && Math.abs(samples[last] ?? 0) < threshold) last--;
  const start = Math.max(0, first - Math.round(sampleRate * 0.12));
  const end = Math.min(samples.length, last + Math.round(sampleRate * 0.25));
  const gain = Math.min(0.9 / peak, 8);
  const out = new Float32Array(end - start);
  for (let i = start; i < end; i++) out[i - start] = (samples[i] ?? 0) * gain;
  return out;
}

/** 16-bit mono WAV, which every phone and tablet can play. */
export function encodeWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const text = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i));
  };
  text(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i] ?? 0));
    view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return buffer;
}
