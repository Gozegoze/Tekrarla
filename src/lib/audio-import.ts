// Pure rules for a sound file added by the parent (a WhatsApp voice note, an m4a, a video).
// Decoding the file is a browser call and lives in src/hooks/audio-file.ts.

/** Imported sounds are stored like recorded ones: mono, at this rate. */
export const IMPORT_RATE = 22050;
/** One saved sound never lasts longer than this. */
export const MAX_CLIP_SECONDS = 60;
/** The biggest file the parent may pick. */
export const MAX_IMPORT_BYTES = 60 * 1024 * 1024;
/** The two handles never come closer than this. */
export const MIN_CLIP_SECONDS = 0.1;

export type Span = { start: number; end: number };

function peakOf(samples: Float32Array, start = 0, end = samples.length): number {
  let peak = 0;
  for (let i = start; i < end; i++) peak = Math.max(peak, Math.abs(samples[i] ?? 0));
  return peak;
}

/** Below this, a file holds no voice at all. */
export function hasVoice(samples: Float32Array): boolean {
  return peakOf(samples) >= 0.01;
}

/** Where the voice starts and ends, in samples, with a little air around it. */
export function voiceBounds(samples: Float32Array, sampleRate: number): Span {
  const peak = peakOf(samples);
  if (peak < 0.005) return { start: 0, end: samples.length };
  const threshold = Math.max(0.012, peak * 0.07);
  let first = 0;
  while (first < samples.length && Math.abs(samples[first] ?? 0) < threshold) first++;
  let last = samples.length - 1;
  while (last > first && Math.abs(samples[last] ?? 0) < threshold) last--;
  return {
    start: Math.max(0, first - Math.round(sampleRate * 0.12)),
    end: Math.min(samples.length, last + Math.round(sampleRate * 0.25)),
  };
}

/** The chosen part of the file, brought to a steady volume. */
export function cutAndNormalise(samples: Float32Array, span: Span): Float32Array {
  const start = Math.max(0, Math.min(samples.length, Math.round(span.start)));
  const end = Math.max(start, Math.min(samples.length, Math.round(span.end)));
  const peak = peakOf(samples, start, end);
  const gain = peak < 0.005 ? 1 : Math.min(0.9 / peak, 8);
  const out = new Float32Array(end - start);
  for (let i = start; i < end; i++) out[i - start] = (samples[i] ?? 0) * gain;
  return out;
}

/**
 * "Découper en plusieurs mots": one span per stretch of voice. A silence of 0.35 s or more
 * separates two words; a noise shorter than 0.15 s is not a word.
 */
export function splitOnSilence(samples: Float32Array, sampleRate: number): Span[] {
  const peak = peakOf(samples);
  if (peak < 0.01) return [];
  const threshold = Math.max(0.012, peak * 0.07);
  const step = Math.max(1, Math.round(sampleRate * 0.02));
  const minGap = Math.round(sampleRate * 0.35);
  const minLength = Math.round(sampleRate * 0.15);
  const raw: Span[] = [];
  for (let at = 0; at < samples.length; at += step) {
    const stop = Math.min(samples.length, at + step);
    if (peakOf(samples, at, stop) < threshold) continue;
    const current = raw[raw.length - 1];
    if (current && at - current.end < minGap) current.end = stop;
    else raw.push({ start: at, end: stop });
  }
  const words = raw.filter((span) => span.end - span.start >= minLength);
  const before = Math.round(sampleRate * 0.08);
  const after = Math.round(sampleRate * 0.15);
  return words.map((span, i) => {
    const previous = words[i - 1];
    const next = words[i + 1];
    // The air around a word never reaches into its neighbour.
    const floor = previous ? Math.round((previous.end + span.start) / 2) : 0;
    const ceiling = next ? Math.round((span.end + next.start) / 2) : samples.length;
    return {
      start: Math.max(floor, span.start - before),
      end: Math.min(ceiling, span.end + after),
    };
  });
}

/** The loudness of the file in a fixed number of bars (0 to 1), for the drawing. */
export function waveformPeaks(samples: Float32Array, bars: number): number[] {
  if (samples.length === 0 || bars <= 0) return [];
  const size = samples.length / bars;
  const peaks: number[] = [];
  for (let i = 0; i < bars; i++) {
    peaks.push(peakOf(samples, Math.floor(i * size), Math.max(Math.floor((i + 1) * size), 1)));
  }
  const top = Math.max(...peaks, 0.0001);
  return peaks.map((value) => value / top);
}

/** Moves one handle, keeping it inside the file and on its side of the other handle. */
export function moveHandle(
  span: Span,
  which: "start" | "end",
  to: number,
  total: number,
  sampleRate: number,
): Span {
  const gap = Math.round(sampleRate * MIN_CLIP_SECONDS);
  if (which === "start") {
    return { start: Math.max(0, Math.min(Math.round(to), span.end - gap)), end: span.end };
  }
  return { start: span.start, end: Math.min(total, Math.max(Math.round(to), span.start + gap)) };
}
