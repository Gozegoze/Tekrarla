import { useCallback, useEffect, useRef, useState } from "react";
import {
  REPEAT_PAUSE_MS,
  SPEECH_LANGS,
  SPEECH_PITCH,
  pickVoiceFor,
  speechRate,
} from "@/lib/speech";
import { PART_PAUSE_MS } from "@/lib/cards";

export type VoiceStatus = "checking" | "found" | "missing";

type Options = { slow: boolean; twice: boolean; lang?: keyof typeof SPEECH_LANGS };

export function useSpeech({ slow, twice, lang = "tr" }: Options) {
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [status, setStatus] = useState<VoiceStatus>("checking");
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const runRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Chrome can drop an utterance that nothing references before it ends.
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!("speechSynthesis" in window)) {
      setStatus("missing");
      return;
    }
    const synth = window.speechSynthesis;
    const load = () => {
      const found = pickVoiceFor(synth.getVoices(), lang);
      if (found) {
        setVoice(found);
        setStatus("found");
      }
    };
    load();
    synth.addEventListener("voiceschanged", load);
    // Voices arrive late on some phones: only tell the parent after a short wait.
    const giveUp = setTimeout(() => {
      setStatus((s) => (s === "checking" ? "missing" : s));
    }, 1500);
    return () => {
      synth.removeEventListener("voiceschanged", load);
      clearTimeout(giveUp);
    };
  }, [lang]);

  const stop = useCallback(() => {
    runRef.current += 1;
    if (timerRef.current) clearTimeout(timerRef.current);
    setSpeakingId(null);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const speak = useCallback(
    (id: string, parts: readonly string[]) => {
      if (!("speechSynthesis" in window)) return;
      const synth = window.speechSynthesis;
      runRef.current += 1;
      const run = runRef.current;
      if (timerRef.current) clearTimeout(timerRef.current);
      synth.cancel();

      // Each part is its own sentence, with a short pause between two parts.
      const say = (remaining: number, part: number) => {
        const utterance = new SpeechSynthesisUtterance(parts[part] ?? "");
        utterance.lang = SPEECH_LANGS[lang];
        if (voice) utterance.voice = voice;
        utterance.pitch = SPEECH_PITCH;
        utterance.rate = speechRate(slow);
        utterance.onstart = () => {
          if (run === runRef.current) setSpeakingId(id);
        };
        const done = () => {
          if (run !== runRef.current) return;
          if (part + 1 < parts.length) {
            timerRef.current = setTimeout(() => say(remaining, part + 1), PART_PAUSE_MS);
          } else if (remaining > 0) {
            timerRef.current = setTimeout(() => say(remaining - 1, 0), REPEAT_PAUSE_MS);
          } else {
            setSpeakingId(null);
          }
        };
        utterance.onend = done;
        utterance.onerror = done;
        utteranceRef.current = utterance;
        synth.speak(utterance);
      };
      say(twice ? 1 : 0, 0);
    },
    [voice, slow, twice, lang],
  );

  useEffect(() => stop, [stop]);

  return { voiceName: voice?.name ?? null, voiceStatus: status, speakingId, speak, stop };
}
