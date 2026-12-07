import { useCallback, useEffect, useRef, useState } from "react";
import { RECORDING_REPEAT_PAUSE_MS, pickVoice, type RecordingRow } from "@/lib/recordings";
import { playableRecording } from "./use-family";
import { useFamilySpace } from "./use-family-space";
import { useSpeech } from "./use-speech";

type Options = {
  slow: boolean;
  twice: boolean;
  /** The recorded voices of each card. */
  voices: Map<string, RecordingRow[]>;
  /** "Quelle voix ?": a contributor's name, or ALL_VOICES. */
  choice: string;
};
export type Playable = { cardId: string; parts: readonly string[] };

// Recordings already downloaded on this device, by file.
const loaded = new Map<string, Promise<string | null>>();

function load(filePath: string, slug: string): Promise<string | null> {
  const key = `${slug}/${filePath}`;
  let pending = loaded.get(key);
  if (!pending) {
    pending = playableRecording(filePath, slug)
      .then((url) => (url ? fetch(url) : Promise.reject(new Error("audio"))))
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error("audio"))))
      .then((blob) => URL.createObjectURL(blob))
      .catch(() => {
        loaded.delete(key);
        return null;
      });
    loaded.set(key, pending);
  }
  return pending;
}

/**
 * Plays a card: a recorded voice when there is one, the phone's Turkish voice otherwise.
 * Each tap on a card takes the next contributor, unless the parent chose one voice.
 * "Lent" only changes the phone's voice; "Dire 2 fois" plays a recording twice, 1.5 s apart.
 */
export function useCardPlayer({ slow, twice, voices, choice }: Options) {
  const { slug, learnLang } = useFamilySpace();
  const speech = useSpeech({ slow, twice, lang: learnLang });
  const [playingId, setPlayingId] = useState<string | null>(null);
  // Whose voice the last tapped card played (parent info).
  const [lastVoice, setLastVoice] = useState<{ id: string; name: string } | null>(null);
  // How many times each card was played, so the voices take turns.
  const turnsRef = useRef(new Map<string, number>());
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const runRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { speak: speechSpeak, stop: speechStop } = speech;

  const halt = useCallback(() => {
    runRef.current += 1;
    if (timerRef.current) clearTimeout(timerRef.current);
    const audio = audioRef.current;
    if (audio) {
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
    }
    setPlayingId(null);
  }, []);

  const stop = useCallback(() => {
    halt();
    speechStop();
  }, [halt, speechStop]);

  const play = useCallback(
    (id: string, card: Playable) => {
      halt();
      speechStop();
      const list = voices.get(card.cardId) ?? [];
      const turn = turnsRef.current.get(card.cardId) ?? 0;
      const row = pickVoice(list, choice, turn);
      if (!row) {
        setLastVoice(null);
        speechSpeak(id, card.parts);
        return;
      }
      turnsRef.current.set(card.cardId, turn + 1);
      setLastVoice({ id, name: row.recorder_name });
      // The voice of the next tap is fetched while this one plays.
      const upcoming = pickVoice(list, choice, turn + 1);
      if (upcoming && upcoming !== row) void load(upcoming.file_path, slug);
      const run = runRef.current;
      // One audio element for the whole visit: phones only let a page play sound it was tapped for.
      const audio = (audioRef.current ??= new Audio());
      setPlayingId(id);
      const fallback = () => {
        if (run !== runRef.current) return;
        setPlayingId(null);
        setLastVoice(null);
        speechSpeak(id, card.parts);
      };
      void load(row.file_path, slug).then((url) => {
        if (run !== runRef.current) return;
        if (!url) return fallback();
        let remaining = twice ? 1 : 0;
        const start = () => {
          audio.currentTime = 0;
          audio.play().catch(fallback);
        };
        audio.onerror = fallback;
        audio.onended = () => {
          if (run !== runRef.current) return;
          if (remaining > 0) {
            remaining -= 1;
            timerRef.current = setTimeout(start, RECORDING_REPEAT_PAUSE_MS);
          } else {
            setPlayingId(null);
          }
        };
        audio.src = url;
        start();
      });
    },
    [halt, voices, choice, speechSpeak, speechStop, twice, slug],
  );

  /** Downloads the recordings of the cards on screen ahead of the first tap. */
  const preload = useCallback(
    (cardIds: readonly string[]) => {
      for (const cardId of cardIds) {
        const row = pickVoice(voices.get(cardId) ?? [], choice, turnsRef.current.get(cardId) ?? 0);
        if (row) void load(row.file_path, slug);
      }
    },
    [voices, choice, slug],
  );

  useEffect(() => halt, [halt]);

  return {
    voiceName: speech.voiceName,
    voiceStatus: speech.voiceStatus,
    speakingId: playingId ?? speech.speakingId,
    lastVoice,
    play,
    preload,
    stop,
  };
}
