import { useCallback, useEffect, useRef, useState } from "react";
import {
  createSilenceDetector,
  encodeWav,
  pickRecorderMime,
  trimAndNormalise,
} from "@/lib/recordings";

const WAV_RATE = 22050;

export type Take = {
  /** What gets stored. */
  blob: Blob;
  /** Cleaned sound for the instant playback, when the phone could decode it. */
  buffer: AudioBuffer | null;
  /** False when nothing was heard. */
  heard: boolean;
};

type AudioContextClass = typeof AudioContext;

function audioContextClass(): AudioContextClass | undefined {
  const w = window as unknown as {
    AudioContext?: AudioContextClass;
    webkitAudioContext?: AudioContextClass;
  };
  return w.AudioContext ?? w.webkitAudioContext;
}

/** Trims the silence, evens the volume and turns the take into a WAV every device can play. */
async function clean(raw: Blob, ctx: AudioContext): Promise<Take> {
  try {
    const decoded = await ctx.decodeAudioData(await raw.arrayBuffer());
    const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * WAV_RATE), WAV_RATE);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start();
    const mono = (await offline.startRendering()).getChannelData(0);
    let peak = 0;
    for (let i = 0; i < mono.length; i++) peak = Math.max(peak, Math.abs(mono[i] ?? 0));
    const samples = trimAndNormalise(mono, WAV_RATE);
    const buffer = ctx.createBuffer(1, Math.max(samples.length, 1), WAV_RATE);
    buffer.getChannelData(0).set(samples);
    return {
      blob: new Blob([encodeWav(samples, WAV_RATE)], { type: "audio/wav" }),
      buffer,
      heard: peak >= 0.01,
    };
  } catch {
    // The phone could not reopen its own recording: keep it exactly as recorded.
    return { blob: raw, buffer: null, heard: raw.size > 0 };
  }
}

/** Microphone, recording with automatic stop, and playback, for the recording page. */
export function useRecorder() {
  const [listening, setListening] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playingRef = useRef<{ stop: () => void } | null>(null);

  /** Asks for the microphone. Call it from a tap. */
  const open = useCallback(async (): Promise<boolean> => {
    if (streamRef.current) return true;
    const Ctx = audioContextClass();
    if (!navigator.mediaDevices?.getUserMedia || !Ctx || typeof MediaRecorder === "undefined") {
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      const ctx = new Ctx();
      await ctx.resume().catch(() => undefined);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      ctx.createMediaStreamSource(stream).connect(analyser);
      streamRef.current = stream;
      ctxRef.current = ctx;
      analyserRef.current = analyser;
      return true;
    } catch {
      return false;
    }
  }, []);

  const stop = useCallback(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }, []);

  /** Starts a take; it ends on stop(), after 1.5 s of silence, or after 10 s. */
  const start = useCallback(
    (onTake: (take: Take) => void) => {
      const stream = streamRef.current;
      const ctx = ctxRef.current;
      const analyser = analyserRef.current;
      if (!stream || !ctx || !analyser) return;
      playingRef.current?.stop();
      void ctx.resume().catch(() => undefined);

      const mimeType = pickRecorderMime((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        setListening(false);
        const raw = new Blob(chunks, { type: recorder.mimeType || mimeType || "audio/webm" });
        void clean(raw, ctx).then(onTake);
      };
      recorderRef.current = recorder;
      recorder.start();
      setListening(true);

      const detect = createSilenceDetector();
      const levels = new Float32Array(analyser.fftSize);
      const startedAt = performance.now();
      tickRef.current = setInterval(() => {
        analyser.getFloatTimeDomainData(levels);
        let sum = 0;
        for (let i = 0; i < levels.length; i++) sum += (levels[i] ?? 0) ** 2;
        const level = Math.sqrt(sum / levels.length);
        if (detect(level, performance.now() - startedAt) === "stop") stop();
      }, 60);
    },
    [stop],
  );

  /** Plays a take once and resolves when it is over. */
  const playTake = useCallback((take: Take): Promise<void> => {
    playingRef.current?.stop();
    return new Promise((resolve) => {
      const ctx = ctxRef.current;
      if (take.buffer && ctx) {
        const source = ctx.createBufferSource();
        source.buffer = take.buffer;
        source.connect(ctx.destination);
        source.onended = () => resolve();
        playingRef.current = {
          stop: () => {
            source.onended = null;
            try {
              source.stop();
            } catch {
              // already over
            }
            resolve();
          },
        };
        source.start();
        return;
      }
      const url = URL.createObjectURL(take.blob);
      const audio = new Audio(url);
      const done = () => {
        URL.revokeObjectURL(url);
        resolve();
      };
      audio.onended = done;
      audio.onerror = done;
      playingRef.current = {
        stop: () => {
          audio.pause();
          done();
        },
      };
      audio.play().catch(done);
    });
  }, []);

  useEffect(
    () => () => {
      if (tickRef.current) clearInterval(tickRef.current);
      playingRef.current?.stop();
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      void ctxRef.current?.close().catch(() => undefined);
    },
    [],
  );

  return { listening, open, start, stop, playTake };
}
